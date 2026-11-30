import { describe, expect, it } from 'vitest'
import type { IndicadoresCategoria } from './indicadores-categoria'
import { indicadoresParaPlacar, itensEntregues } from './indicadores-placar'

// Pedido 119 (L9, A3 e A4 do review): indicadores por categoria na entrada do Placar, só pela biblioteca; o ciclo entra só pela mediana.
const cat = (
  categoria: string,
  itens: number,
  acordos: number,
  vencidos: number,
  p50: number | null,
  estoque: number,
  n = 25,
) =>
  ({
    categoria,
    entregas: { semanas: [{ semana: '2026-10-05', itens, emAndamento: false, porTipo: [] }] },
    prazos: { totais: { acordos, vencidos } },
    n,
    amostraPequena: n < 20,
    aviso: null,
    ciclo: p50 === null ? null : { p50, p85: p50 + 4, p95: p50 + 6 },
    estoqueDividaTecnica: estoque,
  }) as unknown as IndicadoresCategoria['categorias'][number]
const ind = (...c: IndicadoresCategoria['categorias']): IndicadoresCategoria =>
  ({ categorias: c }) as unknown as IndicadoresCategoria

describe('indicadoresParaPlacar (L6 como entrada do L5)', () => {
  it('valor do mês e média da base; ciclo só pela mediana em dias; prazos só com dado; estoque só quando há', () => {
    const r = indicadoresParaPlacar(
      ind(cat('regulatorio', 6, 5, 1, 5, 0, 6), cat('sustentacao', 0, 0, 0, null, 3)),
      [ind(cat('regulatorio', 4, 4, 0, 3, 0)), ind(cat('regulatorio', 8, 6, 3, 7, 0))],
      ['regulatorio', 'sustentacao', 'inexistente'],
    )
    expect(r.regulatorio).toEqual([
      {
        id: 'entregas',
        rotulo: 'Entregas',
        direcao: 'maior-melhor',
        unidade: 'numero',
        origem: 'businessmap',
        atual: 6,
        base: 6,
        n: 6,
      },
      {
        id: 'prazos-cumpridos',
        rotulo: 'Prazos cumpridos',
        direcao: 'maior-melhor',
        unidade: 'pct',
        origem: 'businessmap',
        atual: 80,
        base: (100 + 50) / 2,
        n: 5,
      },
      {
        id: 'ciclo-mediana',
        rotulo: 'Tempo de ciclo, mediana (dias úteis)',
        direcao: 'menor-melhor',
        unidade: 'dias',
        origem: 'businessmap',
        atual: 5,
        base: 5,
        n: 6,
      },
    ])
    expect(r.regulatorio?.some((i) => i.id.includes('p85'))).toBe(false)
    expect(r.sustentacao?.map((i) => [i.id, i.atual, i.base])).toEqual([
      ['entregas', 0, null],
      ['estoque-divida', 3, null],
    ])
    expect(r.inexistente).toBeUndefined()
  })
  it('itensEntregues soma as semanas do O4', () => {
    const c = {
      entregas: { semanas: [{ itens: 2 }, { itens: 5 }] },
    } as unknown as IndicadoresCategoria['categorias'][number]
    expect(itensEntregues(c)).toBe(7)
  })
})
