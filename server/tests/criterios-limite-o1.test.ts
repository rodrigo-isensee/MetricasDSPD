import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CRITERIO_LIMITE_O1, REFERENCIA_LIMITE_O1, registrarCriterioLimiteO1 } from '../src/modulos/referencia/criterios-limite-o1.js';
import { METRICAS_AMOSTRA_PEQUENA } from '../src/modulos/referencia/criterios-amostra-pequena.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-27T12:00:00Z');

describe('pedido 118 (K-621 e K-670, T2.6): versão de critério do limite de WIP do O1 por pessoa', () => {
  it('grava uma versão do domínio businessmap com a data informada e as métricas O1 e VISAO_GERAL, só com INSERT', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: '7' }] : []));
    expect(await registrarCriterioLimiteO1(d.pool, S, '2026-11-30', AGORA)).toEqual([REFERENCIA_LIMITE_O1]);
    const v = d.chamadas.find((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('))!;
    expect(v.texto).toContain("'businessmap'");
    expect(v.valores[0]).toBe('2026-11-30');
    expect(v.valores[3]).toBe('118:limite-o1-por-pessoa');
    expect(d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica')).map((c) => c.valores)).toEqual([['7', 'O1'], ['7', 'VISAO_GERAL']]);
    expect(d.chamadas.some((c) => /\b(UPDATE|DELETE)\b/.test(c.texto))).toBe(false);
  });
  it('idempotente: já registrada, não grava nada; descrição e motivo cabem nas colunas; as métricas são do domínio businessmap', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ '?column?': 1 }] : []));
    expect(await registrarCriterioLimiteO1(d.pool, S, '2026-11-30', AGORA)).toEqual([]);
    expect(d.chamadas.filter((c) => c.texto.includes('INSERT'))).toEqual([]);
    expect(CRITERIO_LIMITE_O1.descricao).toMatch(/menos de 2 pessoas/);
    expect(CRITERIO_LIMITE_O1.motivo).toMatch(/menos de 2/);
    expect(CRITERIO_LIMITE_O1.descricao.length).toBeLessThanOrEqual(300);
    expect(CRITERIO_LIMITE_O1.motivo.length).toBeLessThanOrEqual(500);
    for (const m of CRITERIO_LIMITE_O1.metricas) expect(METRICAS_AMOSTRA_PEQUENA.businessmap).toContain(m);
  });
});
