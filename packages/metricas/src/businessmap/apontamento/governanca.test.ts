import { governancaSchema } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { calcularGovernanca, type LinhaGovernanca } from './governanca'

const h = (
  categoria: string,
  segundos: number,
  iniciativaCardId: number | string | null = null,
): LinhaGovernanca => ({
  categoria,
  segundos,
  iniciativaCardId,
})
const linha = (r: ReturnType<typeof calcularGovernanca>, c: string) =>
  r.linhas.find((l) => l.categoria === c)

describe('governança x finalidade (GV-B1, G11 = A)', () => {
  const entrada = [
    h('evolucao-negocio', 3600, 501),
    h('evolucao-negocio', 1800, null),
    h('saude-tecnologica', 7200, 502),
    h('regulatorio', 900, null),
    h('consultoria', 3000, 501),
    h('administrativo', 600),
    h('nao-classificado', 120, 503),
  ]
  const r = calcularGovernanca(entrada)

  it('hora com iniciativaCardId cai em Projeto; sem ele fica só no Total', () => {
    expect(linha(r, 'evolucao-negocio')).toEqual({
      categoria: 'evolucao-negocio',
      projetoPpm: 3600,
      categoriaPropria: null,
      total: 5400,
    })
    expect(linha(r, 'regulatorio')?.projetoPpm).toBe(0)
    expect(linha(r, 'regulatorio')?.total).toBe(900)
  })

  it('iniciativaCardId vazio não conta como Projeto: fica só no Total', () => {
    const rv = calcularGovernanca([h('evolucao-negocio', 600, ''), h('evolucao-negocio', 300, 501)])
    expect(linha(rv, 'evolucao-negocio')).toEqual({
      categoria: 'evolucao-negocio',
      projetoPpm: 300,
      categoriaPropria: null,
      total: 900,
    })
  })

  it('categoria própria nunca tem Projeto, mesmo com raiz-projeto; finalidade nunca tem categoria própria', () => {
    expect(linha(r, 'consultoria')).toEqual({
      categoria: 'consultoria',
      projetoPpm: null,
      categoriaPropria: 3000,
      total: 3000,
    })
    for (const l of r.linhas) {
      if (l.projetoPpm !== null) expect(l.categoriaPropria).toBeNull()
      if (l.categoriaPropria !== null) expect(l.projetoPpm).toBeNull()
    }
  })

  it('não classificado só tem o Total, por último', () => {
    expect(r.linhas.at(-1)).toEqual({
      categoria: 'nao-classificado',
      projetoPpm: null,
      categoriaPropria: null,
      total: 120,
    })
  })

  it('Projeto + Própria <= Total por linha; a soma dos Totais é a da distribuição', () => {
    for (const l of r.linhas)
      expect((l.projetoPpm ?? 0) + (l.categoriaPropria ?? 0)).toBeLessThanOrEqual(l.total)
    expect(r.linhas.reduce((s, l) => s + l.total, 0)).toBe(
      entrada.reduce((s, l) => s + l.segundos, 0),
    )
  })

  it('semProjetoSegundos é a soma de total - projetoPpm nas finalidades', () => {
    // evolução 1800 + saúde 0 + eficiência 0 + regulatório 900; consultoria e administrativo não entram
    expect(r.semProjetoSegundos).toBe(2700)
  })

  it('a coluna do Unidesk é sempre semDado', () => {
    expect(r.colunaUnidesk).toEqual({ semDado: true })
    expect(calcularGovernanca([]).colunaUnidesk).toEqual({ semDado: true })
  })

  it('nenhuma linha sustentacao; a hora dela não entra na soma', () => {
    const c = calcularGovernanca([...entrada, h('sustentacao', 9999, 504)])
    expect(c.linhas.some((l) => l.categoria === 'sustentacao')).toBe(false)
    expect(c).toEqual(r)
  })

  it('sem horas: as nove linhas com zero, sem nulo onde o HTML mostra número, e semProjetoSegundos 0', () => {
    const v = calcularGovernanca([])
    expect(v.linhas).toHaveLength(9)
    expect(v.semProjetoSegundos).toBe(0)
    expect(v.linhas.every((l) => l.total === 0)).toBe(true)
  })

  it('categoria fora da tabela só tem o Total e a soma fecha', () => {
    const c = calcularGovernanca([h('outra', 60, 505)])
    expect(linha(c, 'outra')).toEqual({
      categoria: 'outra',
      projetoPpm: null,
      categoriaPropria: null,
      total: 60,
    })
  })

  it('a saída passa no governancaSchema do contrato', () => {
    expect(governancaSchema.safeParse(r).success).toBe(true)
    expect(governancaSchema.safeParse(calcularGovernanca([])).success).toBe(true)
  })
})
