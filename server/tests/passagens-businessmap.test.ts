import { describe, expect, it } from 'vitest';
import { passagensDoCard, type VersaoResponsaveis } from '../src/modulos/businessmap/passagens.js';

// K-549 F1b (plano 112, seção 8 item 4): o inteiro de passagens por card, ou nulo. Nulo nunca vira 0.
const HISTORICO = '2026-11-09T00:00:00-03:00';
const COMPROMETIDO = '2026-11-10T12:00:00Z';
const CONCLUIDO = '2026-11-20T12:00:00Z';
const v = (vigenteDe: string, ...responsaveis: string[]): VersaoResponsaveis => ({ vigenteDe, responsaveis });
const calcular = (versoes: VersaoResponsaveis[], extra: Partial<Parameters<typeof passagensDoCard>[0]> = {}) =>
  passagensDoCard({ versoes, comprometidoEm: COMPROMETIDO, concluidoEm: CONCLUIDO, inicioHistorico: HISTORICO, ...extra });

describe('passagensDoCard: contagem', () => {
  it('A -> B dá 1', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v('2026-11-15T00:00:00Z', 'B')])).toBe(1);
  });
  it('{A,B} -> {C,D} dá 1 (uma por revisão)', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A', 'B'), v('2026-11-15T00:00:00Z', 'C', 'D')])).toBe(1);
  });
  it('A -> {} -> B dá 1 (compara com o último conjunto não vazio)', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v('2026-11-14T00:00:00Z'), v('2026-11-16T00:00:00Z', 'B')])).toBe(1);
  });
  it('A -> A+B dá 0 (entrar sem sair não conta)', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v('2026-11-15T00:00:00Z', 'A', 'B')])).toBe(0);
  });
  it('um card sem troca devolve 0, não nulo', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A')])).toBe(0);
  });
  it('troca depois de concluido_em não conta', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v('2026-11-20T12:00:01Z', 'B')])).toBe(0);
  });
  it('troca exatamente em concluido_em conta', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v(CONCLUIDO, 'B')])).toBe(1);
  });
  it('troca antes de comprometido_em não conta; a versão vigente no início abre a sequência', () => {
    expect(calcular([v('2026-11-09T12:00:00Z', 'A'), v('2026-11-10T00:00:00Z', 'B'), v('2026-11-15T00:00:00Z', 'B', 'C')])).toBe(0);
  });
  it('versão com vigente_de igual a comprometido_em é a vigente no início', () => {
    expect(calcular([v('2026-11-09T12:00:00Z', 'X'), v(COMPROMETIDO, 'A'), v('2026-11-15T00:00:00Z', 'B')])).toBe(1);
  });
  it('sem versão vigente no início, a sequência começa na primeira depois dele', () => {
    expect(calcular([v('2026-11-12T00:00:00Z', 'A'), v('2026-11-15T00:00:00Z', 'B')])).toBe(1);
  });
  it('ordena as versões por vigente_de, qualquer que seja a ordem de entrada', () => {
    expect(calcular([v('2026-11-15T00:00:00Z', 'B'), v('2026-11-10T00:00:00Z', 'A')])).toBe(1);
  });
  it('duas trocas somam 2', () => {
    expect(calcular([v('2026-11-10T00:00:00Z', 'A'), v('2026-11-13T00:00:00Z', 'B'), v('2026-11-16T00:00:00Z', 'C')])).toBe(2);
  });
});

describe('passagensDoCard: sem dado (nulo, nunca 0)', () => {
  const versoes = [v('2026-11-10T00:00:00Z', 'A'), v('2026-11-15T00:00:00Z', 'B')];
  it('card não entregue', () => {
    expect(calcular(versoes, { concluidoEm: null })).toBeNull();
  });
  it('card sem comprometido_em', () => {
    expect(calcular(versoes, { comprometidoEm: null })).toBeNull();
  });
  it('início anterior ao início do histórico', () => {
    expect(calcular(versoes, { comprometidoEm: '2026-11-08T00:00:00Z' })).toBeNull();
  });
  it('compara instantes com fuso, não datas: 08/11 22:00 em -03:00 é 09/11 01:00Z, depois do histórico em 09/11 00:00Z', () => {
    const historico = '2026-11-09T00:00:00Z';
    expect(calcular(versoes, { inicioHistorico: historico, comprometidoEm: '2026-11-08T22:00:00-03:00' })).toBe(1);
    expect(calcular(versoes, { inicioHistorico: historico, comprometidoEm: '2026-11-08T20:59:00-03:00' })).toBeNull();
  });
  it('início igual ao início do histórico tem dado', () => {
    expect(calcular(versoes, { comprometidoEm: HISTORICO, inicioHistorico: HISTORICO })).toBe(1);
  });
  it('nenhuma versão até concluido_em', () => {
    expect(calcular([v('2026-11-25T00:00:00Z', 'A')])).toBeNull();
    expect(calcular([])).toBeNull();
  });
  it('instante ilegível não vira 0', () => {
    expect(calcular(versoes, { comprometidoEm: 'não é data' })).toBeNull();
    expect(calcular([v('lixo', 'A')])).toBeNull();
  });
  it('K-549 F1b A2: card sem responsável em nenhuma versão é nulo, não 0', () => {
    expect(calcular([v('2026-11-10T00:00:00Z'), v('2026-11-15T00:00:00Z')])).toBeNull();
    expect(calcular([v('2026-11-10T00:00:00Z')])).toBeNull();
  });
  it('K-549 F1b A2: com responsável em alguma versão da sequência continua com dado (0 quando não trocou)', () => {
    expect(calcular([v('2026-11-10T00:00:00Z'), v('2026-11-15T00:00:00Z', 'A')])).toBe(0);
    expect(calcular([v('2026-11-10T00:00:00Z', 'A')])).toBe(0);
  });
  it('aceita Date além de texto', () => {
    expect(calcular(versoes, { comprometidoEm: new Date(COMPROMETIDO), concluidoEm: new Date(CONCLUIDO) })).toBe(1);
  });
});
