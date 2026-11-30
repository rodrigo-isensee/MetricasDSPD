import { describe, expect, it } from 'vitest'
import {
  esforcoNaEntrega,
  inicioDaLeituraDoEsforco,
  type VersaoDoEsforco,
} from './esforco-na-entrega'

const v = (vigenteDe: number, esforco: number | null): VersaoDoEsforco => ({ vigenteDe, esforco })

describe('Esforço na entrega (K916-R1a, P-K916-2)', () => {
  it('T0 é o menor vigente_de com Esforço não nulo; sem nenhum, nulo', () => {
    expect(inicioDaLeituraDoEsforco([v(50, null), v(30, 4), v(20, 9), v(10, null)])).toBe(20)
    expect(inicioDaLeituraDoEsforco([v(1, null)])).toBeNull()
    expect(inicioDaLeituraDoEsforco([])).toBeNull()
  })
  it('entregue depois de T0 pega a versão do fim do dia da entrega, não a atual', () => {
    const versoes = [v(100, 4), v(200, 8), v(300, 20)]
    expect(esforcoNaEntrega(versoes, 250, 100)).toEqual({ valor: 8, origem: 'dia-da-entrega' })
    expect(esforcoNaEntrega(versoes, 200, 100)).toEqual({ valor: 8, origem: 'dia-da-entrega' })
    expect(esforcoNaEntrega(versoes, 199, 100)).toEqual({ valor: 4, origem: 'dia-da-entrega' })
  })
  it('entregue depois de T0 com a versão do dia nula: sem-esforco, mesmo que o valor venha depois', () => {
    expect(esforcoNaEntrega([v(100, null), v(300, 8)], 250, 100)).toEqual({
      valor: null,
      origem: 'sem-esforco',
    })
  })
  it('entregue antes de T0 pega a primeira leitura do card, não a atual nem o primeiro não nulo de qualquer época', () => {
    const versoes = [v(100, 6), v(200, 12)]
    expect(esforcoNaEntrega(versoes, 50, 100)).toEqual({ valor: 6, origem: 'primeiro-lido' })
    expect(esforcoNaEntrega([v(100, null), v(200, 12)], 50, 100)).toEqual({
      valor: null,
      origem: 'sem-esforco',
    })
  })
  it('entregue antes de T0: versão anterior a T0 não é leitura do campo', () => {
    expect(esforcoNaEntrega([v(10, 3), v(120, 7)], 50, 100)).toEqual({
      valor: 7,
      origem: 'primeiro-lido',
    })
  })
  it('a fronteira de T0: entregue exatamente em T0 vale o dia da entrega', () => {
    expect(esforcoNaEntrega([v(100, 5)], 100, 100)).toEqual({ valor: 5, origem: 'dia-da-entrega' })
    expect(esforcoNaEntrega([v(100, 5)], 99, 100)).toEqual({ valor: 5, origem: 'primeiro-lido' })
  })
  it('T0 nulo: tudo sem-esforco; card sem versão também; entrada fora de ordem é ordenada', () => {
    expect(esforcoNaEntrega([v(100, 5)], 500, null)).toEqual({ valor: null, origem: 'sem-esforco' })
    expect(esforcoNaEntrega([], 500, 100)).toEqual({ valor: null, origem: 'sem-esforco' })
    expect(esforcoNaEntrega([v(300, 20), v(100, 4), v(200, 8)], 250, 100)).toEqual({
      valor: 8,
      origem: 'dia-da-entrega',
    })
  })
})
