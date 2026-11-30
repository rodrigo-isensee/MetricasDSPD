import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { carregarPessoaSetor, ErroPessoaSetor, lerListaPrivada, TETO_BYTES } from '../src/modulos/businessmap/pessoa-setor/index.js';
import { planejar, type Existente, type Pessoa } from '../src/modulos/businessmap/pessoa-setor/lista.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { ambienteFilho } from './ajuda-cli-filho.js';

// Pedido 113 (K-600 L4), testes do QA (casos de abuso AB1 a AB10 do modelo de ameaças, a parte que os testes do autor não alcançam). SÓ dados sintéticos gerados aqui.
// Obrigações: AB1/AB2 (caminho real em repositório, pelo comando), AB3 (diretório e FIFO por symlink), AB4 (acima do teto, pelo comando), AB5 (saída sem nome),
// AB6/AB7 (duas linhas na mesma pessoa com --gravar), AB8 (vigência anterior recusa antes de escrever) e a pessoa que sai e volta.
const MARCADOR = 'MARCADOR-QA-SINTETICO';
const CAB = 'centro_custo;setor;cadastro;nome';
const pasta = mkdtempSync(join(tmpdir(), 'pessoa-setor-qa-'));
afterAll(() => { rmSync(pasta, { recursive: true, force: true }); });
const ENTRADA = new URL('../src/entradas/pessoa-setor-sync.ts', import.meta.url).pathname;
const TSX = import.meta.resolve('tsx');
const SEM_ENV = join(pasta, 'sem-env.mjs');
writeFileSync(SEM_ENV, 'process.loadEnvFile = () => undefined;\n');
const rodar = (args: string[], env: Record<string, string> = {}): Promise<{ status: number | null; stdout: string; stderr: string }> =>
  new Promise((resolve, reject) => {
    const filho = spawn(process.execPath, ['--import', SEM_ENV, '--import', TSX, ENTRADA, ...args], { cwd: pasta, env: ambienteFilho(env) });
    let stdout = ''; let stderr = '';
    const timer = setTimeout(() => filho.kill('SIGKILL'), 60_000);
    filho.stdout.on('data', (d) => (stdout += String(d)));
    filho.stderr.on('data', (d) => (stderr += String(d)));
    filho.on('error', reject);
    filho.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
  });
const arquivo = (dir: string, corpo = `${CAB}\n65302;Rotulo;000777;${MARCADOR}\n`): string => {
  mkdirSync(dir, { recursive: true });
  const f = join(dir, 'lista.csv');
  writeFileSync(f, corpo, { mode: 0o600 });
  return f;
};
const mensagem = (f: () => unknown): string => { try { f(); } catch (e) { return e instanceof ErroPessoaSetor ? e.message : 'outro'; } return ''; };
const limpa = (r: { stdout: string; stderr: string }, f: string): void => {
  expect(r.stdout).toBe('');
  expect(`${r.stdout}${r.stderr}`).not.toMatch(new RegExp(`${MARCADOR}|000777|${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
};

describe('113 K-600 L4 (QA): recusa de caminho e de tamanho pelo comando', () => {
  it('AB1: GIT_DIR no ambiente recusa o comando inteiro com --gravar, sem conteúdo nem caminho na saída', async () => {
    const f = arquivo(join(pasta, 'fora-gitdir'));
    const r = await rodar(['--arquivo', f, '--vigente-de', '2026-11-23', '--gravar'], { GIT_DIR: '/x' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('GIT_DIR');
    limpa(r, f);
  });
  it('AB2: pasta que é symlink para dentro de repositório recusa pelo caminho real (comando)', async () => {
    mkdirSync(join(pasta, 'rep-link', '.git'), { recursive: true });
    arquivo(join(pasta, 'rep-link', 'dados'));
    symlinkSync(join(pasta, 'rep-link', 'dados'), join(pasta, 'atalho'));
    const f = join(pasta, 'atalho', 'lista.csv');
    const r = await rodar(['--arquivo', f, '--vigente-de', '2026-11-23', '--gravar']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('repositório git');
    limpa(r, f);
  });
  it('AB3: diretório e symlink para FIFO são recusados sem travar', () => {
    expect(mensagem(() => lerListaPrivada(pasta, {}))).toMatch(/arquivo regular/);
    mkdirSync(join(pasta, 'f'));
    execFileSync('mkfifo', [join(pasta, 'f', 'p')]);
    symlinkSync(join(pasta, 'f', 'p'), join(pasta, 'elo-fifo'));
    expect(mensagem(() => lerListaPrivada(join(pasta, 'elo-fifo'), {}))).toMatch(/arquivo regular/);
  });
  it('AB4: arquivo 1 byte acima do teto sai 1 pelo comando, sem conteúdo na saída', async () => {
    const base = `${CAB}\n65302;x;000777;${MARCADOR}\n`;
    const f = arquivo(join(pasta, 'grande'), base + ' '.repeat(TETO_BYTES - base.length + 1));
    const r = await rodar(['--arquivo', f, '--vigente-de', '2026-11-23']);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/teto/);
    limpa(r, f);
  });
});

// banco de mentira (mesma ideia do teste do autor), reescrito aqui para o arquivo ser autocontido
const S = montarEsquemas('');
type Consulta = { sql: string; params: unknown[] };
const banco = (nomes: string[], existentes: object[] = []): { coletor: PoolLike; ref: PoolLike; refSql: Consulta[] } => {
  const montar = (registro: Consulta[]): PoolLike => {
    const query = (sql: string, params: unknown[] = []): Promise<{ rows: object[] }> => {
      registro.push({ sql, params });
      let rows: object[] = [];
      if (sql.includes('FROM dspd_bm.dim_responsavel')) rows = nomes.map((n, i) => ({ pessoa_ref: String(i + 1), responsavel_id: String(101 + i), responsavel_nome: n }));
      else if (sql.includes('FROM dspd_bm.ref_dominio')) rows = [{ codigo: '65302' }, { codigo: '65304' }];
      else if (sql.includes('FROM dspd_bm.ref_pessoa_setor')) rows = existentes;
      else if (sql.includes('INSERT INTO dspd_core.ref_versao_criterio (')) rows = [{ versao_id: '7' }];
      return Promise.resolve({ rows });
    };
    return { query, connect: () => Promise.resolve({ query, release: () => undefined }), end: () => Promise.resolve() } as unknown as PoolLike;
  };
  const refSql: Consulta[] = [];
  return { coletor: montar([]), ref: montar(refSql), refSql };
};
const args = (vigenteDe: string, gravar: boolean) => ({ arquivo: 'x', vigenteDe, gravar });

describe('113 K-600 L4 (QA): carga com banco de mentira', () => {
  it('AB6/AB7: duas linhas da lista na mesma pessoa (centros diferentes) com --gravar não gravam e contam ambíguas', async () => {
    const b = banco(['Pessoa Qa Um']);
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, `${CAB}\n65302;x;1;Pessoa Qa Um\n65304;x;2;pessoa qa um`, args('2026-11-23', true));
    expect(r).toMatchObject({ ambiguas: 2, casadas: 0, abertas: 0, gravou: false });
    expect(b.refSql).toEqual([]);
  });
  it('AB6/AB7: lista mista (uma pessoa pareada e uma sem par, ou uma ambígua) com --gravar não grava nem a pareada', async () => {
    for (const extra of ['65304;x;2;Ninguem Qa', '65304;x;2;Pessoa Qa Homonima']) {
      const b = banco(['Pessoa Qa Um', 'Pessoa Qa Homonima', 'PESSOA QA HOMONIMA']);
      const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, `${CAB}\n65302;x;1;Pessoa Qa Um\n${extra}`, args('2026-11-23', true));
      expect(r).toMatchObject({ casadas: 1, abertas: 0, gravou: false });
      expect(r.semPar + r.ambiguas).toBe(1);
      expect(b.refSql).toEqual([]);
    }
  });
  it('AB5: o resultado tem só contagens e o flag gravou (nenhuma chave nem valor de texto)', async () => {
    const b = banco([MARCADOR]);
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, `${CAB}\n65302;${MARCADOR};000777;${MARCADOR}`, args('2026-11-23', false));
    expect(Object.keys(r).sort()).toEqual(['abertas', 'abertasGrupo', 'ambiguas', 'casadas', 'contasAgrupadas', 'fechadas', 'fechadasGrupo', 'gravou', 'grupos', 'iguais', 'iguaisGrupo', 'lidas', 'semPar']);
    expect(Object.values(r).every((v) => typeof v === 'number' || typeof v === 'boolean')).toBe(true);
  });
  it('AB8: vigência anterior à gravada recusa antes de qualquer escrita e a mensagem não leva nome', async () => {
    const b = banco([MARCADOR], [{ pessoa_ref: '1', centro_custo: '65302', vigente_de: '2026-12-01', vigente_ate: null }]);
    const falha = carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, `${CAB}\n65304;x;000777;${MARCADOR}`, args('2026-11-30', true));
    await expect(falha).rejects.toThrow(/não é posterior/);
    await expect(falha).rejects.not.toThrow(new RegExp(MARCADOR));
    expect(b.refSql).toEqual([]);
  });
  it('pessoa que sai e volta: vigência depois do fechamento abre de novo, sem fechar nada; no mesmo dia do fechamento recusa', async () => {
    const pessoas: Pessoa[] = [{ pessoaRef: '1', responsavelId: '101', nome: 'Pessoa Qa Um' }];
    const linhas = [{ centro: '65302', nome: 'pessoa qa um', grupo: 2 }];
    const fechada: Existente[] = [{ pessoaRef: '1', centro: '65302', vigenteDe: '2026-10-01', vigenteAte: '2026-11-30' }];
    expect(planejar(linhas, pessoas, fechada, '2026-12-01')).toMatchObject({ abrir: [{ pessoaRef: '1', centro: '65302' }], fechar: [], iguais: 0 });
    expect(mensagem(() => planejar(linhas, pessoas, fechada, '2026-11-30'))).toMatch(/não é posterior/);
    const b = banco(['Pessoa Qa Um'], [{ pessoa_ref: '1', centro_custo: '65302', vigente_de: '2026-10-01', vigente_ate: '2026-11-30' }]);
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, `${CAB}\n65302;x;1;Pessoa Qa Um`, args('2026-12-01', true));
    expect(r).toMatchObject({ abertas: 1, fechadas: 0, gravou: true });
    expect(b.refSql.some((c) => /DELETE|TRUNCATE/i.test(c.sql))).toBe(false);
  });
});
