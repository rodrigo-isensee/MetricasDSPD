import { CATEGORIAS_CAPACIDADE } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { categoriaDoContrato } from '../src/modulos/capacidade/montagem.js';

// E1.280: a categoria que a biblioteca devolve como texto entra no contrato só se estiver na lista do contrato.
describe('categoriaDoContrato (L9, E1.280)', () => {
  it.each([...CATEGORIAS_CAPACIDADE])('aceita %s', (c) => {
    expect(categoriaDoContrato(c)).toBe(c);
  });
  it('recusa categoria fora do contrato', () => {
    expect(() => categoriaDoContrato('inventada')).toThrow('Categoria fora do contrato.');
  });
});
