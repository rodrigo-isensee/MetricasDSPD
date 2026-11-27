import { describe, expect, it } from 'vitest'
import { NOTAS_OPERACIONAL } from './notas'

describe('textos do Operacional (118, grupo FA)', () => {
  it('K-727: o Como ler do O2 começa pelo P95 e trata o P85 só como referência', () => {
    const t = NOTAS_OPERACIONAL.O2.comoLer
    expect(t).toMatch(/Comece pelos itens acima do limite do normal \(P95\)/)
    expect(t).toMatch(/prazo seguro \(P85\) fica só como referência/)
    expect(t).not.toMatch(/Comece pelos itens acima da linha do prazo seguro/)
    expect(NOTAS_OPERACIONAL.O2.meta).toContain('P95')
  })
})
