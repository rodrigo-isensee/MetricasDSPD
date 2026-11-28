import { gzipSync } from 'node:zlib';
import { SCHEMAS_LISTA_CARDS, TIPO_ID, type ResultadoO10, type ResultadoO12 } from '@metricas-dspd/contratos';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { chavesDePessoa, TERMOS_DE_PESSOA } from './guarda-campo-pessoa.js';
import { paginarLista } from '../src/modulos/metricas/rotas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg } from './duble-pg.js';

/** K-620 (pedido 113): lista de cards por trás do O10 (visão do time) e do O12 (vencidos). */
const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.25 });
const MODELO = 'https://conta.exemplo.com/ctrl_board/{quadro}/cards/{card}/details/';

/** Complemento local (K-620): a regex única não traz área nem responsabilidade do atraso; a lista as barra em todo o corpo. */
export const AREA_OU_RESPONSABILIDADE = /area|responsabilidade/i;
/** Chaves de pessoa (regex única, isenção só da rota) ou de área e responsabilidade, em qualquer ponto do corpo. */
export const chavesProibidas = (ch: Iterable<string>, rota: string): string[] =>
  [...ch].filter((k) => chavesDePessoa([k], rota).length > 0 || AREA_OU_RESPONSABILIDADE.test(k));

const chaves = (v: unknown, out = new Set<string>()): Set<string> => {
  if (Array.isArray(v)) v.forEach((x) => chaves(x, out));
  else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.add(k); chaves(x, out); }
  return out;
};

async function montar(urlCard: string | undefined = MODELO) {
  const d = criarDublePg(bancoDoMock(base));
  return buildApp({ modoMock: true, db: d.pool, agora: () => AGORA, nivelLog: 'silent', ...(urlCard === undefined ? {} : { urlCardBusinessMap: urlCard }) });
}
type App = Awaited<ReturnType<typeof montar>>;
const json = async (app: App, url: string) => (await app.inject(url)).json();

const FILTROS = ['', '?periodo=6m', '?periodo=12m', '?dataReferencia=2026-09-15', `?tipo=${TIPO_ID.Incidente}`];

describe('GET /api/v1/metricas/O12/cards', () => {
  it('200 no schema fechado; o total é o totais.vencidos do cartão com os mesmos filtros', async () => {
    const app = await montar();
    let algum = false;
    for (const f of FILTROS) {
      const r = await app.inject(`/api/v1/metricas/O12/cards${f}${f === '' ? '?' : '&'}pageSize=200`);
      expect(r.statusCode).toBe(200);
      const corpo = r.json();
      expect(SCHEMAS_LISTA_CARDS.O12.safeParse(corpo).success).toBe(true);
      const cartao = (await json(app, `/api/v1/metricas/O12${f}`)) as ResultadoO12;
      expect(corpo.itensMeta.total).toBe(cartao.totais.vencidos);
      expect(corpo.itens.length).toBe(Math.min(200, cartao.totais.vencidos));
      if (corpo.itens.length > 0) algum = true;
    }
    expect(algum).toBe(true);
  });

  it('ordena por atraso (desc.) e cardId, com situação coerente e dias de atraso positivos', async () => {
    const app = await montar();
    const { itens } = await json(app, '/api/v1/metricas/O12/cards?pageSize=200');
    for (let i = 1; i < itens.length; i++) {
      const [a, b] = [itens[i - 1], itens[i]];
      expect(a.diasAtrasoUteis > b.diasAtrasoUteis || (a.diasAtrasoUteis === b.diasAtrasoUteis && a.cardId < b.cardId)).toBe(true);
    }
    for (const it of itens) {
      expect(it.diasAtrasoUteis).toBeGreaterThan(0);
      expect(it.mesAcordo).toBe(it.dataAcordada.slice(0, 7));
    }
  });

  it('o link vem do modelo com quadro e card só dígitos; sem o modelo, link null', async () => {
    const com = await json(await montar(), '/api/v1/metricas/O12/cards?pageSize=200');
    for (const it of com.itens) {
      if (it.link !== null) expect(it.link).toMatch(/^https:\/\/conta\.exemplo\.com\/ctrl_board\/\d+\/cards\/\d+\/details\/$/);
    }
    const sem = await json(await montar(undefined), '/api/v1/metricas/O12/cards?pageSize=200');
    expect(sem.itens.length).toBeGreaterThan(0);
    expect(sem.itens.every((i: { link: unknown }) => i.link === null)).toBe(true);
  });

  it('paginação estável: páginas de 2 somam a lista inteira, sem repetir', async () => {
    const app = await montar();
    const inteira = (await json(app, '/api/v1/metricas/O12/cards?pageSize=200')).itens.map((i: { cardId: string }) => i.cardId);
    const total = inteira.length;
    expect(total).toBeGreaterThan(2);
    const juntas: string[] = [];
    for (let p = 1; p <= Math.ceil(total / 2); p++) {
      const r = await json(app, `/api/v1/metricas/O12/cards?page=${p}&pageSize=2`);
      expect(r.itensMeta).toEqual({ page: p, pageSize: 2, total });
      juntas.push(...r.itens.map((i: { cardId: string }) => i.cardId));
    }
    expect(juntas).toEqual(inteira);
    expect((await json(app, `/api/v1/metricas/O12/cards?page=${total + 1}&pageSize=2`)).itens).toEqual([]);
  });

  it('nenhuma chave de pessoa, de responsabilidade do atraso ou de área no corpo', async () => {
    const app = await montar();
    const corpo = await json(app, '/api/v1/metricas/O12/cards?pageSize=200');
    expect(chavesProibidas(chaves(corpo), '/api/v1/metricas/O12/cards')).toEqual([]);
    expect([...chaves(corpo.itens[0])].sort()).toEqual(['cardId', 'dataAcordada', 'diasAtrasoUteis', 'link', 'mesAcordo', 'situacao', 'tipo', 'titulo']);
  });

  it('parâmetro desconhecido ou fora do limite = 400; data futura = 400; período fora do histórico = 422', async () => {
    const app = await montar();
    for (const q of ['?pessoa=x', '?responsavel=x', '?pageSize=201', '?page=0', '?dataReferencia=2030-01-01']) {
      const r = await app.inject(`/api/v1/metricas/O12/cards${q}`);
      expect(r.statusCode, q).toBe(400);
      expect(r.json().error.code).toBe('VALIDATION_ERROR');
    }
    expect((await app.inject('/api/v1/metricas/O12/cards?periodo=custom&de=2000-01-01&ate=2000-02-01')).statusCode).toBe(422);
  });

  it('cabeçalhos, ETag por página e 304', async () => {
    const app = await montar();
    const r = await app.inject('/api/v1/metricas/O12/cards?pageSize=2');
    expect(r.headers['cache-control']).toBe('private, max-age=60');
    expect(r.headers['x-data-referencia']).toBeDefined();
    const etag = r.headers.etag as string;
    expect((await app.inject({ method: 'GET', url: '/api/v1/metricas/O12/cards?pageSize=2', headers: { 'if-none-match': etag } })).statusCode).toBe(304);
    expect((await app.inject('/api/v1/metricas/O12/cards?pageSize=3')).headers.etag).not.toBe(etag);
  });
});

describe('GET /api/v1/metricas/O10/cards', () => {
  it('200 no schema fechado; o total é o time.n e a soma por faixa é a contagem do histograma', async () => {
    const app = await montar();
    let algum = false;
    let comparou = 0;
    for (const f of FILTROS) {
      const corpo = await json(app, `/api/v1/metricas/O10/cards${f}${f === '' ? '?' : '&'}pageSize=200`);
      expect(SCHEMAS_LISTA_CARDS.O10.safeParse(corpo).success).toBe(true);
      const cartao = (await json(app, `/api/v1/metricas/O10${f}`)) as ResultadoO10;
      expect(corpo.itensMeta.total).toBe(cartao.time.n);
      if (corpo.itensMeta.total > 200) continue;
      algum ||= corpo.itens.length > 0;
      if (cartao.time.histograma.status !== 'ok') continue;
      comparou++;
      for (const faixa of cartao.time.histograma.valor.faixas) {
        expect(corpo.itens.filter((i: { faixa: string }) => i.faixa === faixa.rotulo).length, faixa.rotulo).toBe(faixa.contagem);
      }
    }
    expect(algum).toBe(true);
    expect(comparou).toBeGreaterThan(0);
  });

  it('ordena por idade em dias corridos (desc.) e cardId; as duas idades são não negativas', async () => {
    const app = await montar();
    const { itens } = await json(app, '/api/v1/metricas/O10/cards?pageSize=200');
    for (let i = 1; i < itens.length; i++) {
      const [a, b] = [itens[i - 1], itens[i]];
      expect(a.idadeDiasCorridos > b.idadeDiasCorridos || (a.idadeDiasCorridos === b.idadeDiasCorridos && a.cardId < b.cardId)).toBe(true);
    }
    for (const it of itens) {
      expect(it.idadeDiasCorridos).toBeGreaterThanOrEqual(0);
      expect(it.idadeDiasUteis).toBeGreaterThanOrEqual(0);
    }
  });

  it('sem nenhuma chave de pessoa ou de área solicitante (a visão do cliente não entra)', async () => {
    const app = await montar();
    const corpo = await json(app, '/api/v1/metricas/O10/cards?pageSize=200');
    expect(chavesProibidas(chaves(corpo), '/api/v1/metricas/O10/cards')).toEqual([]);
    expect([...chaves(corpo.itens[0])].sort()).toEqual(['cardId', 'faixa', 'idadeDiasCorridos', 'idadeDiasUteis', 'link', 'tipo', 'titulo']);
  });

  it('a equipe filtra a lista como filtra o cartão; parâmetro desconhecido = 400', async () => {
    const app = await montar();
    const equipe = ((await json(app, '/api/v1/referencia/equipes')) as { data?: { id: string }[] }).data?.[0]?.id;
    if (equipe !== undefined) {
      const corpo = await json(app, `/api/v1/metricas/O10/cards?equipe=${equipe}&pageSize=200`);
      const cartao = (await json(app, `/api/v1/metricas/O10?equipe=${equipe}`)) as ResultadoO10;
      expect(corpo.itensMeta.total).toBe(cartao.time.n);
    }
    expect((await app.inject('/api/v1/metricas/O10/cards?visao=cliente')).statusCode).toBe(400);
  });

  it('A3: 200 itens com título longo cabem em menos de 50 KB comprimidos', async () => {
    const app = await montar();
    const { itens } = await json(app, '/api/v1/metricas/O10/cards?pageSize=200');
    const cheios = Array.from({ length: 200 }, (_, i) => ({ ...(itens[i % Math.max(1, itens.length)] ?? {}), titulo: 'T'.repeat(120), cardId: String(100000 + i), link: MODELO.replace('{quadro}', '1234').replace('{card}', String(100000 + i)) }));
    expect(gzipSync(JSON.stringify(paginarLista('O10', cheios, '2026-10-09', 1, 200))).length).toBeLessThan(50 * 1024);
  });
});

describe('K-829 A1: a checagem local barra área e responsabilidade em qualquer item, não só no primeiro', () => {
  it('area ou responsabilidade fora de itens[0] reprova; pessoa por nome também; corpo limpo passa', () => {
    const limpo = { itens: [{ cardId: '1' }, { cardId: '2' }] };
    expect(chavesProibidas(chaves(limpo), '/api/v1/metricas/O12/cards')).toEqual([]);
    for (const k of ['area', 'areaDoCard', 'responsabilidade', 'responsabilidadeAtraso']) {
      const corpo = { itens: [{ cardId: '1' }, { cardId: '2', [k]: 'x' }] };
      expect(chavesProibidas(chaves(corpo), '/api/v1/metricas/O12/cards'), k).toEqual([k]);
      expect(chavesDePessoa(chaves(corpo), '/api/v1/metricas/O12/cards'), `${k} escapa só da regex única`).toEqual([]);
    }
    expect(chavesProibidas(chaves({ itens: [{ nome: 'x' }] }), '/api/v1/metricas/O12/cards')).toEqual(['nome']);
  });
  it('a regex do complemento não pega o que a lista permite', () => {
    expect(TERMOS_DE_PESSOA.test('area')).toBe(false);
  });
});

describe('lista de cards sem dado real', () => {
  it('fora do modo mock, métrica fora do mapa real responde o corpo "sem dado real", sem lista', async () => {
    const d = criarDublePg(bancoDoMock(base));
    const app = await buildApp({ db: d.pool, agora: () => AGORA, nivelLog: 'silent' });
    for (const id of ['O10', 'O12']) {
      const r = await app.inject(`/api/v1/metricas/${id}/cards`);
      expect(r.statusCode).toBe(200);
      const corpo = r.json();
      if (r.headers['x-estado-dado'] === 'sem-dado-real') expect(corpo.itens).toBeUndefined();
      else expect(corpo.metrica).toBe(id);
    }
  });
});
