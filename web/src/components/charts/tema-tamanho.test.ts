import { describe, expect, it } from 'vitest'
import { corSerie, corTamanho } from './tema'

describe('corTamanho (K-629)', () => {
  it('dá a cor da rampa de tamanhos do degrau 1 (PP) ao 6 (XG)', () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => corSerie(corTamanho(n as 1)))).toEqual([
      'var(--tamanho-1)',
      'var(--tamanho-2)',
      'var(--tamanho-3)',
      'var(--tamanho-4)',
      'var(--tamanho-5)',
      'var(--tamanho-6)',
    ])
  })

  it('as cores de série de 1 a 10 continuam nas variáveis --serie', () => {
    expect(corSerie(3)).toBe('var(--serie-3)')
  })
})
