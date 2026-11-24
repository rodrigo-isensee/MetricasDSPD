import { afterEach, describe, expect, it } from 'vitest';
import { coletarCards } from '../src/modulos/businessmap/coleta.js';
import { coletarApontamentos, type DepsApontamento } from '../src/modulos/businessmap/apontamento/coleta.js';
import { varrerPresenca, type DepsVarredura } from '../src/modulos/businessmap/varredura.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp, ErroBusinessMap, falhaGravada } from '../src/plataforma/http.js';
import { cenarioWorklogVazio, registroWorklog, subirServidorWorklog, type ServidorWorklog } from './apontamento-duble.js';
import { bancoApontamento } from './apontamento-banco-falso.js';
import { bancoFalso, subirServidorBm, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do K-613 (pedido 113): a causa chega à coluna `erro` em cada gravador; tempo esgotado fica sem causa; o texto é curto e sem URL.
const S = montarEsquemas('');
const sem = { dormir: () => Promise.resolve() };
const abertos: (ServidorBm | ServidorWorklog)[] = [];
afterEach(async () => { for (const s of abertos.splice(0)) await s.fechar(); });
const cfg = (urlBase: string, timeoutMs = 2000) => ({ urlBase, apikey: 'chave-k613-de-teste-0123456789', limitePorMinuto: 100_000, timeoutMs });

describe('K-613 QA: causa da falha', () => {
  it('tempo esgotado não leva causa e grava só o código; o texto gravado cabe em varchar(500) e não traz URL', async () => {
    const s = await subirServidorBm({ cards: {}, porPagina: 100, users: {}, status: {}, corpos: {} });
    abertos.push(s);
    const lento = criarClienteHttp(cfg(s.url, 1), { ...sem, fetchImpl: (_u, o) => new Promise((_ok, no) => { (o as { signal: AbortSignal }).signal.addEventListener('abort', () => no(new DOMException('t', 'TimeoutError'))); }) });
    const e = (await lento.get('/boards').then(() => null, (x: unknown) => x)) as ErroBusinessMap;
    expect(e.tipo).toBe('tempo-esgotado');
    expect(e.causa).toBeUndefined();
    expect(falhaGravada(e)).toBe('tempo-esgotado');
    for (const g of [falhaGravada(new ErroBusinessMap('indisponivel', 'GET http://x', 503, 'HTTP 503')), falhaGravada(new ErroBusinessMap('indisponivel', 'x', undefined, 'rede'))]) {
      expect(g.length).toBeLessThan(500);
      expect(g).not.toMatch(/http:|https:|\/|127\./);
    }
  });

  it('varredura: 5xx repetido grava "indisponivel (HTTP 500)" e a leitura segue para o estado seguinte', async () => {
    const servidor = await subirServidorBm({ cards: { '35|active': [{ card_id: 1 }] }, porPagina: 2, users: {}, status: { '35|archived': 500 }, corpos: {} });
    abertos.push(servidor);
    const falhas: unknown[][] = [];
    const responder = (c: Chamada): Resposta => {
      const t = c.texto;
      if (t.startsWith('SELECT coleta_id')) return [];
      if (t.includes('pg_try_advisory_lock')) return [{ ok: true }];
      if (t.includes('AS valor FROM dspd_bm.ctl_coleta')) return [];
      if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta (')) return [{ coleta_id: '77' }];
      if (t.includes('SELECT DISTINCT ON (id_origem)')) return [];
      if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta_falha')) { falhas.push([...c.valores]); return []; }
      if (t.includes('SET status = $2, finalizado_em')) return { rows: [], rowCount: 1 };
      if (t.includes('INSERT INTO dspd_core.outbox')) return [{ evento_id: '1' }];
      return [];
    };
    const bd = criarDublePg(responder);
    const deps: DepsVarredura = { cliente: criarClienteHttp(cfg(servidor.url), sem), pool: bd.pool, S, quadros: [35], hostBase: 'bm.exemplo.test', agora: () => new Date('2026-11-22T12:00:00Z') };
    await varrerPresenca(deps);
    expect(falhas.map((f) => f[2])).toEqual(['indisponivel (HTTP 500)']);
    expect(servidor.pedidos.some((p) => p.consulta.get('state') === 'discarded')).toBe(true);
  });

  it('apontamento: 5xx repetido na leitura do lote grava "indisponivel (HTTP 500)" em ctl_coleta_falha', async () => {
    const servidor = await subirServidorWorklog({ ...cenarioWorklogVazio(), registros: [registroWorklog({})], status: { '/loggedTime': 500 } });
    abertos.push(servidor);
    const banco = bancoApontamento({ escopo: [{ card_id: '9100000000', type_id: '7' }] });
    const deps: DepsApontamento = {
      cliente: criarClienteHttp(cfg(servidor.url), sem), pool: banco.pool, S, hostBase: 'bm.exemplo.test', agora: () => new Date('2026-11-04T15:00:00Z'),
      classificar: () => ({ subgrupo: 'reuniao', flags: 0, qtdPalavras: 1, versaoDicionario: 'd' }), sal: 'sal-de-teste-com-pelo-menos-32-bytes!!',
    };
    await coletarApontamentos(deps, { tipo: 'carga_inicial' });
    expect(banco.estado.falhas.map((f) => f.erro)).toEqual(['indisponivel (HTTP 500)']);
  });

  it('coleta: 5xx repetido na leitura das etiquetas grava "indisponivel (HTTP 500)" na entidade tags', async () => {
    const servidor = await subirServidorBm({ cards: {}, porPagina: 100, users: {}, status: { tags: 500 }, corpos: {} });
    abertos.push(servidor);
    const bd = bancoFalso({});
    await coletarCards({ cliente: criarClienteHttp(cfg(servidor.url), sem), pool: bd.pool, S, quadros: [35], hostBase: 'bm.exemplo.test', agora: () => new Date('2026-11-22T12:00:00Z') }, { tipo: 'carga_inicial' });
    expect(bd.estado.falhas).toEqual([{ entidade: 'tags', idOrigem: null, erro: 'indisponivel (HTTP 500)' }]);
  });
});
