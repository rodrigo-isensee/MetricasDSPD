import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type pg from 'pg';
import { poolDe, S, unico, url } from './pg/ctx.js';

/** Requer o Postgres do Compose (PG_TESTE_URL); sem a variável, pulado. */
const d = describe.skipIf(!url);
const CHAVE = 'dspd:fonte:teste';

/** Consulta em laço (a cada 100 ms) até a condição valer ou o prazo estourar: a queda da conexão é percebida de forma assíncrona (review A8). */
async function ate(cond: () => Promise<boolean> | boolean, prazoMs: number): Promise<boolean> {
  const limite = Date.now() + prazoMs;
  while (Date.now() < limite) {
    if (await cond()) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

d('SIGTERM com transação aberta e trava da fonte (F0)', () => {
  let db: pg.Pool;
  const tabela = `${S.core}.job_sinal_teste`;
  beforeAll(async () => {
    db = poolDe();
    await db.query(`CREATE TABLE IF NOT EXISTS ${tabela} (id text PRIMARY KEY)`);
  });
  afterAll(async () => {
    await db.query(`DROP TABLE IF EXISTS ${tabela}`);
    await db.end();
  });

  /** Tenta a trava numa conexão dedicada e a solta se a obteve. */
  async function travaLivre(): Promise<boolean> {
    const c = await db.connect();
    try {
      const ok = (await c.query<{ ok: boolean }>('SELECT pg_try_advisory_lock(hashtext($1)) AS ok', [CHAVE])).rows[0]!.ok;
      if (ok) await c.query('SELECT pg_advisory_unlock(hashtext($1))', [CHAVE]);
      return ok;
    } finally {
      c.release();
    }
  }

  it('SIGTERM sai 143; a conexão cai, a linha não existe e a trava fica livre (laço com prazo de 5 s)', async () => {
    const linha = unico('l');
    const pronto = join(mkdtempSync(join(tmpdir(), 'job-pg-')), 'pronto');
    const filho = spawn(process.execPath, ['--import', 'tsx', 'tests/fixtures/job-sinal.ts', 'pg'], {
      cwd: process.cwd(),
      env: { PATH: process.env.PATH ?? '', JOB_PG_URL: url!, JOB_TABELA: tabela, JOB_LINHA: linha, JOB_PRONTO: pronto, JOB_TETO_MS: '2000' },
      stdio: 'inherit',
    });
    const fim = new Promise<number | null>((r) => filho.once('close', r));
    expect(await ate(() => existsSync(pronto), 60_000)).toBe(true);
    expect(await travaLivre()).toBe(false); // antes do sinal o filho segura a trava
    filho.kill('SIGTERM');
    expect(await fim).toBe(143);
    const linhaAusente = async (): Promise<boolean> => (await db.query(`SELECT 1 FROM ${tabela} WHERE id = $1`, [linha])).rowCount === 0;
    expect(await ate(async () => (await linhaAusente()) && (await travaLivre()), 5000)).toBe(true);
  }, 90_000);
});
