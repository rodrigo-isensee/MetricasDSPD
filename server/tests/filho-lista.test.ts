import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FILHO } from '../vitest.filho.ts';

// K-544: teste que sobe entrada com tsx precisa estar na lista FILHO (projeto `filho`, em série); fora dela cai no `unit` e estoura o tempo sob carga (K-535).
const PASTA = import.meta.dirname;
const CHAMADA = /\b(spawn|spawnSync|execFile|execFileSync|execFileP|fork|execa)\s*\(/;
// K-556: o helper tests/fixtures/job-sinal.ts sobe o filho com tsx; quem o cita junto de spawn também conta, mesmo sem escrever 'tsx'.
// Limite declarado: outro helper que suba tsx por dentro e não esteja nesta regex escapa da guarda; acrescente o nome aqui.
const TSX = /['"`]tsx['"`]|resolve\(\s*['"]tsx['"]|\bjob-sinal\b/;
// Citam spawn e 'tsx' só como texto de fixture (código sintético para a varredura), sem subir tsx.
const SO_TEXTO = new Set(['varredura-env.test.ts']);

const sobeTsx = (fonte: string): boolean => CHAMADA.test(fonte) && TSX.test(fonte);
const ler = (n: string): string => readFileSync(join(PASTA, n), 'utf8');
// Caminhos relativos (com '/') dos .test.ts em qualquer subpasta: o projeto `unit` inclui tests/**/*.test.ts.
const listar = (raiz: string): string[] =>
  readdirSync(raiz, { recursive: true, encoding: 'utf8' })
    .map((n) => n.replaceAll('\\', '/'))
    .filter((n) => n.endsWith('.test.ts') && !n.endsWith('.pg.test.ts') && n !== 'filho-lista.test.ts');
const foraDaLista = (raiz: string, filho: readonly string[]): string[] =>
  listar(raiz).filter(
    (n) => !SO_TEXTO.has(n) && !filho.includes(`tests/${n}`) && sobeTsx(readFileSync(join(raiz, n), 'utf8')),
  );

describe('lista FILHO do vitest (K-544)', () => {
  const candidatos = listar(PASTA);

  it('todo teste que sobe tsx como processo filho está em FILHO', () => {
    const fora = foraDaLista(PASTA, FILHO);
    expect(fora, 'acrescente o arquivo a server/vitest.filho.ts').toEqual([]);
  });

  it('FILHO só lista arquivos que existem e que de fato sobem tsx', () => {
    for (const f of FILHO) {
      const n = f.replace('tests/', '');
      expect(candidatos, f).toContain(n);
      expect(sobeTsx(ler(n)), f).toBe(true);
    }
  });

  it('a isenção SO_TEXTO ainda é necessária (o arquivo casa a heurística)', () => {
    for (const n of SO_TEXTO) expect(sobeTsx(ler(n)), n).toBe(true);
  });

  it('a heurística reconhece as formas conhecidas e ignora texto sem chamada', () => {
    expect(sobeTsx("spawnSync(process.execPath, ['--import', 'tsx', E])")).toBe(true);
    expect(sobeTsx("await execFileP(process.execPath, ['--import', 'tsx', E])")).toBe(true);
    expect(sobeTsx("const TSX = import.meta.resolve('tsx'); spawn(process.execPath, [TSX])")).toBe(true);
    expect(sobeTsx("expect(pkg.scripts.x).toBe('tsx src/a.ts')")).toBe(false);
    expect(sobeTsx("spawnSync('bash', [SCRIPT])")).toBe(false);
  });

  it('K-556: spawn que roda o helper job-sinal sem citar tsx conta como processo filho', () => {
    expect(sobeTsx("spawn(process.execPath, [...COSTURA, 'tests/fixtures/job-sinal.ts', modo])")).toBe(true);
    expect(sobeTsx("expect(arquivo).toBe('tests/fixtures/job-sinal.ts')")).toBe(false);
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
