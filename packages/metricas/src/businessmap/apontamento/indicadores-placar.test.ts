import { CATEGORIAS_CAPACIDADE } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import type { ResultadoCusto } from './custo'
import type { RetrabalhoRecorte } from './retrabalho'
import type { IndicadoresCategoria } from './indicadores-categoria'
import {
  CATEGORIA_ADMINISTRATIVO,
  CATEGORIA_EFICIENCIA,
  CATEGORIA_REGULATORIO_PLACAR,
  indicadoresParaPlacar,
  itensEntregues,
  type ExtrasDoPlacar,
} from './indicadores-placar'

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
  ({ categorias: c, obrigacaoLegal: OL_VAZIA }) as unknown as IndicadoresCategoria
const OL_VAZIA = { n: 0, total: 0, pct: null, amostraPequena: false, aviso: null }

describe('indicadoresParaPlacar (L6 como entrada do L5)', () => {
  it('valor do mês e média da base; ciclo só pela mediana em dias; prazos só com dado; estoque só quando há', () => {
    const r = indicadoresParaPlacar(
      ind(cat('regulatorio', 6, 5, 1, 5, 0, 6), cat('sustentacao', 0, 0, 0, null, 3)),
      [ind(cat('regulatorio', 4, 4, 0, 3, 0)), ind(cat('regulatorio', 8, 6, 3, 7, 0))],
      ['regulatorio', 'sustentacao', 'inexistente'],
    )
    const doL6 = ['entregas', 'prazos-cumpridos', 'ciclo-mediana']
    expect(r.regulatorio?.filter((i) => doL6.includes(i.id))).toEqual([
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

// Pedido 119, L6b (E1.192): linhas completas do Placar.
const comOL = (ol: object): IndicadoresCategoria =>
  ({ categorias: [], obrigacaoLegal: { ...OL_VAZIA, ...ol } }) as unknown as IndicadoresCategoria
const retr = (pct: RetrabalhoRecorte['pct']): RetrabalhoRecorte => ({
  segundosCorrecao: 0,
  segundosTotal: 0,
  pct,
})
const custo = (
  porEntregaReais: number | null,
  n: number,
  totalReais: number | null,
): ResultadoCusto =>
  ({
    valorHoraReais: 140,
    porEntrega: { porEntregaReais, n },
    administrativo: { totalReais },
  }) as unknown as ResultadoCusto
const todas = [
  'saude-tecnologica',
  'eficiencia-engenharia',
  'regulatorio',
  'consultoria',
  'discovery',
  'capacitacao',
  'administrativo',
]

describe('indicadoresParaPlacar (L6b: retrabalho, custo, obrigação legal e semDado)', () => {
  const extras: ExtrasDoPlacar = {
    retrabalho: {
      atual: retr({ status: 'ok', n: 40, pct: 12 }),
      bases: [
        retr({ status: 'ok', n: 30, pct: 10 }),
        retr({ status: 'insuficiente', n: 0, minimo: 20 }),
      ],
    },
    custo: { atual: custo(1400, 25, 2800), bases: [custo(1200, 20, 2000), custo(null, 0, 3000)] },
  }
  const r = indicadoresParaPlacar(
    comOL({ n: 30, total: 50, pct: 60 }),
    [
      comOL({ n: 10, total: 40, pct: 20 }),
      comOL({ total: 3, pctAmostraPequena: { n: 3, valor: 40 } }),
    ],
    todas,
    extras,
  )
  const achar = (cat: string, id: string) => r[cat]?.find((i) => i.id === id)

  it('retrabalho: pct do L3, base pela média dos meses com valor; sem horas sai nulo, nunca 0', () => {
    expect(achar('eficiencia-engenharia', 'retrabalho')).toMatchObject({
      unidade: 'pct',
      direcao: 'menor-melhor',
      atual: 12,
      base: 10,
      n: 40,
    })
    const vazio = indicadoresParaPlacar(comOL({}), [], ['eficiencia-engenharia'], {
      retrabalho: { atual: retr({ status: 'insuficiente', n: 0, minimo: 20 }), bases: [] },
    })
    expect(vazio['eficiencia-engenharia']?.find((i) => i.id === 'retrabalho')).toMatchObject({
      atual: null,
      base: null,
    })
  })
  it('custo: por entrega em reais com n; administrativo em reais; sem valor da hora, valor nulo', () => {
    expect(achar('eficiencia-engenharia', 'custo-por-entrega')).toMatchObject({
      unidade: 'reais',
      atual: 1400,
      base: 1200,
      n: 25,
    })
    expect(achar('administrativo', 'custo-administrativo')).toMatchObject({
      unidade: 'reais',
      atual: 2800,
      base: 2500,
    })
    const semValor = indicadoresParaPlacar(comOL({}), [], ['administrativo'], {
      custo: { atual: custo(null, 0, null), bases: [] },
    })
    expect(semValor.administrativo?.[0]).toMatchObject({ id: 'custo-administrativo', atual: null })
  })
  it('sem extras, as linhas de retrabalho e custo não existem', () => {
    const s = indicadoresParaPlacar(comOL({}), [], todas)
    const ids = Object.values(s).flatMap((l) => l.map((i) => i.id))
    expect(ids).not.toContain('retrabalho')
    expect(ids).not.toContain('custo-por-entrega')
    expect(ids).not.toContain('custo-administrativo')
  })
  it('obrigação legal: indicador à parte no Regulatório, de contexto; abaixo de 20 itens leva o valor e o n (aviso)', () => {
    const ol = achar('regulatorio', 'obrigacao-legal')
    expect(ol).toMatchObject({ unidade: 'pct', direcao: 'contexto', atual: 60, n: 50 })
    expect(ol?.base).toBe((20 + 40) / 2)
    expect(r.regulatorio?.some((i) => i.id === 'regulatorio-no-prazo')).toBe(false)
    const peq = indicadoresParaPlacar(
      comOL({ total: 5, pctAmostraPequena: { n: 5, valor: 80 } }),
      [],
      ['regulatorio'],
    )
    expect(peq.regulatorio?.find((i) => i.id === 'obrigacao-legal')).toMatchObject({
      atual: 80,
      n: 5,
    })
  })
  it('sem fonte (P10): custo por faixa e os do HTML saem semFonte, sem valor, nas categorias do HTML', () => {
    const ids = {
      'saude-tecnologica': ['riscos-tecnologicos'],
      'eficiencia-engenharia': ['falha-de-mudancas', 'custo-por-faixa'],
      consultoria: ['necessidades-esclarecidas', 'iniciativas-amadurecidas'],
      discovery: ['hipoteses-testadas', 'desvio-da-estimativa', 'descartadas-cedo'],
      capacitacao: ['avaliacoes-com-evolucao', 'aplicacoes-praticas'],
    }
    for (const [cat, lista] of Object.entries(ids)) {
      for (const id of lista) {
        expect(achar(cat, id), id).toMatchObject({
          semFonte: true,
          atual: null,
          base: null,
          origem: 'businessmap',
        })
      }
    }
    expect(achar('eficiencia-engenharia', 'custo-por-faixa')?.unidade).toBe('reais')
  })
  it('nada por pessoa: nenhum campo de pessoa nas linhas', () => {
    const texto = JSON.stringify(r)
    expect(texto).not.toMatch(/pessoa|responsavel|nome/i)
  })
})

describe('ids das categorias do Placar', () => {
  it('cada id usado pela biblioteca existe na lista única de categorias do contrato (A1/A2 do review da L6b, F-ID1)', () => {
    // F-ID1: a lista única de ids vive no contrato; o servidor só a reexporta (`CATEGORIAS`).
    const ids: readonly string[] = CATEGORIAS_CAPACIDADE
    expect(ids).toContain('eficiencia-engenharia')
    for (const id of [
      CATEGORIA_EFICIENCIA,
      CATEGORIA_ADMINISTRATIVO,
      CATEGORIA_REGULATORIO_PLACAR,
    ]) {
      expect(ids).toContain(id)
    }
  })
})
