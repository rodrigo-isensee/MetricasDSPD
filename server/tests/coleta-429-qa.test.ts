import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { coletarCards, comRetentativa429, ErroColetaBm } from '../src/modulos/businessmap/coleta.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { bancoFalso, subirServidorBm, type ServidorBm } from './businessmap-coleta-duble.js';
import { analisarArgumentosToque } from '../src/modulos/businessmap/toque-comando.js';
import { criarClienteHttp, ErroBusinessMap } from '../src/plataforma/http.js';

// QA K-644 (E18.115): obrigações do brief que o teste do autor não prende na fronteira.
let servidores: Server[] = [];
const bm: ServidorBm[] = [];
afterEach(async () => { for (const b of bm.splice(0)) await b.fechar(); for (const s of servidores) { s.closeAllConnections(); await new Promise<void>((ok) => s.close(() => ok())); } servidores = []; });
const subir = async (resp: (n: number) => { status: number; cab?: Record<string, string> }): Promise<string> => {
  let n = 0;
  const s = createServer((_q, r) => { n += 1; const x = resp(n); r.writeHead(x.status, x.cab ?? {}); r.end('{}'); });
  servidores.push(s);
  await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
  return `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
};
const clienteSem = (urlBase: string) => criarClienteHttp({ urlBase, apikey: 'chave-de-teste-0123456789', limitePorMinuto: 600, timeoutMs: 2000 }, { agora: () => 0, dormir: async () => undefined });
const falha = async (p: Promise<unknown>): Promise<ErroBusinessMap> => { try { await p; } catch (e) { return e as ErroBusinessMap; } throw new Error('esperava erro'); };

describe('K-644 QA: o cliente real entrega a espera sugerida do 429 esgotado', () => {
  it('429 esgotado leva esperaSugeridaMs do Retry-After; sem dica, 60 000; 503 não leva', async () => {
    const com = await falha(clienteSem(await subir(() => ({ status: 429, cab: { 'retry-after': '3' } }))).get('/boards'));
    expect(com).toMatchObject({ tipo: 'indisponivel', status: 429, esperaSugeridaMs: 3000 });
    const sem = await falha(clienteSem(await subir(() => ({ status: 429 }))).get('/boards'));
    expect(sem.esperaSugeridaMs).toBe(60_000);
    const cinco = await falha(clienteSem(await subir(() => ({ status: 503 }))).get('/boards'));
    expect(cinco.esperaSugeridaMs).toBeUndefined();
  });
});

describe('K-644 QA: comRetentativa429 nas fronteiras', () => {
  const e429 = (ms?: number): ErroBusinessMap => new ErroBusinessMap('indisponivel', 'x', 429, 'HTTP 429', ms);
  const clienteQue = (falhas: number, ms?: number) => { let n = 0; return { n: () => n, get: (async () => { n += 1; if (n <= falhas) throw e429(ms); return { ok: 1 }; }) as never }; };

  it('Retry-After ausente espera 60 s, e o teto menor que 60 s vence; dica 0 espera 0', async () => {
    const esperas: number[] = [];
    const dormir = (ms: number): Promise<void> => { esperas.push(ms); return Promise.resolve(); };
    await comRetentativa429(clienteQue(1), { dormir }).cliente.get('/cards');
    await comRetentativa429(clienteQue(1), { espera429MaxMs: 5000, dormir }).cliente.get('/cards');
    await comRetentativa429(clienteQue(1, 0), { dormir }).cliente.get('/cards');
    expect(esperas).toEqual([60_000, 5000, 0]);
  });

  it('teto padrão da espera é 120 000 ms: Retry-After de 120 s passa inteiro (nem 60 s, nem mais)', async () => {
    const esperas: number[] = [];
    await comRetentativa429(clienteQue(1, 120_000), { dormir: (ms) => { esperas.push(ms); return Promise.resolve(); } }).cliente.get('/cards');
    expect(esperas).toEqual([120_000]);
  });

  it('fronteira do teto de tentativas: sucesso na última repetição passa; uma falha a mais propaga com a contagem', async () => {
    const dormir = (): Promise<void> => Promise.resolve();
    const ok = clienteQue(3);
    const r = comRetentativa429(ok, { tentativas429: 3, dormir });
    await r.cliente.get('/cards');
    expect([ok.n(), r.tentativas()]).toEqual([4, 4]);
    const ruim = clienteQue(4);
    const r2 = comRetentativa429(ruim, { tentativas429: 3, dormir });
    await expect(r2.cliente.get('/cards')).rejects.toMatchObject({ status: 429 });
    expect([ruim.n(), r2.tentativas()]).toEqual([4, 4]);
  });

  it('tentativas429 negativo não repete e a contagem volta a 1 na leitura seguinte', async () => {
    const c = clienteQue(1);
    const r = comRetentativa429(c, { tentativas429: -5, dormir: () => Promise.reject(new Error('não deve esperar')) });
    await expect(r.cliente.get('/cards')).rejects.toBeInstanceOf(ErroBusinessMap);
    expect(r.tentativas()).toBe(1);
    await r.cliente.get('/cards');
    expect(r.tentativas()).toBe(1);
  });
});

describe('K-644 QA: --orcamento no comando', () => {
  it('fronteiras 1 e 500 valem; 0, 501, vazio, letra e sinal são recusados sem eco do valor', () => {
    expect(analisarArgumentosToque(['--orcamento=1'])).toMatchObject({ orcamento: 1 });
    expect(analisarArgumentosToque(['--orcamento=500'])).toMatchObject({ orcamento: 500 });
    for (const ruim of ['--orcamento=0', '--orcamento=501', '--orcamento=', '--orcamento=abc', '--orcamento=-3', '--orcamento=1000', '--orcamento']) {
      let erro: unknown;
      try { analisarArgumentosToque([ruim]); } catch (e) { erro = e; }
      expect(erro, ruim).toBeInstanceOf(ErroColetaBm);
      expect(String((erro as Error).message), ruim).toBe('uso: bm:carga-toque [--janela=<minutos de 1 a 600>] [--orcamento=<requisições de 1 a 500>] | --amostra[=<N par de 2 a 200>]'); // só a linha de uso, sem eco do valor recebido
    }
  });
});

describe('K-644 QA: a leitura de /tags também repete o 429 e grava as tentativas', () => {
  it('429 em /tags esgota as 3 repetições, grava tentativas 4 e a execução fecha como falha', async () => {
    const servidor = await subirServidorBm({ cards: {}, porPagina: 100, users: {}, status: { tags: 429 }, corpos: {} });
    bm.push(servidor);
    const bd = bancoFalso({});
    const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    const esperas: number[] = [];
    const r = await coletarCards({ cliente, pool: bd.pool, S: montarEsquemas(''), quadros: [35], hostBase: 'bm.exemplo.test', agora: () => new Date('2026-11-02T12:00:00Z'), dormir: (ms) => { esperas.push(ms); return Promise.resolve(); } }, { tipo: 'carga_inicial' });
    expect(r.estado).toBe('falha');
    expect(bd.estado.falhas).toEqual([{ entidade: 'tags', idOrigem: null, erro: 'indisponivel (HTTP 429)', tentativas: 4 }]);
    expect(esperas).toHaveLength(3);
  });
});
