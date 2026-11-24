import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO, criarCalendario } from './calendario'
import { INICIO_DOS_DADOS, instanteInicioDosDados } from './criterios'

describe('INICIO_DOS_DADOS (ADR 0037)', () => {
  it('o dia civil de Brasília vira o instante 03:00:00Z, derivado e não literal', () => {
    expect(INICIO_DOS_DADOS).toBe('2025-01-01')
    expect(new Date(instanteInicioDosDados()).toISOString()).toBe('2025-01-01T03:00:00.000Z')
  })

  it('02:59:59Z fica fora e 03:00:00Z fica dentro (fronteira >=)', () => {
    const corte = instanteInicioDosDados(CALENDARIO_PADRAO)
    expect(Date.parse('2025-01-01T02:59:59Z') >= corte).toBe(false)
    expect(Date.parse('2025-01-01T03:00:00Z') >= corte).toBe(true)
  })

  it('o instante acompanha o fuso do calendário recebido (derivação, não constante)', () => {
    expect(
      new Date(instanteInicioDosDados(criarCalendario({ offsetMinutos: 0 }))).toISOString(),
    ).toBe('2025-01-01T00:00:00.000Z')
  })
})
