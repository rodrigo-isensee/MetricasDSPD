import { describe, expect, it } from 'vitest';
import { reduzirCamposCustomizados } from '../src/modulos/businessmap/allow-list.js';
import { colunasDeLista } from '../src/modulos/businessmap/normalizador.js';

// QA do K-631: da fronteira (allow-list) à nota do normalizador. Cada caso diz o que precisa quebrar.
const DOM = new Map([['501', new Map([['1', 'expedita']])]]);
const MAPA = new Map([['501', 'origem_demanda']]);
const rodar = (campo: Record<string, unknown>): { notas: string[]; col: string | null; saida: unknown } => {
  const saida = reduzirCamposCustomizados([{ field_id: 501, ...campo }], DOM);
  const notas: string[] = [];
  const r = colunasDeLista({ custom_fields: saida }, MAPA, notas);
  return { notas, col: (r as Record<string, string | null>).origem_demanda ?? null, saida };
};

describe('K-631 QA: campo vazio de cada forma gera campo_sem_selecao (e nunca campo_fora_do_dominio)', () => {
  const VAZIOS: [string, Record<string, unknown>][] = [
    ['value ausente', {}],
    ['value nulo', { value: null }],
    ['value vazio', { value: '' }],
    ['values nulo', { values: null }],
    ['values lista vazia', { values: [] }],
    ['values so itens nulos', { values: [null, null] }],
    ['values so itens vazios', { values: ['', null, ''] }],
    ['value vazio e values vazio', { value: '', values: [] }],
  ];
  for (const [nome, campo] of VAZIOS) {
    it(nome, () => {
      const { notas, col, saida } = rodar(campo);
      expect(saida).toEqual([{ field_id: '501', valor: null }]);
      expect(notas).toEqual(['campo_sem_selecao']);
      expect(col).toBeNull();
    });
  }
});

describe('K-631 QA: valor presente fora da lista gera campo_fora_do_dominio', () => {
  const FORA: [string, Record<string, unknown>][] = [
    ['value escalar fora', { value: 'qualquer' }],
    ['value numerico zero (presente)', { value: 0 }],
    ['value so espaco (presente)', { value: ' ' }],
    ['values com id fora', { values: [{ value_id: 99 }] }],
    ['values com um vazio e um fora', { values: ['', { value_id: 99 }] }],
    ['value objeto (nao escalar)', { value: { a: 1 } }],
    ['values nao e lista (texto)', { values: 'x' }],
    ['values nao e lista (objeto)', { values: { value_id: 1 } }],
  ];
  for (const [nome, campo] of FORA) {
    it(nome, () => {
      const { notas, col, saida } = rodar(campo);
      expect(saida).toEqual([{ field_id: '501', valor: 'desconhecido' }]);
      expect(notas).toEqual(['campo_fora_do_dominio']);
      expect(col).toBeNull();
    });
  }
  it('nota e contagem: o texto recebido nunca aparece na saida nem na nota', () => {
    const SEGREDO = 'SEGREDO-NOME-PESSOA';
    const { notas, saida } = rodar({ value: SEGREDO });
    expect(JSON.stringify([notas, saida])).not.toContain(SEGREDO);
  });
});

describe('K-631 QA: valor valido segue igual', () => {
  for (const [nome, campo] of [['value escalar', { value: 1 }], ['value texto', { value: '1' }], ['values value_id', { values: [{ value_id: 1 }] }], ['vazio antes, valido depois', { values: ['', { value_id: 1 }] }], ['value vazio e values valido', { value: '', values: [{ value_id: 1 }] }]] as [string, Record<string, unknown>][]) {
    it(nome, () => {
      const { notas, col, saida } = rodar(campo);
      expect(saida).toEqual([{ field_id: '501', valor: 'expedita' }]);
      expect(notas).toEqual([]);
      expect(col).toBe('expedita');
    });
  }
  it('field_id fora do dominio continua sem entrar, mesmo vazio', () => {
    expect(reduzirCamposCustomizados([{ field_id: 7 }, { field_id: 7, value: null }], DOM)).toEqual([]);
  });
});
