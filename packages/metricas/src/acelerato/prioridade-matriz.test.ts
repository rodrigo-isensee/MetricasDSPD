import { describe, expect, it } from 'vitest'
import { PRIORIDADES } from '@metricas-dspd/contratos'
import { VERSOES_DA_BIBLIOTECA } from '../core/criterios'
import { VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1, prioridadePelaMatriz } from './prioridade-matriz'

const I = ['Alto', 'Médio', 'Baixo'] as const
const U = ['Alta', 'Média', 'Baixa'] as const
const ESPERADO = [
  ['P1', 'P2', 'P3'],
  ['P2', 'P3', 'P4'],
  ['P3', 'P4', 'P5'],
]

describe('prioridadePelaMatriz', () => {
  it.each(I.flatMap((i, a) => U.map((u, b) => [i, u, ESPERADO[a]![b]!] as const)))(
    '%s x %s = %s',
    (impacto, u, p) => {
      expect(PRIORIDADES).toContain(p)
      expect(prioridadePelaMatriz({ impacto, urgencia: u, urgencia_variante: null })).toEqual({
        prioridade: p,
        conflito: false,
      })
      expect(prioridadePelaMatriz({ impacto, urgencia: null, urgencia_variante: u })).toEqual({
        prioridade: p,
        conflito: false,
      })
      expect(prioridadePelaMatriz({ impacto, urgencia: u, urgencia_variante: u })).toEqual({
        prioridade: p,
        conflito: false,
      })
    },
  )

  it('duas urgências diferentes: null e conflito, nos dois sentidos', () => {
    const r = { prioridade: null, conflito: true }
    expect(
      prioridadePelaMatriz({ impacto: 'Alto', urgencia: 'Alta', urgencia_variante: 'Baixa' }),
    ).toEqual(r)
    expect(
      prioridadePelaMatriz({ impacto: 'Alto', urgencia: 'Baixa', urgencia_variante: 'Alta' }),
    ).toEqual(r)
  })

  it('conflito é marcado também sem Impacto', () => {
    expect(
      prioridadePelaMatriz({ impacto: null, urgencia: 'Alta', urgencia_variante: 'Média' }),
    ).toEqual({ prioridade: null, conflito: true })
  })

  it('sem Impacto ou sem Urgência: null, sem conflito', () => {
    const sem = { prioridade: null, conflito: false }
    expect(
      prioridadePelaMatriz({ impacto: null, urgencia: 'Alta', urgencia_variante: null }),
    ).toEqual(sem)
    expect(
      prioridadePelaMatriz({ impacto: 'Alto', urgencia: null, urgencia_variante: null }),
    ).toEqual(sem)
  })

  it('critério tem data e id únicos', () => {
    expect(VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1.data).toBe('2026-11-30')
    expect(VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1.id).toContain('matriz')
    const ids = VERSOES_DA_BIBLIOTECA.map((v) => v.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('critério fica fora de VERSOES_DA_BIBLIOTECA (P-K529-2: nada na tela)', () => {
    expect(VERSOES_DA_BIBLIOTECA).not.toContain(VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1)
    expect(VERSOES_DA_BIBLIOTECA.map((v) => v.id)).not.toContain(
      VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1.id,
    )
  })
})
