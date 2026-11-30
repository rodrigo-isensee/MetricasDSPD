import { origemDaMetrica } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { extensaoPassagens } from '../src/modulos/metricas/mapa.js';
import { lerPassagens, type LinhaCard, type LinhaColunaReal, type LinhaTransicao } from '../src/modulos/metricas/repositorio.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada, type Respondedor } from './duble-pg.js';

// K-549 F1d (plano 112 §8; ADR 0020 rev. 9): a API lê `dim_card.passagens` (não nulas) e entrega ao O26 da base real como `ext.passagens`.
// A origem vem de `origemDaMetrica('O26', corte)`: com o corte na virada (2027-02-10) é dado real; um dia antes, `sem-dado-real` com o motivo.
const REAL = montarEsquemas('r_');
const VIRADA = new Date('2027-02-10T12:00:00-03:00');
const ANTES = new Date('2027-02-09T12:00:00-03:00');
const t = (iso: string): number => Date.parse(iso);

const story = (id: string): LinhaCard => ({
  card_id: id, tipo: 'História', classe_servico: null, sistema: null, area_solicitante: null, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date('2026-12-01T12:00:00Z'), comprometido_em: new Date('2026-12-02T12:00:00Z'), iniciado_em: new Date('2026-12-03T12:00:00Z'), saiu_backlog_em: new Date('2026-12-02T12:00:00Z'),
  concluido_em: new Date('2027-01-20T12:00:00Z'), arquivado_em: null, motivo_descarte: null, tamanho_declarado: null, titulo: 'Demanda de teste', granularidade: 'story',
  equipe: 'Time A', quadro_id: '35', coluna_atual_id: '4', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, etapa_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
});
const col = (id: string, nome: string, tipo: string, papel: string, ordem: number): LinhaColunaReal =>
  ({ quadro_id: '35', coluna_id: id, nome, tipo_coluna: tipo, papel, ordem, limite_wip: 0, equipe: 'Time A' });
const COLUNAS = [col('1', 'Backlog', 'fila', 'backlog', 1), col('2', 'Comprometido', 'fila', 'compromisso', 2), col('3', 'Fazendo', 'execucao', 'trabalho', 3), col('4', 'Entregue', 'execucao', 'entrega', 4)];
const VERSOES_COLUNA = COLUNAS.map((c) => ({ quadro_id: '35', coluna_id: c.coluna_id, tipo_coluna: c.tipo_coluna, vigente_de: '2020-01-01', vigente_ate: null, motivo: 'carga_inicial' }));
const tr = (id: string, de: string | null, para: string, iso: string): LinhaTransicao =>
  ({ card_id: id, quadro_id: '35', coluna_origem_id: de, coluna_destino_id: para, tipo_coluna: null, direcao: 'avanco', ocorrido_em: t(iso) });
const transicoes = (ids: string[]): LinhaTransicao[] =>
  ids.flatMap((id) => [tr(id, null, '1', '2026-12-01T12:00:00Z'), tr(id, '1', '2', '2026-12-02T11:00:00Z'), tr(id, '2', '3', '2026-12-03T12:00:00Z'), tr(id, '3', '4', '2027-01-20T13:00:00Z')]);

function banco(cards: LinhaCard[], passagens: { card_id: string; passagens: number }[], coleta: Date = VIRADA): Respondedor {
  return (c: Chamada) => {
    const x = c.texto;
    if (x.includes('passagens IS NOT NULL')) return passagens;
    if (x.includes('FROM r_dspd_bm.dim_card')) return cards;
    if (x.includes('vw_transicao_canonica')) return transicoes(cards.map((k) => k.card_id));
    if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
    if (x.includes('FROM r_dspd_bm.ref_coluna')) return VERSOES_COLUNA;
    if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A', rotulo: 'Time A', quadro_id: null }];
    if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: coleta }];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio v')) return [];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
    return [];
  };
}

type PorTipo = { entregas: number; semDado: number };
type CorpoO26 = { porTipo: (PorTipo & { faixas: { faixa: string; itens: number }[] })[]; estado?: string; motivo?: string };

describe('lerPassagens e extensaoPassagens (K-549 F1d)', () => {
  it('lê só card_id e o inteiro de dim_card, só os não nulos, sem coluna de pessoa e sem escrever', async () => {
    const d = criarDublePg(() => [{ card_id: 'a', passagens: 2 }]);
    expect(await lerPassagens(d.pool, REAL)).toEqual([{ card_id: 'a', passagens: 2 }]);
    expect(d.chamadas).toHaveLength(1);
    const sql = d.chamadas[0]!.texto;
    expect(sql).toMatch(/^SELECT card_id, passagens::int AS passagens FROM r_dspd_bm\.dim_card/);
    expect(sql).toContain('passagens IS NOT NULL');
    expect(sql).not.toMatch(/responsaveis|titulo|SELECT \*|INSERT|UPDATE|DELETE|dspd_ac|dim_card_versao/);
    expect(d.chamadas[0]!.valores).toEqual([]);
  });

  it('monta o mapa card -> inteiro; sem linhas, mapa vazio', () => {
    expect(extensaoPassagens([{ card_id: 'a', passagens: 0 }, { card_id: 'b', passagens: 3 }]).passagens).toEqual({ a: 0, b: 3 });
    expect(extensaoPassagens([]).passagens).toEqual({});
  });
});

describe('O26 na base real, pela origem com corte (K-549 F1d)', () => {
  const cards = [story('D1'), story('D2')];
  const subir = async (agora: Date, passagens: { card_id: string; passagens: number }[], coleta: Date = VIRADA) => {
    const dub = criarDublePg(banco(cards, passagens, coleta));
    const app = await buildApp({ db: dub.pool, S: REAL, agora: () => agora, nivelLog: 'silent' });
    return { dub, app };
  };

  it('o contrato da origem: corte na virada é real, um dia antes é sem-dado', () => {
    expect(origemDaMetrica('O26', VIRADA)).toBe('real');
    expect(origemDaMetrica('O26', ANTES)).toBe('sem-dado');
  });

  it('com relógio e última coleta em 2027-02-10 (corte na virada) a resposta passa pelo schema: D1 na faixa 2 e D2 (nulo) em semDado, nunca "0 passagens"', async () => {
    const { dub, app } = await subir(VIRADA, [{ card_id: 'D1', passagens: 2 }]);
    const r = await app.inject('/api/v1/metricas/O26?periodo=12m');
    expect(r.statusCode).toBe(200);
    expect(r.json()).not.toHaveProperty('estado');
    expect(SCHEMAS_RESULTADO.O26.safeParse(r.json()).success).toBe(true);
    const story = (r.json() as CorpoO26).porTipo.reduce((a, b) => ({ entregas: a.entregas + b.entregas, semDado: a.semDado + b.semDado }), { entregas: 0, semDado: 0 });
    expect(story).toEqual({ entregas: 1, semDado: 1 });
    const faixas = (r.json() as CorpoO26).porTipo.flatMap((x) => x.faixas).filter((f) => f.itens > 0);
    expect(faixas).toEqual([expect.objectContaining({ faixa: '2', itens: 1 })]);
    expect(dub.chamadas.filter((c) => c.texto.includes('passagens IS NOT NULL'))).toHaveLength(1);
  });

  it('com relógio em 2027-02-09 responde sem-dado-real com o motivo e não lê nada da base', async () => {
    const { dub, app } = await subir(ANTES, [{ card_id: 'D1', passagens: 2 }]);
    const r = await app.inject('/api/v1/metricas/O26?periodo=12m');
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'O26', motivo: expect.stringContaining('10/02/2027') as string });
    expect(dub.chamadas).toHaveLength(0);
  });

  // Review A1 (D-1): a origem vem do corte da consulta, não do relógio. Relógio depois da virada, corte antes dela = sem-dado-real, sem número.
  it('S1: relógio em 2027-03-01 e dataReferencia 2027-01-15 (corte antes da virada) responde sem-dado-real', async () => {
    const { app } = await subir(new Date('2027-03-01T12:00:00-03:00'), [{ card_id: 'D1', passagens: 2 }], new Date('2027-03-01T11:00:00-03:00'));
    const r = await app.inject('/api/v1/metricas/O26?periodo=12m&dataReferencia=2027-01-15');
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'O26', motivo: expect.stringContaining('10/02/2027') as string });
  });

  it('S2: relógio em 2027-02-10 e última coleta em 2027-02-09 (corte antes da virada) responde sem-dado-real', async () => {
    const { app } = await subir(VIRADA, [{ card_id: 'D1', passagens: 2 }], new Date('2027-02-09T12:00:00-03:00'));
    const r = await app.inject('/api/v1/metricas/O26?periodo=12m');
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'O26' });
  });

  it('as outras métricas do fluxo nunca leem passagens', async () => {
    const { dub, app } = await subir(VIRADA, []);
    for (const id of ['O1', 'O3', 'T11']) expect((await app.inject(`/api/v1/metricas/${id}`)).statusCode).toBe(200);
    expect(dub.chamadas.filter((c) => c.texto.includes('passagens'))).toHaveLength(0);
  });

  it('no modo mock o O26 segue a extensão fictícia e não lê passagens da base', async () => {
    const dub = criarDublePg(banco(cards, [{ card_id: 'D1', passagens: 2 }]));
    const app = await buildApp({ modoMock: true, db: dub.pool, S: REAL, agora: () => ANTES, nivelLog: 'silent' });
    const r = await app.inject('/api/v1/metricas/O26?periodo=12m');
    expect(r.statusCode).toBe(200);
    expect(r.json()).not.toHaveProperty('estado');
    expect(dub.chamadas.filter((c) => c.texto.includes('passagens IS NOT NULL'))).toHaveLength(0);
  });
});
