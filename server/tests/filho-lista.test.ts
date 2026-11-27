import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FILHO } from '../vitest.filho.ts';

// K-544: teste que sobe entrada com tsx precisa estar na lista FILHO (projeto `filho`, em série); fora dela cai no `unit` e estoura o tempo sob carga (K-535).
const PASTA = import.meta.dirname;
const CHAMADA = /\b(spawn|spawnSync|execFile|execFileSync|execFileP|fork|execa)\s*\(/;
// K-556: a guarda segue o helper. Todo .ts de tests/fixtures (fora .test.ts) que cita 'tsx' como texto é um helper que sobe filho com tsx;
// quem o cita junto de spawn/exec conta, mesmo sem escrever 'tsx'. Limite declarado: só o diretório tests/fixtures é varrido, e só a citação
// pelo nome do arquivo (sem extensão) vale; helper fora dele, ou montado por nome dinâmico, escapa da guarda.
const TSX = /['"`]tsx['"`]|resolve\(\s*['"]tsx['"]/;
const nomeDoHelper = (arquivo: string): string => arquivo.replace(/^.*\//, '').replace(/\.ts$/, '');
const escapar = (t: string): string => t.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const helpersDe = (raiz: string): string[] => {
  const pasta = join(raiz, 'fixtures');
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta)
    .filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts') && TSX.test(readFileSync(join(pasta, n), 'utf8')))
    .map(nomeDoHelper);
};
// Citam spawn e 'tsx' só como texto de fixture (código sintético para a varredura), sem subir tsx.
const SO_TEXTO = new Set(['varredura-env.test.ts']);

const citaHelper = (fonte: string, helpers: readonly string[]): boolean =>
  helpers.some((h) => new RegExp(`\\b${escapar(h)}\\b`).test(fonte));
const sobeTsx = (fonte: string, helpers: readonly string[] = []): boolean =>
  CHAMADA.test(fonte) && (TSX.test(fonte) || citaHelper(fonte, helpers));
const ler = (n: string): string => readFileSync(join(PASTA, n), 'utf8');
// Caminhos relativos (com '/') dos .test.ts em qualquer subpasta: o projeto `unit` inclui tests/**/*.test.ts.
const listar = (raiz: string): string[] =>
  readdirSync(raiz, { recursive: true, encoding: 'utf8' })
    .map((n) => n.replaceAll('\\', '/'))
    .filter((n) => n.endsWith('.test.ts') && !n.endsWith('.pg.test.ts') && n !== 'filho-lista.test.ts');
const foraDaLista = (raiz: string, filho: readonly string[]): string[] => {
  const helpers = helpersDe(raiz);
  return listar(raiz).filter(
    (n) => !SO_TEXTO.has(n) && !filho.includes(`tests/${n}`) && sobeTsx(readFileSync(join(raiz, n), 'utf8'), helpers),
  );
};

describe('lista FILHO do vitest (K-544)', () => {
  const candidatos = listar(PASTA);
  const helpers = helpersDe(PASTA);

  it('todo teste que sobe tsx como processo filho está em FILHO', () => {
    const fora = foraDaLista(PASTA, FILHO);
    expect(fora, 'acrescente o arquivo a server/vitest.filho.ts').toEqual([]);
  });

  it('FILHO só lista arquivos que existem e que de fato sobem tsx', () => {
    for (const f of FILHO) {
      const n = f.replace('tests/', '');
      expect(candidatos, f).toContain(n);
      expect(sobeTsx(ler(n), helpers), f).toBe(true);
    }
  });

  it('a isenção SO_TEXTO ainda é necessária (o arquivo casa a heurística)', () => {
    for (const n of SO_TEXTO) expect(sobeTsx(ler(n), helpers), n).toBe(true);
  });

  it('a heurística reconhece as formas conhecidas e ignora texto sem chamada', () => {
    expect(sobeTsx("spawnSync(process.execPath, ['--import', 'tsx', E])")).toBe(true);
    expect(sobeTsx("await execFileP(process.execPath, ['--import', 'tsx', E])")).toBe(true);
    expect(sobeTsx("const TSX = import.meta.resolve('tsx'); spawn(process.execPath, [TSX])")).toBe(true);
    expect(sobeTsx("expect(pkg.scripts.x).toBe('tsx src/a.ts')")).toBe(false);
    expect(sobeTsx("spawnSync('bash', [SCRIPT])")).toBe(false);
  });

  it('K-556: o helper de tests/fixtures que cita tsx é descoberto sozinho (job-sinal)', () => {
    expect(helpersDe(PASTA)).toContain('job-sinal');
  });

  it('K-556: spawn que roda um helper descoberto, sem citar tsx, conta como processo filho', () => {
    expect(sobeTsx("spawn(process.execPath, [...COSTURA, 'tests/fixtures/job-sinal.ts', modo])", ['job-sinal'])).toBe(true);
    expect(sobeTsx("expect(arquivo).toBe('tests/fixtures/job-sinal.ts')", ['job-sinal'])).toBe(false);
    expect(sobeTsx("spawn(process.execPath, ['tests/fixtures/job-sinal.ts'])", [])).toBe(false);
  });

  it('K-556: helper novo em tests/fixtures com tsx por dentro, citado por teste fora da lista, é pego sem editar a regex', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'filho-lista-'));
    try {
      mkdirSync(join(raiz, 'fixtures'));
      writeFileSync(join(raiz, 'fixtures', 'outro-filho.ts'), "export const costura = ['--import', 'tsx', 'x.ts'];");
      writeFileSync(join(raiz, 'fixtures', 'so-dado.ts'), 'export const dado = 1;');
      writeFileSync(join(raiz, 'a.test.ts'), "spawn(process.execPath, ['tests/fixtures/outro-filho.ts']);");
      writeFileSync(join(raiz, 'b.test.ts'), "spawn(process.execPath, ['tests/fixtures/so-dado.ts']);");
      expect(helpersDe(raiz)).toEqual(['outro-filho']);
      expect(foraDaLista(raiz, [])).toEqual(['a.test.ts']);
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });

  it('K-556 (limite declarado): helper fora de tests/fixtures não é seguido', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'filho-lista-'));
    try {
      mkdirSync(join(raiz, 'apoio'));
      writeFileSync(join(raiz, 'apoio', 'filho.ts'), "export const c = ['--import', 'tsx'];");
      writeFileSync(join(raiz, 'a.test.ts'), "spawn(process.execPath, ['tests/apoio/filho.ts']);");
      expect(foraDaLista(raiz, [])).toEqual([]);
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });

  it('a heurística aceita aspas duplas e crase em torno de tsx', () => {
    expect(sobeTsx('spawnSync(process.execPath, ["--import", "tsx", E])')).toBe(true);
    expect(sobeTsx('spawnSync(process.execPath, [`--import`, `tsx`, E])')).toBe(true);
    expect(sobeTsx('spawnSync(process.execPath, ["--import", "tsxx", E])')).toBe(false);
  });

  it('a varredura enxerga subpastas (tests/sub/x.test.ts que sobe tsx fica fora da lista)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'filho-lista-'));
    try {
      const sub = join(raiz, 'sub', 'fundo');
      mkdirSync(sub, { recursive: true });
      writeFileSync(join(sub, 'novo.test.ts'), "spawnSync(process.execPath, ['--import', 'tsx', E]);");
      writeFileSync(join(raiz, 'sub', 'texto.test.ts'), "expect(x).toBe('tsx')");
      expect(listar(raiz)).toContain('sub/fundo/novo.test.ts');
      expect(foraDaLista(raiz, [])).toEqual(['sub/fundo/novo.test.ts']);
      expect(foraDaLista(raiz, ['tests/sub/fundo/novo.test.ts'])).toEqual([]);
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });
});
