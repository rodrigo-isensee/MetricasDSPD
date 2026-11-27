import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { poolDe, url } from './pg/ctx.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { urlDoPapel } from '../src/plataforma/db/pool.js';

/** Requer o Postgres do Compose (PG_TESTE_URL); sem a variável, pulado. */
const d = describe.skipIf(!url);
const DIR = fileURLToPath(new URL('../', import.meta.url));

function rodar(entrada: string, env: Record<string, string>): Promise<{ codigo: number; saida: string; erro: string }> {
  return new Promise((resolver, rejeitar) => {
    const f = spawn(process.execPath, ['--import', 'tsx', `src/entradas/${entrada}.ts`], { cwd: DIR, env: { PATH: process.env.PATH ?? '', ...env } });
    let saida = '';
    let erro = '';
    f.stdout.on('data', (c: Buffer) => (saida += c.toString()));
    f.stderr.on('data', (c: Buffer) => (erro += c.toString()));
    f.once('error', rejeitar);
    f.once('close', (codigo) => resolver({ codigo: codigo ?? 1, saida, erro }));
  });
}

d('migrar e preparar-versao (F1)', () => {
  // Esquema próprio: o filho grava com commit; no esquema da suíte, outro pg veria migrações e versão de critério alheias.
  const P = prefixoDeTeste(), E = montarEsquemas(P);
  let dono: pg.Pool;
  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
  }, 120_000);
  afterAll(async () => {
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('migrar com URL inválida sai 1 e o stderr não traz a URL nem o texto do pg', async () => {
    const invalida = 'postgres://dspd_migrador:segredo_x@127.0.0.1:1/inexistente';
    const r = await rodar('migrar', { PG_MIGRADOR_URL: invalida, DSPD_SCHEMA_PREFIXO: P });
    expect(r.codigo).toBe(1);
    expect(r.erro).toContain('migrar falhou:');
    expect(r.erro + r.saida).not.toMatch(/segredo_x|127\.0\.0\.1|ECONNREFUSED|inexistente/);
  });

  it('preparar-versao duas vezes seguidas: a segunda não grava linha nova em ref_*, ref_versao_criterio nem ctl_coleta', async () => {
    const db = dono;
    const env = {
      PG_MIGRADOR_URL: url!, PG_COLETOR_URL: urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'),
      PG_REF_URL: urlDoPapel(url!, 'dspd_ref', process.env.DSPD_PWD_REF ?? 'ref_dev'), DSPD_SCHEMA_PREFIXO: P,
    };
    const contagens = async (): Promise<Record<string, number>> => {
      const t = await db.query<{ s: string; t: string }>(
        `SELECT schemaname AS s, tablename AS t FROM pg_tables WHERE schemaname = ANY($1) AND (tablename LIKE 'ref\\_%' OR tablename = 'ctl_coleta')`,
        [[E.bm, E.ac, E.core]]);
      const out: Record<string, number> = {};
      for (const { s, t: n } of t.rows) out[`${s}.${n}`] = Number((await db.query<{ n: string }>(`SELECT count(*) AS n FROM ${s}.${n}`)).rows[0]!.n);
      return out;
    };
    expect((await rodar('preparar-versao', env)).codigo).toBe(0);
    const antes = await contagens();
    expect((await rodar('preparar-versao', env)).codigo).toBe(0);
    expect(await contagens()).toEqual(antes);
    // K-788: o único teto de execução aqui é o de 120 s do vitest, para 2 x (1 + 8) partidas de tsx sob carga; os 20 s de executarEntrada
    // só valem depois do SIGTERM. "Test timed out" é carga, não defeito de idempotência; se o toEqual falhar, guardar as duas contagens do log.
  }, 120_000);
});
