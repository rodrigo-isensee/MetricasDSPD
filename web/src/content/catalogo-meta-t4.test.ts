import { describe, expect, it } from 'vitest'
import { entradaDoCatalogo } from './catalogo-metricas'

describe('meta do T4 no catálogo (118 K-675, decisão 7a)', () => {
  it('vale para o período escolhido e não fala em trimestre', () => {
    const meta = entradaDoCatalogo('T4').meta
    expect(meta).toBe('Razão entre 0,9 e 1,0 no período escolhido')
    expect(meta).not.toMatch(/trimestre/)
  })
})
