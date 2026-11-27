import { describe, expect, it } from 'vitest'
import { CATALOGO } from './catalogo-metricas'

describe('catálogo do Tático (118 K-675, decisão 7a)', () => {
  it('a meta do T4 vale para o período escolhido, sem falar de trimestre', () => {
    const t4 = CATALOGO.find((e) => e.id === 'T4')
    expect(t4?.meta).toBe('Razão entre 0,9 e 1,0 no período escolhido')
    for (const e of CATALOGO.filter((x) => x.painel === 'tatico'))
      expect(e.meta).not.toMatch(/trimestre/i)
  })
})
