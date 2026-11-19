import { spawn } from 'node:child_process';
import net from 'node:net';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { urlDoPapel } from '../src/plataforma/db/pool.js';
import { ambienteFilho } from './ajuda-cli-filho.js';
import { gerarCertificado, temOpenssl } from './acelerato-tls-helper.js';
import { LISTAS_BANCO } from './acelerato-duble.js';
import { poolDe, url } from './pg/ctx.js';

/** Requer o Postgres do Compose (PG_TESTE_URL) e openssl; sem eles, pulado. */
const d = describe.skipIf(!url || !temOpenssl());

const esperar = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });

/**
 * F4 (seção 3.3, correção E2.140): SIGTERM no meio da coleta do Acelerato. A origem é MySQL com TLS fixado, sem origem HTTP; o teste sobe um
 * servidor TCP local que aceita a conexão e não manda o handshake. O `accept` prova que o job tomou a trava `dspd:fonte:acelerato` e está
 * lendo a origem (a gravação é uma transação só, depois da leitura). SIGTERM: saída 143, trava livre, nada gravado.
 */
d('coleta ac: SIGTERM no meio da leitura da origem (pg)', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool;
  let servidor: net.Server;
  const sockets = new Set<net.Socket>();

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    // Guardas antes da conexão: esquema sem seed (recém-migrado), listas de referência carregadas e sem coleta anterior (sem comparação de parâmetros).
    for (const [i, l] of LISTAS_BANCO.entries()) {
      await dono.query(`INSERT INTO ${E.ac}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ($1, $2, '2026-01-01', $3, $4)`, [l.campo, l.codigo, l.rotulo, i]);
    }
  });
  afterAll(async () => {
    for (const s of sockets) s.destroy();
    await new Promise<void>((r) => { if (servidor?.listening) servidor.close(() => { r(); }); else r(); });
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  const estado = async (): Promise<{ ctl: string; marca: string | null; dim: string }> => {
    const ctl = await dono.query<{ n: string; marca: Date | null }>(`SELECT count(*)::text AS n, max(marca_dagua_ate) AS marca FROM ${E.ac}.ctl_coleta`);
    const dim = await dono.query<{ n: string }>(`SELECT count(*)::text AS n FROM ${E.ac}.dim_chamado`);
    return { ctl: ctl.rows[0]!.n, marca: ctl.rows[0]!.marca?.toISOString() ?? null, dim: dim.rows[0]!.n };
  };

  /** A trava livre: tenta tomá-la numa conexão à parte, em laço (a queda do cliente chega ao backend de forma assíncrona). */
  const travaLivre = async (prazoMs: number): Promise<boolean> => {
    const limite = Date.now() + prazoMs;
    while (Date.now() < limite) {
      const c = await dono.connect();
      try {
        const r = await c.query<{ ok: boolean }>('SELECT pg_try_advisory_lock(hashtext($1)) AS ok', ['dspd:fonte:acelerato']);
        if (r.rows[0]!.ok) { await c.query('SELECT pg_advisory_unlock(hashtext($1))', ['dspd:fonte:acelerato']); return true; }
      } finally { c.release(); }
      await esperar(100);
    }
    return false;
  };

  it('sai 143 com a trava livre e nada gravado', async () => {
    const cert = gerarCertificado();
    const conectou = new Promise<void>((resolver) => {
      servidor = net.createServer((s) => { sockets.add(s); s.on('error', () => undefined); resolver(); });
    });
    await new Promise<void>((r) => { servidor.listen(0, '127.0.0.1', r); });
    const porta = (servidor.address() as net.AddressInfo).port;
    const antes = await estado();

    const senhaPg = process.env.DSPD_PWD_COLETOR ?? 'coletor_dev';
    const filho = spawn(process.execPath, ['--import', 'tsx', 'src/entradas/coleta.ts', 'ac'], {
      cwd: process.cwd(), stdio: ['ignore', 'ignore', 'pipe'],
      env: ambienteFilho({
        PG_COLETOR_URL: urlDoPapel(url!, 'dspd_coletor', senhaPg), DSPD_SCHEMA_PREFIXO: prefixo,
        ACELERATO_MYSQL_HOST: '127.0.0.1', ACELERATO_MYSQL_PORT: String(porta), ACELERATO_MYSQL_DATABASE: 'x', ACELERATO_MYSQL_USER: 'u',
        ACELERATO_MYSQL_PASSWORD: 'p', ACELERATO_MYSQL_TLS_SHA256: cert.impressao, ACELERATO_MYSQL_TLS_CERT_PEM: cert.pem,
      }),
    });
    let erro = '';
    filho.stderr!.on('data', (b: Buffer) => { erro += b.toString(); });
    const saida = new Promise<number | null>((resolver) => { filho.once('close', resolver); });
    const semSegredo = (t: string): string => [senhaPg, cert.pem, 'p'].reduce((acc, s) => (s.length > 1 ? acc.replaceAll(s, '***') : acc), t).slice(-2000);

    try {
      // Se o filho sair antes de conectar, falha na hora com o stderr dele, em vez de esperar o prazo às cegas.
      const primeiro = await Promise.race([
        conectou.then(() => 'conectou' as const),
        saida.then((c) => `saiu:${String(c)}` as const),
        esperar(60_000).then(() => 'prazo' as const),
      ]);
      if (primeiro !== 'conectou') {
        throw new Error(`o filho não chegou a conectar na origem (${primeiro}); stderr: ${semSegredo(erro)}`);
      }
      filho.kill('SIGTERM');
      const codigo = await Promise.race([saida, esperar(20_000).then(() => 'sem-saida' as const)]);
      expect(codigo, `stderr: ${semSegredo(erro)}`).toBe(143);
    } finally {
      if (filho.exitCode === null && filho.signalCode === null) filho.kill('SIGKILL');
    }

    expect(await travaLivre(5_000), 'a trava dspd:fonte:acelerato continua tomada após 5 s').toBe(true);
    expect(await estado()).toEqual(antes);
  }, 120_000);
});
