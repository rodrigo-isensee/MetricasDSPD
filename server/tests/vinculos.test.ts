import { describe, expect, it } from 'vitest';
import { derivarVinculos, type VersaoCardParaVinculo } from '../src/modulos/businessmap/vinculos.js';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { gerarGrants } from '../src/plataforma/db/grants.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 110 (L7, Q-12 do dono, 2026-11-20): `fato_vinculo`. A derivação do projetor é pura e roda sem banco; o que depende do PostgreSQL fica em projetor-vinculo.pg.test.ts.
const H = (dia: number): Date => new Date(Date.UTC(2026, 9, dia, 12));
const pred = (id: number | string | null) => ({ card_id: id, link_type: 'predecessor' });
const v = (dia: number, linkedCards: unknown): VersaoCardParaVinculo => ({ coletadoEm: H(dia), linkedCards });

describe('derivarVinculos: o vínculo predecessor a partir das versões do card no staging', () => {
  it('vínculo que já estava na primeira versão é anterior à coleta, com criado_em = a primeira coleta', () => {
    expect(derivarVinculos('1', [v(5, [pred(9)])])).toEqual([
      { card_id: '1', card_relacionado_id: '9', tipo_vinculo: 'predecessor', criado_em: H(5), removido_em: null, anterior_a_coleta: true },
    ]);
  });

  it('vínculo que aparece numa versão posterior conta do dia em que foi visto (não é anterior à coleta)', () => {
    const r = derivarVinculos('1', [v(5, []), v(8, [pred(9)]), v(12, [pred(9)])]);
    expect(r).toEqual([{ card_id: '1', card_relacionado_id: '9', tipo_vinculo: 'predecessor', criado_em: H(8), removido_em: null, anterior_a_coleta: false }]);
  });

  it('removido depois da primeira coleta ganha removido_em; removido e recriado vira linha nova com criado_em novo', () => {
    const r = derivarVinculos('1', [v(5, [pred(9)]), v(8, []), v(11, [pred(9)])]);
    expect(r).toEqual([
      { card_id: '1', card_relacionado_id: '9', tipo_vinculo: 'predecessor', criado_em: H(5), removido_em: H(8), anterior_a_coleta: true },
      { card_id: '1', card_relacionado_id: '9', tipo_vinculo: 'predecessor', criado_em: H(11), removido_em: null, anterior_a_coleta: false },
    ]);
  });

  it('vínculo removido antes da primeira coleta é invisível: nenhuma linha', () => {
    expect(derivarVinculos('1', [v(5, []), v(8, [])])).toEqual([]);
  });

  it('só predecessor: pai, filho, relativo, sucessor, o próprio card e id inválido ficam fora; id numérico e texto são o mesmo id; sem duplicar', () => {
    const lista = [
      { card_id: 2, link_type: 'parent' }, { card_id: 3, link_type: 'child' }, { card_id: 4, link_type: 'relative' }, { card_id: 5, link_type: 'successor' },
      pred(1), pred('x y'), pred(null), pred(''), pred('a'.repeat(33)), null, 'texto', { link_type: 'predecessor' }, pred(7), pred('7'),
    ];
    expect(derivarVinculos('1', [v(5, lista)]).map((x) => x.card_relacionado_id)).toEqual(['7']);
  });

  it('versão sem a lista (chave ausente, nula ou fora de lista) não põe nem tira vínculo', () => {
    const r = derivarVinculos('1', [v(5, [pred(9)]), v(6, undefined), v(7, null), v(8, 'x'), v(9, [pred(9)])]);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ criado_em: H(5), removido_em: null, anterior_a_coleta: true });
    // a primeira versão sem lista não vira "primeira coleta" de quem aparece depois: o visto depois não é anterior
    expect(derivarVinculos('1', [v(5, undefined), v(8, [pred(9)])])[0]).toMatchObject({ criado_em: H(8), anterior_a_coleta: false });
  });

  it('vários predecessores saem em ordem estável; a mesma entrada dá a mesma saída (reprojetar não muda a chave de idempotência)', () => {
    const versoes = [v(5, [pred(30), pred(10)]), v(8, [pred(10)])];
    const a = derivarVinculos('1', versoes);
    expect(a.map((x) => [x.card_relacionado_id, x.removido_em])).toEqual([['10', null], ['30', H(8)]]);
    expect(derivarVinculos('1', versoes)).toEqual(a);
  });

  it('instante de remoção anterior ao criado_em (relógio fora de ordem) não viola removido_em >= criado_em', () => {
    const r = derivarVinculos('1', [v(8, [pred(9)]), v(5, [])]);
    expect(r[0]!.removido_em).toEqual(H(8));
  });

  it('card sem versões não gera vínculo', () => {
    expect(derivarVinculos('1', [])).toEqual([]);
  });
});

describe('fato_vinculo: migração e GRANT por nome', () => {
  const ddl = MIGRACOES['0046_bm_fato_vinculo']!.ddl(S_PADRAO);
  const cat = { bm: { fato_vinculo: ['vinculo_sk', 'card_id'], fato_vinculo_novo: ['x'], dim_card: ['card_id'] }, ac: {}, core: {} };

  it('colunas do desenho vigente mais anterior_a_coleta not null, chave única de idempotência e nenhuma coluna de pessoa', () => {
    const sql = ddl.up.join('\n');
    for (const c of ['card_id', 'card_relacionado_id', 'tipo_vinculo', 'quadro_relacionado_id', 'outro_quadro', 'criado_em', 'removido_em']) expect(sql).toContain(c);
    expect(sql).toMatch(/anterior_a_coleta boolean NOT NULL/);
    expect(sql).toMatch(/CONSTRAINT uq_fato_vinculo UNIQUE \(card_id, card_relacionado_id, tipo_vinculo, criado_em\)/);
    expect(sql).toMatch(/tipo_vinculo text NOT NULL CHECK \(tipo_vinculo = 'predecessor'\)/);
    expect(sql).not.toMatch(/titulo|title|nome|usuario|email|responsavel|pessoa|texto|comentario/);
    expect(ddl.down.join('\n')).toContain('fato_vinculo');
  });

  it('projeção, por nome: o coletor lê, insere e atualiza (sem DELETE: o projetor nunca apaga) e a API só lê; tabela de nome parecido não herda nada', () => {
    const g = gerarGrants(S_PADRAO, cat).filter((l) => /fato_vinculo/.test(l));
    expect(g).toEqual([
      'GRANT SELECT, INSERT, UPDATE ON dspd_bm.fato_vinculo TO dspd_coletor',
      'GRANT SELECT ON dspd_bm.fato_vinculo TO dspd_api',
    ]);
  });

  it('0047 (K-473): tira o índice redundante com a chave única, que já começa por card_id; o down o recria', () => {
    const d47 = MIGRACOES['0047_bm_fato_vinculo_indice_redundante']!.ddl(S_PADRAO);
    expect(d47.up).toEqual(['DROP INDEX IF EXISTS dspd_bm.ix_fato_vinculo_card']);
    expect(d47.down).toEqual(['CREATE INDEX ix_fato_vinculo_card ON dspd_bm.fato_vinculo (card_id)']);
    expect(ddl.up.join('\n')).toMatch(/uq_fato_vinculo UNIQUE \(card_id,/);
  });
});
