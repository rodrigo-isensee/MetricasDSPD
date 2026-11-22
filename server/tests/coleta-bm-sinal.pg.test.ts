import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { urlDoPapel } from '../src/plataforma/db/pool.js';
import { temOpenssl } from './acelerato-tls-helper.js';
import { cenarioVazio, subirServidorBm, type ServidorBm } from './businessmap-coleta-duble.js';
import { poolDe, url } from './pg/ctx.js';
import { importSemEnv } from './sem-env.js';

// Pedido 110 (E2.136, F3): SIGTERM no meio da coleta do BusinessMap, com a entrada real. O BusinessMap é um servidor HTTPS local do teste
// (a configuração exige https; o certificado é gerado na hora e entra pelo NODE_EXTRA_CA_CERTS só do filho): responde a primeira página
// e segura a segunda. Requer PG_TESTE_URL e openssl; sem eles, pulado.
// Esquema próprio (padrão dos vizinhos): o filho coletor grava marca, coletas, outbox e referência de verdade, e no esquema da suíte isso
// contaminaria o referencia-businessmap (vigência de hoje no lugar da inicial). Tudo cai no DROP SCHEMA do afterAll.
const d = describe.skipIf(!url || !temOpenssl());
const Q = 9031; // quadro só deste arquivo
const P = prefixoDeTeste();
const S = montarEsquemas(P);
const base = 940_000_000 + Math.floor(Math.random() * 50_000_000);
const card = (n: number): Record<string, unknown> => ({ card_id: base + n, title: 'Card de teste', type_id: 3, last_modified: new Date().toISOString(), owner_user_id: 5, co_owner_ids: [] });
const corposRef = {
  [`/boards/${Q}/currentStructure`]: {
    data: {
      columns: {
        '90311': { name: 'Fazendo', section: 3, flow_type: 1, parent_column_id: 0, workflow_id: 90310, limit: 0 },
        '90312': { name: 'Feito', section: 4, flow_type: 1, parent_column_id: 0, workflow_id: 90310, limit: 0 },
      },
      child_columns: {}, workflows: { '90310': { name: 'WF', top_columns: [90311, 90312], bottom_columns: [90311, 90312] } },
    },
  },
  [`/boards/${Q}/workflows`]: { data: [{ workflow_id: 90310, name: 'Projetos', type: 0 }] },
  '/cardTypes': { data: [{ type_id: 90311, name: 'Tipo de teste' }] },
};
// O incremental exige marca d'água (sem ela sai `sem-marca` antes da primeira página): o esquema próprio nasce vazio, então este arquivo semeia uma, bem antes dos cards.
const MARCA_SEMEADA = '2026-01-01T00:00:00Z';
const espera = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

d('F3 (pedido 110): SIGTERM no meio da coleta do BusinessMap', () => {
  let dono: pg.Pool;
  let duble: ServidorBm;
  let proxy: https.Server;
  let dir: string;
  let porta = 0;
  let segurar = true;
  let paginaSegura: () => void = () => undefined;
  const chegou = new Promise<void>((r) => { paginaSegura = r; });
  const segurados: http.ServerResponse[] = [];
  const saidas: { fim: Promise<number | null>; erro: () => string }[] = [];
  let saiu: { rc: number | null; erro: string } | undefined;

  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
    await dono.query(`INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, marca_dagua_ate) VALUES ('coleta_incremental', now(), now(), 'sucesso', 'bm-sinal-semente', $1)`, [MARCA_SEMEADA]);
    duble = await subirServidorBm({ ...cenarioVazio(), porPagina: 1, corpos: corposRef, cards: { [`${Q}|active`]: [card(1), card(2)] } });
    dir = mkdtempSync(join(tmpdir(), 'bm-sinal-'));
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir, 'k.pem'), '-out', join(dir, 'c.pem'), '-days', '2', '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1'], { stdio: 'ignore' });
    proxy = https.createServer({ key: readFileSync(join(dir, 'k.pem')), cert: readFileSync(join(dir, 'c.pem')) }, (req, res) => {
      const u = new URL(req.url ?? '', 'http://x');
      if (segurar && u.pathname === '/cards' && u.searchParams.get('page') === '2') {
        segurados.push(res); // segura a segunda página: nunca responde
        paginaSegura();
        return;
      }
      const alvo = new URL(req.url ?? '', duble.url);
      const saida = http.request(alvo, { method: req.method, headers: { accept: 'application/json' } }, (r) => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); });
      saida.on('error', () => res.destroy());
      saida.end();
    });
    await new Promise<void>((ok) => proxy.listen(0, '127.0.0.1', ok));
    porta = (proxy.address() as AddressInfo).port;
  }, 120_000);
  afterAll(async () => {
    for (const r of segurados) r.destroy();
    proxy.closeAllConnections();
    await new Promise<void>((ok) => proxy.close(() => ok()));
    await duble.fechar();
    rmSync(dir, { recursive: true, force: true });
    for (const e of [S.bm, S.ac, S.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  const marca = async (): Promise<number | null> => {
    const r = await dono.query<{ m: Date | null }>(`SELECT max(marca_dagua_ate) AS m FROM ${S.bm}.ctl_coleta WHERE tarefa = 'coleta_incremental' AND status = 'sucesso'`);
    return r.rows[0]!.m === null ? null : r.rows[0]!.m.getTime();
  };
  const ids = async (): Promise<number[]> => (await dono.query<{ c: string }>(`SELECT coleta_id AS c FROM ${S.bm}.ctl_coleta WHERE tarefa = 'coleta_incremental'`)).rows.map((x) => Number(x.c));

  const ambiente = (): NodeJS.ProcessEnv => ({
    PATH: process.env.PATH ?? '', NODE_EXTRA_CA_CERTS: join(dir, 'c.pem'), DSPD_SCHEMA_PREFIXO: P, LOG_LEVEL: 'silent',
    PG_COLETOR_URL: urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'),
    PG_REF_URL: urlDoPapel(url!, 'dspd_ref', process.env.DSPD_PWD_REF ?? 'ref_dev'),
    BUSINESSMAP_URL_BASE: `https://127.0.0.1:${porta}`, BUSINESSMAP_APIKEY: 'chave-f3-sinal-0123456789', BUSINESSMAP_QUADROS_IDS: String(Q),
  });
  const filho = (): { fim: Promise<number | null>; kill: () => void } => {
    // Hermético (K-534): a entrada lê o .env da raiz por process.loadEnvFile; o stub versionado (sem-env.ts) torna a chamada um no-op.
    const f = spawn(process.execPath, [...importSemEnv, '--import', 'tsx', 'src/entradas/coleta-businessmap.ts', 'incremental'], { cwd: process.cwd(), env: ambiente(), stdio: ['ignore', 'ignore', 'pipe'] });
    let erro = '';
    f.stderr.on('data', (b: Buffer) => { erro = (erro + b.toString('utf8')).slice(-2000); });
    const fim = new Promise<number | null>((r) => f.once('close', r));
    saidas.push({ fim, erro: () => erro });
    return { fim, kill: () => void f.kill('SIGTERM') };
  };

  it('SIGTERM com a segunda página presa: 143, nada com sucesso, marca igual e outbox intacta; a execução seguinte sai 0, fecha a órfã como falha e avança a marca', async () => {
    const antes = await ids();
    const marcaAntes = await marca();
    const f1 = filho();
    // o filho que sai antes da página 2 falha aqui na hora, com o stderr dele (só texto fixo e códigos, sem segredo), em vez de esperar 60 s
    const saidaCedo = f1.fim.then((rc) => { saiu = { rc, erro: saidas[0]?.erro() ?? '' }; });
    await Promise.race([
      chegou,
      saidaCedo.then(() => { throw new Error(`o filho saiu (rc=${String(saiu?.rc)}) antes da segunda página; stderr: ${saiu?.erro.trim() ?? ''}`); }),
      espera(60_000).then(() => { throw new Error('a segunda página não foi pedida'); }),
    ]);
    f1.kill();
    expect(await f1.fim).toBe(143);
    const novas = (await ids()).filter((i) => !antes.includes(i));
    expect(novas).toHaveLength(1);
    const orfa = novas[0]!;
    expect((await dono.query(`SELECT status FROM ${S.bm}.ctl_coleta WHERE coleta_id = $1`, [orfa])).rows[0]).toEqual({ status: 'em_andamento' });
    expect(await marca()).toBe(marcaAntes);
    expect((await dono.query(`SELECT 1 FROM ${S.core}.outbox WHERE payload ->> 'coletaId' = $1`, [String(orfa)])).rowCount).toBe(0);

    // execução seguinte: o servidor responde normal; a trava (de sessão) some quando o Postgres percebe a queda, então tenta de novo enquanto sair 3
    segurar = false;
    let rc: number | null = 3;
    for (let t = 0; t < 50 && rc === 3; t++) {
      rc = await filho().fim;
      if (rc === 3) await espera(100);
    }
    expect(rc).toBe(0);
    expect((await dono.query(`SELECT status FROM ${S.bm}.ctl_coleta WHERE coleta_id = $1`, [orfa])).rows[0]).toEqual({ status: 'falha' });
    const depois = await marca();
    expect(depois).not.toBeNull();
    expect(depois!).toBeGreaterThan(marcaAntes ?? 0);
  }, 180_000);
});
