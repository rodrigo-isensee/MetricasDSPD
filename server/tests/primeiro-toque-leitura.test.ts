import { describe, expect, it } from 'vitest';
import { lerToques, lerToquesForaDoCalculo, primeiroToqueDeLinhas, toqueForaDeLinhas, type LinhaToque } from '../src/modulos/metricas/repositorio.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';

// Pedido 105 (O22, B8): o primeiro toque lido de `dim_card` vira a extensão da biblioteca. Só com_toque (instante) e sem_toque (null); o resto fica ausente (sem dado).
const T = new Date('2026-11-02T09:00:00Z');
const l = (card_id: string, toque_situacao: string, primeiro_toque_em: Date | null): LinhaToque => ({ card_id, toque_situacao, primeiro_toque_em });

describe('primeiroToqueDeLinhas', () => {
  it('com_toque vira o instante, sem_toque vira null; autor_pendente, leitura_incompleta e nao_lido nunca entram (nem como sem toque)', () => {
    const r = primeiroToqueDeLinhas([
      l('1', 'com_toque', T), l('2', 'sem_toque', null), l('3', 'autor_pendente', null), l('4', 'leitura_incompleta', null), l('5', 'nao_lido', null),
      l('6', 'com_toque', null),
    ]);
    expect(r).toEqual({ '1': T.getTime(), '2': null });
    expect(Object.keys(r)).not.toContain('3');
  });
});

describe('lerToques', () => {
  it('lê só as duas colunas projetadas e as duas situações do cálculo (nenhuma coluna de pessoa)', async () => {
    const chamadas: string[] = [];
    const db = { query: (t: string) => { chamadas.push(t); return Promise.resolve({ rows: [], rowCount: 0 }); } };
    await lerToques(db as never, montarEsquemas(''));
    expect(chamadas[0]).toContain('SELECT card_id, toque_situacao, primeiro_toque_em FROM dspd_bm.dim_card');
    expect(chamadas[0]).toContain("toque_situacao IN ('com_toque', 'sem_toque')");
    expect(chamadas[0]).not.toMatch(/responsaveis|user_id|autor/);
  });
});

describe('lerToquesForaDoCalculo (P2 = A, nota do O22)', () => {
  it('lê só id e situação das duas situações fora da conta e as monta por card', async () => {
    const chamadas: string[] = [];
    const db = { query: (t: string) => { chamadas.push(t); return Promise.resolve({ rows: [{ card_id: '3', toque_situacao: 'autor_pendente' }, { card_id: '4', toque_situacao: 'leitura_incompleta' }], rowCount: 2 }); } };
    const linhas = await lerToquesForaDoCalculo(db as never, montarEsquemas(''));
    expect(chamadas[0]).toContain('SELECT card_id, toque_situacao FROM dspd_bm.dim_card');
    expect(chamadas[0]).toContain("toque_situacao IN ('leitura_incompleta', 'autor_pendente')");
    expect(chamadas[0]).not.toMatch(/responsaveis|user_id|autor_id/);
    expect(toqueForaDeLinhas(linhas)).toEqual({ '3': 'autor_pendente', '4': 'leitura_incompleta' });
  });
});
