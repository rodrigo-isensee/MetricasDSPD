import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { resultadoT12, type MetricaId } from '@metricas-dspd/contratos';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { NOTA_T12_NA_RESPOSTA, comGuardaDaNotaT12 } from '../src/modulos/metricas/guarda-t12.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Chamada } from './duble-pg.js';

// Pedido 113, E18.188 (docs/architecture/113-t12-contrato.md, decisão 1): enquanto o front não fixa os contratos 0.7.0, o servidor não emite `notas` no T12.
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

const banco = (cards: ReturnType<typeof card>[]) => {
  const doSeed = bancoDoMock(seed);
  return (c: Chamada) => {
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
  };
};
const todas = Array.from({ length: 25 }, (_, i) => card(`D${i}`, null, i));
const parte = [...Array.from({ length: 20 }, (_, i) => card(`F${i}`, 'Financeiro', i)), ...Array.from({ length: 5 }, (_, i) => card(`S${i}`, '  ', i))];
const real = async (cards: ReturnType<typeof card>[]) => (await buildApp({ db: criarDublePg(banco(cards)).pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' })).inject('/api/v1/metricas/T12');
const mock = async () => (await buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(seed)).pool, agora: () => AGORA, nivelLog: 'silent' })).inject('/api/v1/metricas/T12');

describe('E18.188: guarda da nota do T12', () => {
  afterEach(() => { vi.doUnmock('../src/modulos/metricas/guarda-t12.js'); vi.resetModules(); });

  it('guarda-desligada: a constante é false nesta branch (mutante true morre)', () => {
    expect(NOTA_T12_NA_RESPOSTA).toBe(false);
  });

  it('chave-real: com a guarda ligada, base com toda demanda sem área e base com parte sem área respondem sem a chave `notas` e valem no schema 0.6.0 (fechado, sem notas)', async () => {
    const schema060 = resultadoT12.omit({ notas: true }).strict();
    for (const cards of [todas, parte]) {
      const r = await real(cards);
      expect(r.statusCode).toBe(200);
      const j = r.json() as { areas: { area: string }[] };
      expect('notas' in j).toBe(false);
      expect(j.areas.map((a) => a.area)).toContain('Área não informada');
      expect(schema060.safeParse(j).success).toBe(true);
      expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
    }
  }, 60_000);

  it('chave-mock: no modo mock a resposta também não tem `notas` e valida no schema 0.6.0', async () => {
    const r = await mock();
    expect(r.statusCode).toBe(200);
    const j = r.json();
    expect('notas' in (j as object)).toBe(false);
    expect(resultadoT12.omit({ notas: true }).strict().safeParse(j).success).toBe(true);
  }, 60_000);

  it('função: tira a chave de verdade (nem undefined) só no T12 e só com a constante false; com true devolve o resultado como veio', () => {
    const r = { total: 1, notas: ['t12-area-nao-informada-todas'] };
    const fora = comGuardaDaNotaT12('T12', r, false) as object;
    expect(Object.keys(fora)).toEqual(['total']);
    expect(comGuardaDaNotaT12('T12', r, true)).toBe(r);
    expect(comGuardaDaNotaT12('O3' as MetricaId, r, false)).toBe(r);
    expect(r.notas).toEqual(['t12-area-nao-informada-todas']);
  });

  it('defesa: resultado null ou que não é objeto passa intacto, sem erro', () => {
    for (const v of [null, undefined, 5, 'texto', true]) expect(comGuardaDaNotaT12('T12', v, false)).toBe(v);
  });

  it('reversão: com a constante true (troca do módulo, sem env nova) a chave `notas` volta, nos dois casos da base real', async () => {
    vi.resetModules();
    vi.doMock('../src/modulos/metricas/guarda-t12.js', async (orig) => ({ ...(await orig<Record<string, unknown>>()), NOTA_T12_NA_RESPOSTA: true }));
    const { buildApp: buildLigado } = await import('../src/app.js');
    const chama = async (cards: ReturnType<typeof card>[]) => (await buildLigado({ db: criarDublePg(banco(cards)).pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' })).inject('/api/v1/metricas/T12');
    expect((await chama(todas)).json<{ notas?: string[] }>().notas).toEqual(['t12-area-nao-informada-todas']);
    expect((await chama(parte)).json<{ notas?: string[] }>().notas).toEqual(['t12-area-nao-informada-parte']);
  }, 60_000);
});
