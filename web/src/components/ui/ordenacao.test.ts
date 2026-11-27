import { describe, expect, it } from 'vitest'
import { ordenarIndices, valorDaCelula, celula } from './ordenacao'

describe('ordenarIndices', () => {
  it('empate preserva a ordem original, nos dois sentidos', () => {
    expect(ordenarIndices([2, 1, 2, 1], 'numero', 'asc')).toEqual([1, 3, 0, 2])
    expect(ordenarIndices([2, 1, 2, 1], 'numero', 'desc')).toEqual([0, 2, 1, 3])
  })
  it('null e amostra insuficiente vão ao fim nos dois sentidos', () => {
    const v = [5, null, 1, 9]
    const pequena = (i: number) => i === 3
    expect(ordenarIndices(v, 'numero', 'asc', pequena)).toEqual([2, 0, 1, 3])
    expect(ordenarIndices(v, 'numero', 'desc', pequena)).toEqual([0, 2, 1, 3])
  })
  it('texto em pt-BR: Álvaro antes de Bruno; "10" depois de "9"', () => {
    expect(ordenarIndices(['Bruno', 'Álvaro'], 'texto', 'asc')).toEqual([1, 0])
    expect(ordenarIndices(['10', '9'], 'texto', 'asc')).toEqual([1, 0])
  })
  it('número pelo valor, não pelo texto exibido', () => {
    const v = ['1.234,5 h', '99,0 h'].map((t, i) => valorDaCelula(celula(t, i === 0 ? 1234.5 : 99)))
    expect(ordenarIndices(v, 'numero', 'asc')).toEqual([1, 0])
  })
  it('data cronológica, e data inválida vai ao fim', () => {
    expect(ordenarIndices(['2026-03-01', 'x', '2025-12-31'], 'data', 'asc')).toEqual([2, 0, 1])
  })
  it('data dada como instante numérico ordena pelo número', () => {
    expect(ordenarIndices([Date.UTC(2026, 2, 1), Date.UTC(2025, 11, 31)], 'data', 'asc')).toEqual([
      1, 0,
    ])
  })
  it('lista vazia', () => {
    expect(ordenarIndices([], 'numero', 'asc')).toEqual([])
  })
  it('célula não primitiva não tem valor', () => {
    expect(valorDaCelula(null)).toBeNull()
  })
})
