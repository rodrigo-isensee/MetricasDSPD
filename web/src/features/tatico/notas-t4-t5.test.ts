import { describe, expect, it } from 'vitest'
import { NOTAS_TATICO } from './notas'

describe('E1.158: textos do T4 e do T5', () => {
  it('T4: o Como ler explica que a base soma chegadas e entregas e não fecha com T1 e T2', () => {
    const t = NOTAS_TATICO.T4.comoLer
    expect(t).toContain('tanto os pedidos que chegaram quanto os que foram entregues')
    expect(t).toContain('não fecha com o do tempo total (T1) nem com o do prazo combinado (T2)')
  })
  it('T5: a nota compara com o mesmo período seis meses antes, nunca com o semestre anterior', () => {
    const t = NOTAS_TATICO.T5.comoSeCalcula
    expect(t).toContain('o mesmo período seis meses antes')
    expect(t).not.toMatch(/semestre anterior/i)
  })
})
