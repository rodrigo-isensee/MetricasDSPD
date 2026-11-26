import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { origemDaMetrica, resultadoT12, type MetricaId } from '@metricas-dspd/contratos';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Chamada } from './duble-pg.js';

// QA do E18.165 (pedido 113, decisão 44b): o T12 pela rota do painel, com a base real em dublê; o T5 segue sem dado real (45a).
const AGORA = new Date('2026-10-10T15:00:00Z');
const seed = gerarBaseMock({ escala: 0.25 });
const REAL = montarEsquemas('r_');

const card = (id: string, area: string | null, dia: number) => ({
  card_id: id, tipo: 'Melhoria', classe_servico: null, sistema: null, area_solicitante: area, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date(`2026-08-${String((dia % 27) + 1).padStart(2, '0')}T12:00:00Z`), comprometido_em: new Date('2026-09-02T12:00:00Z'), iniciado_em: new Date('2026-09-03T12:00:00Z'), saiu_backlog_em: new Date('2026-09-02T12:00:00Z'),
  concluido_em: null, arquivado_em: null, motivo_descarte: null, tamanho_declarado: null, titulo: 'Card de teste', granularidade: 'story',
  equipe: 'Time A', quadro_id: '35', coluna_atual_id: '3', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
});
const COLUNAS = [
  ['1', 'Backlog', 'fila', 'backlog', 1, 0], ['2', 'Pronto', 'fila', 'compromisso', 2, 0],
  ['3', 'Em desenvolvimento', 'execucao', 'trabalho', 3, 3], ['4', 'Entregue', 'execucao', 'entrega', 4, 0],
].map(([coluna_id, nome, tipo_coluna, papel, ordem, limite_wip]) => ({ quadro_id: '35', coluna_id, nome, tipo_coluna, papel, ordem, limite_wip, equipe: 'Time A' }));

const SCHEMA_060 = resultadoT12.omit({ notas: true }).strict();
// `ligada`: troca o módulo da guarda para true (como o guarda-t12.test.ts); sem ela, a guarda fica no valor da branch (false).
async function rota(cards: ReturnType<typeof card>[], id: MetricaId, ligada = false) {
  const doSeed = bancoDoMock(seed);
  const d = criarDublePg((c: Chamada) => {
    const x = c.texto;
    if (!x.includes('r_dspd')) return doSeed(c);
    if (x.includes('FROM r_dspd_bm.dim_card') && x.includes('toque_situacao IN')) return [];
    if (x.includes('FROM r_dspd_bm.dim_card')) return cards;
    if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
    if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A', rotulo: 'Time A', quadro_id: null }];
    if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date('2026-10-09T12:00:00Z') }];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio v')) return [];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
    return [];
  });
  if (ligada) {
    vi.resetModules();
    vi.doMock('../src/modulos/metricas/guarda-t12.js', async (orig) => ({ ...(await orig<Record<string, unknown>>()), NOTA_T12_NA_RESPOSTA: true }));
  }
  const { buildApp: construir } = ligada ? await import('../src/app.js') : { buildApp };
  const app = await construir({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
  return app.inject(`/api/v1/metricas/${id}`);
}
type T12 = { areas: { area: string; taxa: { status: string; n: number } }[]; total: { status: string; n: number }; notas?: string[] };

describe('qa.t12.rota (E18.165, decisão 44b; guarda E18.188 desligada)', () => {
  afterEach(() => { vi.doUnmock('../src/modulos/metricas/guarda-t12.js'); vi.resetModules(); });

  it('qa.t12.sem-area: 25 demandas sem área viram uma linha "Área não informada", estatística publicada, sem a chave notas (guarda) e válida no schema 0.6.0', async () => {
    const r = await rota(Array.from({ length: 25 }, (_, i) => card(`D${i}`, null, i)), 'T12');
    expect(r.statusCode).toBe(200);
    const j = r.json() as T12;
    expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
    expect(SCHEMA_060.safeParse(j).success).toBe(true);
    expect(j.areas.map((a) => [a.area, a.taxa.n, a.taxa.status])).toEqual([['Área não informada', 25, 'ok']]);
    expect('notas' in j).toBe(false);
  }, 60_000);

  it('qa.t12.com-area: 25 demandas com área preenchida não têm a linha nem a nota', async () => {
    const r = await rota(Array.from({ length: 25 }, (_, i) => card(`D${i}`, 'Financeiro', i)), 'T12');
    const j = r.json() as T12;
    expect(j.areas.map((a) => a.area)).toEqual(['Financeiro']);
    expect(j.notas).toBeUndefined();
    expect(JSON.stringify(j)).not.toContain('Área não informada');
  }, 60_000);

  it('qa.t12.misto: parte sem área mantém a linha por último e o total somado, sem a chave notas (guarda)', async () => {
    const cards = [...Array.from({ length: 20 }, (_, i) => card(`F${i}`, 'Financeiro', i)), ...Array.from({ length: 5 }, (_, i) => card(`S${i}`, '  ', i))];
    const j = (await rota(cards, 'T12')).json() as T12;
    expect(j.areas.map((a) => [a.area, a.taxa.n])).toEqual([['Financeiro', 20], ['Área não informada', 5]]);
    expect(j.areas[1]!.taxa.status).not.toBe('ok');
    expect(j.total.n).toBe(25);
    expect('notas' in j).toBe(false);
    expect(SCHEMA_060.safeParse(j).success).toBe(true);
  }, 60_000);

  it('qa.t12.menos-de-20: 19 demandas não publicam estatística (nem total nem linha), sem a chave notas (guarda)', async () => {
    const j = (await rota(Array.from({ length: 19 }, (_, i) => card(`D${i}`, null, i)), 'T12')).json() as T12;
    expect(j.total.status).toBe('insuficiente');
    expect(j.areas[0]!.taxa.status).toBe('insuficiente');
    expect(j.areas[0]!.taxa.n).toBe(19);
    expect('notas' in j).toBe(false);
    expect(SCHEMA_060.safeParse(j).success).toBe(true);
  }, 60_000);

  it('qa.t12.t5-sem-dado: o T5 segue Sem dado real (45a), sem calcular', async () => {
    expect(origemDaMetrica('T5')).toBe('sem-dado');
    const r = await rota([], 'T5');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBe('sem-dado-real');
    expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'T5' });
  }, 60_000);
});

describe('qa.t12.rota com a guarda trocada para true (E18.204): os ids novos', () => {
  afterEach(() => { vi.doUnmock('../src/modulos/metricas/guarda-t12.js'); vi.resetModules(); });
  const SEM_AREA = (n: number) => Array.from({ length: n }, (_, i) => card(`D${i}`, null, i));

  it('qa.t12.sem-area-ligada: 25 sem área emitem t12-area-nao-informada-todas e valem no schema 0.7.0', async () => {
    const j = (await rota(SEM_AREA(25), 'T12', true)).json() as T12;
    expect(j.notas).toEqual(['t12-area-nao-informada-todas']);
    expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
    expect(SCHEMA_060.safeParse(j).success).toBe(false);
  }, 60_000);

  it('qa.t12.misto-ligada: 20 com área e 5 sem emitem t12-area-nao-informada-parte', async () => {
    const cards = [...Array.from({ length: 20 }, (_, i) => card(`F${i}`, 'Financeiro', i)), ...Array.from({ length: 5 }, (_, i) => card(`S${i}`, '  ', i))];
    const j = (await rota(cards, 'T12', true)).json() as T12;
    expect(j.notas).toEqual(['t12-area-nao-informada-parte']);
    expect(j.total.n).toBe(25);
    expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
  }, 60_000);

  it('qa.t12.menos-de-20-ligada: 19 sem área emitem t12-area-nao-informada-todas, sem estatística', async () => {
    const j = (await rota(SEM_AREA(19), 'T12', true)).json() as T12;
    expect(j.notas).toEqual(['t12-area-nao-informada-todas']);
    expect(j.total.status).toBe('insuficiente');
    expect(j.areas[0]!.taxa.status).toBe('insuficiente');
    expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
  }, 60_000);
});
