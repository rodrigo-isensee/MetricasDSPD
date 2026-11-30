import { describe, expect, it } from 'vitest'
import {
  VERSAO_CRITERIO_BLOQUEIO_POR_TEMPOS,
  VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA,
  VERSOES_DA_BIBLIOTECA,
} from './criterios'

// Pedido 121, E1.651: K-757 L4 e K-549 F2 convivem na lista, em ordem de data.
describe('versões de critério: bloqueio por tempos e O26 por coleta', () => {
  it('as duas estão na biblioteca, o bloqueio (2026-11-29) antes do O26 (2027-02-01)', () => {
    const i = VERSOES_DA_BIBLIOTECA.indexOf(VERSAO_CRITERIO_BLOQUEIO_POR_TEMPOS)
    const j = VERSOES_DA_BIBLIOTECA.indexOf(VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA)
    expect(i).toBeGreaterThanOrEqual(0)
    expect(j).toBeGreaterThan(i)
    expect(
      VERSAO_CRITERIO_BLOQUEIO_POR_TEMPOS.data < VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA.data,
    ).toBe(true)
  })
})
