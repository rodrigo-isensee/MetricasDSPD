import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it, vi } from 'vitest';

// K-620 (pedido 113): o portão "sem dado real" da lista de cards vale quando O10 ou O12 saem do mapa de origem real. Hoje os dois estão nele,
// então a origem é trocada aqui (só nesta suíte) para provar que a lista nunca lê a base nem devolve itens nesse estado.
vi.mock('@metricas-dspd/contratos', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@metricas-dspd/contratos')>()),
  origemDaMetrica: () => 'sem-dado',
}));

const { buildApp } = await import('../src/app.js');
const { bancoDoMock } = await import('./base-duble.js');
const { criarDublePg } = await import('./duble-pg.js');

const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.25 });

describe('lista de cards fora do mapa de origem real', () => {
  for (const id of ['O10', 'O12']) {
    it(`${id}: 200 com o corpo "sem dado real", cabeçalho do estado e nenhuma lista`, async () => {
      const app = await buildApp({ db: criarDublePg(bancoDoMock(base)).pool, agora: () => AGORA, nivelLog: 'silent' });
      const r = await app.inject(`/api/v1/metricas/${id}/cards`);
      expect(r.statusCode).toBe(200);
      expect(r.headers['x-estado-dado']).toBe('sem-dado-real');
      expect(r.headers['x-versao-criterio']).toBe('0');
      expect(r.headers['x-data-referencia']).toBe('2026-10-10');
      expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: id });
      expect(r.json().itens).toBeUndefined();
    });
  }

  it('com dataReferencia pedida, o cabeçalho devolve a data pedida; o mesmo ETag volta 304', async () => {
    const app = await buildApp({ db: criarDublePg(bancoDoMock(base)).pool, agora: () => AGORA, nivelLog: 'silent' });
    const url = '/api/v1/metricas/O10/cards?dataReferencia=2026-09-15';
    const r = await app.inject(url);
    expect(r.headers['x-data-referencia']).toBe('2026-09-15');
    const r2 = await app.inject({ url, headers: { 'if-none-match': String(r.headers.etag) } });
    expect(r2.statusCode).toBe(304);
  });
});
