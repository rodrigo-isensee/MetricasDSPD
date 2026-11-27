import { describe, expect, it } from 'vitest'
import { rotulosDeProjetos } from './rotuloProjeto'

describe('rotulosDeProjetos', () => {
  it('distingue projetos de mesmo título e mantém os de título único', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Programa A' },
      { projetoId: 'P-0011', projeto: 'Programa A' },
      { projetoId: 'P-0001', projeto: 'Programa B' },
    ]
    const r = rotulosDeProjetos(lista)
    expect(lista.map(r)).toEqual(['Programa A (P-0008)', 'Programa A (P-0011)', 'Programa B'])
  })
})
