import { gerarBaseMock } from '@metricas-dspd/mock';
import type { ResultadoO10, ResultadoO12 } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg } from './duble-pg.js';

/**
 * QA do K-620 (pedido 113). Obrigações: o total da lista = o do cartão com cada filtro (equipe, setor, sistema, combinados), 304 e 400/422 também no O10,
 * e a medição de tempo da rota (A1, ADR 0003). O teste "a equipe filtra" do autor (metricas.cards.test.ts) usa uma rota que não existe (404):
 * o ramo da equipe nunca roda lá; aqui as opções vêm de /api/v1/filtros/businessmap.
 */
const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.25 });
async function montar() {
  return buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(base)).pool, agora: () => AGORA, nivelLog: 'silent' });
}
type App = Awaited<ReturnType<typeof montar>>;
const get = async (app: App, url: string) => (await app.inject(url)).json();
type Op = { id: string }[];

async function opcoes(app: App) {
  const r = await app.inject('/api/v1/filtros/businessmap');
  expect(r.statusCode).toBe(200);
  const o = r.json() as { equipes: Op; setores?: Op; sistemas: Op };
  expect(o.equipes.length).toBeGreaterThan(1);
  return o;
}

describe('K-620 QA: total da lista = total do cartão, por filtro de recorte', () => {
  it('equipe, setor e sistema (um a um e combinados): O12 vencidos e O10 time.n', async () => {
    const app = await montar();
    const o = await opcoes(app);
    const qs = [
      ...o.equipes.slice(0, 3).map((e) => 'equipe=' + e.id),
      ...(o.setores ?? []).slice(0, 2).map((s) => 'setor=' + s.id),
      ...o.sistemas.slice(0, 2).map((s) => 'sistema=' + s.id),
      'equipe=' + o.equipes[0]!.id + ',' + o.equipes[1]!.id + '&periodo=6m',
      'equipe=' + o.equipes[0]!.id + '&sistema=' + o.sistemas[0]!.id + '&periodo=12m',
    ];
    let naoVazio = 0;
    for (const q of qs) {
      const l12 = await get(app, '/api/v1/metricas/O12/cards?' + q + '&pageSize=200');
      const c12 = (await get(app, '/api/v1/metricas/O12?' + q)) as ResultadoO12;
      expect(l12.itensMeta.total, 'O12 ' + q).toBe(c12.totais.vencidos);
      const l10 = await get(app, '/api/v1/metricas/O10/cards?' + q + '&pageSize=200');
      const c10 = (await get(app, '/api/v1/metricas/O10?' + q)) as ResultadoO10;
      expect(l10.itensMeta.total, 'O10 ' + q).toBe(c10.time.n);
      if (l10.itensMeta.total > 0 || l12.itensMeta.total > 0) naoVazio++;
    }
    expect(naoVazio).toBeGreaterThan(3);
  });

  it('o recorte por equipe de fato muda a lista (não é ignorado)', async () => {
    const app = await montar();
    const o = await opcoes(app);
    const geral = (await get(app, '/api/v1/metricas/O10/cards?pageSize=200')).itensMeta.total as number;
    expect(geral).toBeGreaterThan(0);
    const partes: number[] = [];
    for (const e of o.equipes) partes.push((await get(app, '/api/v1/metricas/O10/cards?equipe=' + e.id + '&pageSize=200')).itensMeta.total);
    expect(partes.some((n) => n < geral)).toBe(true);
  });
});

describe('K-620 QA: erros e cache também no O10', () => {
  it('422 em período fora do histórico; 400 em tipo de formato inválido (o slug sem card não dá 400, 31a), página 0, pageSize 201, de sem custom, parâmetro de pessoa', async () => {
    const app = await montar();
    expect((await app.inject('/api/v1/metricas/O10/cards?periodo=custom&de=2000-01-01&ate=2000-02-01')).statusCode).toBe(422);
    for (const q of ['?tipo=XXX', '?page=0', '?pageSize=201', '?de=2026-01-01', '?page=abc', '?pessoa=a', '?agente=a', '?dataReferencia=2030-01-01']) {
      expect((await app.inject('/api/v1/metricas/O10/cards' + q)).statusCode, q).toBe(400);
    }
  });

  it('ETag e 304 no O10; página, filtro e métrica diferentes dão ETag diferente', async () => {
    const app = await montar();
    const r = await app.inject('/api/v1/metricas/O10/cards?pageSize=5');
    const etag = r.headers.etag as string;
    expect(r.headers['cache-control']).toBe('private, max-age=60');
    const r304 = await app.inject({ method: 'GET', url: '/api/v1/metricas/O10/cards?pageSize=5', headers: { 'if-none-match': etag } });
    expect(r304.statusCode).toBe(304);
    expect(r304.body).toBe('');
    expect((await app.inject('/api/v1/metricas/O10/cards?pageSize=5&page=2')).headers.etag).not.toBe(etag);
    expect((await app.inject('/api/v1/metricas/O10/cards?pageSize=5&periodo=6m')).headers.etag).not.toBe(etag);
    expect((await app.inject('/api/v1/metricas/O12/cards?pageSize=5')).headers.etag).not.toBe(etag);
  });

  it('paginação do O10: páginas de 7 reconstroem a lista, sem repetir', async () => {
    const app = await montar();
    const inteira = (await get(app, '/api/v1/metricas/O10/cards?pageSize=200')).itens.map((i: { cardId: string }) => i.cardId) as string[];
    expect(inteira.length).toBeGreaterThan(14);
    const juntas: string[] = [];
    for (let p = 1; p <= 5; p++) juntas.push(...(await get(app, '/api/v1/metricas/O10/cards?page=' + p + '&pageSize=7')).itens.map((i: { cardId: string }) => i.cardId));
    expect(juntas).toEqual(inteira.slice(0, 35));
  });
});

describe('K-620 QA: link montado com o quadro e o card certos; padrão de página; idade útil na data de referência', () => {
  it('o link tem o card do item no lugar do card e um quadro diferente dele no lugar do quadro; sem a variável, null', async () => {
    // O mock tem ids como "S-0001" e "quadro-senior" (sem dígitos): nenhum link nasce dele. Aqui os ids viram numéricos, como no BusinessMap real.
    let json = JSON.stringify(base.bm);
    const quadros = [...new Set(base.bm.cards.map((c) => c.quadro_id))];
    base.bm.cards.forEach((c, i) => { json = json.replaceAll('"' + c.card_id + '"', '"' + String(500000 + i) + '"'); });
    quadros.forEach((q, i) => { json = json.replaceAll('"' + q + '"', '"' + String(70 + i) + '"'); });
    const numerica = { ...base, bm: JSON.parse(json) as typeof base.bm };
    const MODELO = 'https://conta.exemplo.com/ctrl_board/{quadro}/cards/{card}/details/';
    const app = await buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(numerica)).pool, agora: () => AGORA, nivelLog: 'silent', urlCardBusinessMap: MODELO });
    for (const id of ['O10', 'O12']) {
      const { itens } = await get(app, '/api/v1/metricas/' + id + '/cards?pageSize=200');
      expect(itens.length).toBeGreaterThan(0);
      for (const it of itens as { cardId: string; link: string | null }[]) {
        const m = /^https:\/\/conta\.exemplo\.com\/ctrl_board\/(\d+)\/cards\/(\d+)\/details\/$/.exec(it.link ?? '');
        expect(m, it.cardId).not.toBeNull();
        expect(m![2]).toBe(it.cardId);
        expect(Number(m![1])).toBeGreaterThanOrEqual(70);
        expect(Number(m![1])).toBeLessThan(100);
      }
    }
  });

  it('sem page e pageSize: página 1 de 50', async () => {
    const app = await montar();
    for (const id of ['O10', 'O12']) {
      const r = await get(app, '/api/v1/metricas/' + id + '/cards');
      expect(r.itensMeta.page).toBe(1);
      expect(r.itensMeta.pageSize).toBe(50);
      expect(r.itens.length).toBe(Math.min(50, r.itensMeta.total));
    }
  });

  it('O10 em data de referência passada: a idade útil cabe em 5/7 da idade corrida mais 2 (conta até a referência, não até hoje)', async () => {
    const app = await montar();
    const { itens } = await get(app, '/api/v1/metricas/O10/cards?periodo=custom&de=2026-06-01&ate=2026-09-01&pageSize=200');
    expect(itens.length).toBeGreaterThan(0);
    for (const it of itens as { idadeDiasUteis: number; idadeDiasCorridos: number }[]) expect(it.idadeDiasUteis).toBeLessThanOrEqual((it.idadeDiasCorridos * 5) / 7 + 2);
  });
});

describe('K-620 QA: tempo (ADR 0003, A1 p95 < 300 ms)', () => {
  it('rota medida com 25 datas de referência diferentes por lista (sem cache de lista); o valor sai no log', async () => {
    const app = await montar();
    const dias: string[] = [];
    for (let d = 1; d <= 25; d++) dias.push('2026-09-' + String(d).padStart(2, '0'));
    for (const id of ['O10', 'O12']) {
      await app.inject('/api/v1/metricas/' + id + '/cards');
      const t: number[] = [];
      for (const dia of dias) {
        const a = performance.now();
        const r = await app.inject('/api/v1/metricas/' + id + '/cards?dataReferencia=' + dia);
        t.push(performance.now() - a);
        expect(r.statusCode).toBe(200);
      }
      t.sort((x, y) => x - y);
      console.log('TEMPO ' + id + '/cards A1 n=' + t.length + ' p95=' + t[23]!.toFixed(1) + 'ms max=' + t[24]!.toFixed(1) + 'ms mediana=' + t[12]!.toFixed(1) + 'ms');
      expect(t[23]!).toBeLessThan(300);
    }
  });

  it('C3: CPU time da lista (a frio, app novo, e 20 repetições) medido pela rota, valor no log', async () => {
    for (const id of ['O10', 'O12']) {
      const app = await montar();
      await app.inject('/api/v1/metricas/O1');
      const cpu = async (u: string) => { const a = process.cpuUsage(); await app.inject(u); const d = process.cpuUsage(a); return (d.user + d.system) / 1000; };
      const frio = await cpu('/api/v1/metricas/' + id + '/cards?pageSize=200');
      const q: number[] = [];
      for (let i = 0; i < 20; i++) q.push(await cpu('/api/v1/metricas/' + id + '/cards?pageSize=200&dataReferencia=2026-09-' + String(i + 1).padStart(2, '0')));
      q.sort((x, y) => x - y);
      console.log('TEMPO ' + id + '/cards C3 cpu frio=' + frio.toFixed(1) + 'ms p95(20)=' + q[18]!.toFixed(1) + 'ms');
      expect(q[18]!).toBeLessThan(150);
    }
  });
});
