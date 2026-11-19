import { spawn } from 'node:child_process';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';
import { poolDe, prefixo, S, url } from './pg/ctx.js';
import { urlDoPapel } from '../src/plataforma/db/pool.js';
import { gerarCertificado, temOpenssl } from './acelerato-tls-helper.js';

/** Requer o Postgres do Compose (PG_TESTE_URL) e openssl; sem eles, pulado. */
const d = describe.skipIf(!url || !temOpenssl());

/**
 * F4 (seção 3.4): `coleta ac` com a trava da fonte tomada por outra conexão sai 3 antes de ler a origem (o MySQL nem é contatado) e não projeta.
 * O caso "SIGTERM no meio da coleta" do desenho pede um servidor HTTP local, mas a origem do Acelerato é MySQL com TLS fixado: fica sem
 * prova de processo aqui (ver o relatório).
 */
d('coleta ac com trava da fonte ocupada (pg)', () => {
  let db: pg.Pool;
  let preso: pg.PoolClient;
  beforeAll(async () => { db = poolDe(); preso = await db.connect(); await preso.query('SELECT pg_advisory_lock(hashtext($1))', ['dspd:fonte:acelerato']); });
  afterAll(async () => { preso.release(true); await db.end(); });

  it('sai 3 e não projeta', async () => {
    const cert = gerarCertificado();
    const contar = async (): Promise<string> => (await db.query<{ n: string }>(`SELECT count(*)::text AS n FROM ${S.ac}.dim_chamado`)).rows[0]!.n;
    const antes = await contar();
    const codigo = await new Promise<number | null>((resolver) => {
      const filho = spawn(process.execPath, ['--import', 'tsx', 'src/entradas/coleta.ts', 'ac'], {
        cwd: process.cwd(), stdio: 'ignore',
        env: ambienteFilho({
          PG_COLETOR_URL: urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), DSPD_SCHEMA_PREFIXO: prefixo,
          ACELERATO_MYSQL_HOST: '127.0.0.1', ACELERATO_MYSQL_PORT: '3306', ACELERATO_MYSQL_DATABASE: 'x', ACELERATO_MYSQL_USER: 'u',
          ACELERATO_MYSQL_PASSWORD: 'p', ACELERATO_MYSQL_TLS_SHA256: cert.impressao, ACELERATO_MYSQL_TLS_CERT_PEM: cert.pem,
        }),
      });
      filho.once('close', resolver);
    });
    expect(codigo).toBe(3);
    expect(await contar()).toBe(antes);
  }, 120_000);
});
