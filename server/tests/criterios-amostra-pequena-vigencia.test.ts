import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { REFERENCIA_AMOSTRA_PEQUENA, registrarCriterioAmostraPequena } from '../src/modulos/referencia/criterios-amostra-pequena.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-24T12:00:00Z');

// QA do K-592 L5 (113, ADR 0039 §5): a vigência vem do argumento (não é fixada no código) e a verificação de "já existe" é por domínio E referência
// (uma versão de outro pedido no mesmo domínio não pode impedir o registro; senão a marca nunca seria gravada).
describe('K-592 L5 (QA): vigência por argumento e idempotência por domínio e referência', () => {
  it('a data informada vira vigente_desde nas três linhas (nunca a data padrão)', async () => {
    let seq = 0;
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: String(++seq) }] : []));
    await registrarCriterioAmostraPequena(d.pool, S, '2027-01-15', AGORA);
    const versoes = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('));
    expect(versoes).toHaveLength(4);
    expect(versoes.map((v) => v.valores[0])).toEqual(['2027-01-15', '2027-01-15', '2027-01-15', '2027-01-15']);
  });

  it('a consulta de existência filtra por domínio e por referência', async () => {
    const d = criarDublePg((q) => (q.texto.includes('RETURNING versao_id') ? [{ versao_id: '1' }] : []));
    await registrarCriterioAmostraPequena(d.pool, S, '2026-11-23', AGORA);
    const consultas = d.chamadas.filter((c) => c.texto.startsWith('SELECT 1'));
    expect(consultas.every((c) => /dominio = \$1 AND referencia = \$2/.test(c.texto))).toBe(true);
    expect(consultas.map((c) => c.valores)).toEqual([
      ['businessmap', REFERENCIA_AMOSTRA_PEQUENA], ['acelerato', REFERENCIA_AMOSTRA_PEQUENA], ['pesquisa', REFERENCIA_AMOSTRA_PEQUENA],
      ['businessmap', '113:amostra-pequena-apontamento'],
    ]);
  });

  // E18.334 (A1 do review do L4b): na homolog o L5 já rodou; a marca do Apontamento tem de entrar mesmo assim, com vigência própria, sem tocar a linha do L5.
  it('onde as três linhas do L5 já estão gravadas, grava só a versão própria do Apontamento, com a vigência própria, sem UPDATE nem DELETE', async () => {
    const d = criarDublePg((q) => {
      if (q.texto.startsWith('SELECT 1')) return q.valores[1] === REFERENCIA_AMOSTRA_PEQUENA ? [{ '?column?': 1 }] : [];
      return q.texto.includes('RETURNING versao_id') ? [{ versao_id: '9' }] : [];
    });
    const gravadas = await registrarCriterioAmostraPequena(d.pool, S, '2026-11-23', AGORA, '2026-11-25');
    expect(gravadas).toEqual(['businessmap:113:amostra-pequena-apontamento']);
    const versoes = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('));
    expect(versoes).toHaveLength(1);
    expect(versoes[0]!.valores[0]).toBe('2026-11-25');
    expect(versoes[0]!.valores[1]).toBe('businessmap');
    expect(versoes[0]!.valores[4]).toBe('113:amostra-pequena-apontamento');
    expect(d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica')).map((c) => c.valores)).toEqual([['9', 'apontamento-amostra-pequena']]);
    expect(d.chamadas.some((c) => /\b(UPDATE|DELETE)\b/.test(c.texto))).toBe(false);
    // segunda chamada: já tem tudo, não grava nada
    const tudo = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ '?column?': 1 }] : []));
    expect(await registrarCriterioAmostraPequena(tudo.pool, S, '2026-11-23', AGORA)).toEqual([]);
    expect(tudo.chamadas.filter((c) => c.texto.includes('INSERT'))).toEqual([]);
  });
});
