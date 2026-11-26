import { describe, expect, it } from 'vitest'
import { fraseDoAchado } from './textos'

describe('plural dos achados (A3)', () => {
  it('1 dia atípico usa o singular', () => {
    const f = fraseDoAchado({
      codigo: 'dias-atipicos',
      valores: { n: 1, limite: 10 },
      rotuloRef: null,
    })
    expect(f?.frase).toBe(
      '1 dia com mais de 10 h apontadas por uma pessoa foi marcado como possível erro de apontamento.',
    )
  })
  it('1 apontamento sem classificação usa o singular', () => {
    const f = fraseDoAchado({
      codigo: 'nao-classificado-alto',
      valores: { pct: 40, n: 1 },
      rotuloRef: null,
    })
    expect(f?.frase).toContain('(1 apontamento)')
  })
})
