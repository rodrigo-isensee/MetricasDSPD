import { describe, expect, it } from 'vitest'
import { calcularGrupos, CATEGORIAS_DOS_GRUPOS, IDS_GRUPOS } from './grupos'
import { calcularInvestimento, NAO_CLASSIFICADO, type LinhaInvestimento } from './investimento'

const H = 3600
const CATS = [
  'evolucao-negocio',
  'saude-tecnologica',
  'eficiencia-engenharia',
  'regulatorio',
  'discovery',
  'consultoria',
  'capacitacao',
  'administrativo',
]

/** Mês com `n` apontamentos por categoria; as horas vêm em `horas` (categoria -> h). */
const mes = (m: string, horas: Record<string, number>, n = 30): LinhaInvestimento[] =>
  Object.entries(horas).map(([categoria, h]) => ({
    mes: m,
    categoria,
    segundos: h * H,
    apontamentos: n,
  }))

const base = {
  'evolucao-negocio': 20,
  'saude-tecnologica': 10,
  'eficiencia-engenharia': 10,
  regulatorio: 10,
  discovery: 10,
  consultoria: 10,
  capacitacao: 10,
  administrativo: 10,
  [NAO_CLASSIFICADO]: 10,
}

const grupo = (g: ReturnType<typeof calcularGrupos>['grupos'], id: string) =>
  g.find((x) => x.id === id)!

describe('L5b grupos de categoria (P3)', () => {
  const r = calcularInvestimento({
    linhas: [
      ...mes('2026-09', base),
      ...mes('2026-10', { ...base, 'evolucao-negocio': 30 }),
      ...mes('2026-11', { ...base, 'evolucao-negocio': 40, administrativo: 0 }),
    ],
    categorias: CATS,
    mes: '2026-11',
  })
  const { grupos, serie } = calcularGrupos(r)

  it('os quatro ids fixos saem uma vez cada, na ordem fixa, no mês e em cada ponto da série', () => {
    expect(grupos.map((g) => g.id)).toEqual([...IDS_GRUPOS])
    expect(serie.map((p) => p.mes)).toEqual(['2026-09', '2026-10', '2026-11'])
    for (const p of serie) expect(p.grupos.map((g) => g.id)).toEqual([...IDS_GRUPOS])
  })

  it('a soma dos grupos com valor é a soma das categorias deles no mesmo denominador', () => {
    const somaCategorias = (ids: readonly string[]) =>
      r.categorias.filter((c) => ids.includes(c.categoria)).reduce((s, c) => s + (c.pct ?? 0), 0)
    for (const id of IDS_GRUPOS) {
      if (id === 'sustentacao') continue
      expect(grupo(grupos, id).pct).toBeCloseTo(somaCategorias(CATEGORIAS_DOS_GRUPOS[id]), 9)
    }
    // mês de 11/2026: total 110 h, evolução e adequação = 70 h
    expect(grupo(grupos, 'evolucao-adequacao').pct).toBeCloseTo((70 / 110) * 100, 9)
    // com o não classificado fora de qualquer grupo, os grupos não somam 100%
    const total = grupos.reduce((s, g) => s + (g.pct ?? 0), 0)
    expect(total).toBeCloseTo(100 - (10 / 110) * 100, 9)
  })

  it('basePct é a soma das bases das categorias e a variação sai em pontos percentuais com uma casa', () => {
    const g = grupo(grupos, 'evolucao-adequacao')
    // base: set = 50/100 = 50%; out = 60/110
    expect(g.basePct).toBeCloseTo((50 + (60 / 110) * 100) / 2, 9)
    expect(g.variacaoPp).toBe(Math.round(((70 / 110) * 100 - (g.basePct as number)) * 10) / 10)
  })

  it('sustentacao sai com pct, basePct e variacaoPp nulos, nunca 0, no mês e na série', () => {
    expect(grupo(grupos, 'sustentacao')).toEqual({
      id: 'sustentacao',
      pct: null,
      basePct: null,
      variacaoPp: null,
      amostraPequena: false,
    })
    for (const p of serie) expect(grupo(p.grupos, 'sustentacao').pct).toBeNull()
  })

  it('grupo cujas categorias têm 0 h no mês sai com 0, não nulo; o ponto da série não leva base', () => {
    const g = grupo(grupos, 'capacitacao-administrativo')
    expect(g.pct).toBeCloseTo((10 / 110) * 100, 9)
    for (const p of serie)
      for (const x of p.grupos) {
        expect(x.basePct).toBeNull()
        expect(x.variacaoPp).toBeNull()
      }
    expect(grupo(serie[2]!.grupos, 'evolucao-adequacao').pct).toBeCloseTo(
      grupo(grupos, 'evolucao-adequacao').pct as number,
      9,
    )
  })

  it('sem base a variação é nula; mês sem horas dá pct nulo', () => {
    const sem = calcularGrupos(
      calcularInvestimento({ linhas: mes('2026-11', base), categorias: CATS, mes: '2026-11' }),
    )
    expect(grupo(sem.grupos, 'evolucao-adequacao').basePct).toBeNull()
    expect(grupo(sem.grupos, 'evolucao-adequacao').variacaoPp).toBeNull()
    const vazio = calcularGrupos(
      calcularInvestimento({ linhas: mes('2026-10', base), categorias: CATS, mes: '2026-11' }),
    )
    expect(grupo(vazio.grupos, 'evolucao-adequacao').pct).toBeNull()
    expect(grupo(vazio.grupos, 'evolucao-adequacao').variacaoPp).toBeNull()
  })

  it('amostra pequena (mês com 1 a 19 apontamentos) marca os grupos com valor e mantém o valor', () => {
    const pequeno = calcularGrupos(
      calcularInvestimento({
        linhas: mes('2026-11', base, 2),
        categorias: CATS,
        mes: '2026-11',
      }),
    )
    const g = grupo(pequeno.grupos, 'evolucao-adequacao')
    expect(g.amostraPequena).toBe(true)
    expect(g.pct).toBeCloseTo(50, 9)
    expect(grupo(pequeno.serie[0]!.grupos, 'evolucao-adequacao').amostraPequena).toBe(true)
    expect(grupo(pequeno.grupos, 'sustentacao').amostraPequena).toBe(false)
    expect(grupo(grupos, 'evolucao-adequacao').amostraPequena).toBe(false)
  })

  it('cada categoria de finalidade ou de grupo pertence a um único grupo', () => {
    const todas = Object.values(CATEGORIAS_DOS_GRUPOS).flat()
    expect(new Set(todas).size).toBe(todas.length)
    expect(todas).not.toContain(NAO_CLASSIFICADO)
    expect(todas).not.toContain('sustentacao')
  })
})
