import { describe, expect, it } from 'vitest';
import { VERSOES_DO_APONTAMENTO } from '@metricas-dspd/metricas/core';
import { juntarCriteriosDoCodigo } from '../src/modulos/apontamento/criterios-codigo.js';

describe('juntarCriteriosDoCodigo (113 B2, A9)', () => {
  const doCodigo = VERSOES_DO_APONTAMENTO.map((v) => ({ id: `${v.familia}-${v.id}`, data: v.data, descricao: v.descricao }));

  it('devolve as versões do código sempre, em ordem de data', () => {
    const r = juntarCriteriosDoCodigo([{ id: 'dicionario-5', data: '2026-11-01', descricao: 'Dicionário' }]);
    expect(r.map((c) => c.data)).toEqual([...r.map((c) => c.data)].sort());
    expect(r).toHaveLength(doCodigo.length + 1);
    for (const c of doCodigo) expect(r).toContainEqual(c);
  });

  it('K-742 CA-9: a resposta traz o id qualidade-criterio-... com a data da versão', () => {
    const q = juntarCriteriosDoCodigo([]).find((c) => c.id === 'qualidade-criterio-2026-11-28-apontamento-completo-so-texto');
    expect(q?.data).toBe('2026-11-28');
  });

  it('119 L1: nenhum id capacidade- sai do Apontamento (as regras da aba Capacidade ficam fora)', () => {
    const r = juntarCriteriosDoCodigo([]);
    expect(r.filter((c) => c.id.startsWith('capacidade-'))).toEqual([]);
    expect(new Set(r.map((c) => c.id)).size).toBe(r.length);
  });

  it('não repete o id que já veio do banco: vale a linha do banco, uma só vez', () => {
    const doBanco = [{ id: doCodigo[0]!.id, data: '2026-01-01', descricao: 'versão do banco' }];
    const r = juntarCriteriosDoCodigo(doBanco);
    expect(r.filter((c) => c.id === doCodigo[0]!.id)).toEqual(doBanco);
    expect(r).toHaveLength(doCodigo.length);
  });
});
