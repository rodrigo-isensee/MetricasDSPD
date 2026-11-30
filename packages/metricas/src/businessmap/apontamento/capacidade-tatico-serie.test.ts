import { describe, expect, it } from 'vitest'
import { PARAMETROS_PLACAR_V1 } from '../../core/criterios'
import {
  calcularInvestimento,
  calcularSerieCapacidade,
  type LinhaInvestimento,
  type MesCapacidade,
  type TotaisCapacidade,
} from './index'

const J = 31680
const H = 3600

/** Total do time de um mês: `nominal` dias úteis de J, `apontadas` em dias de J, `extras` à parte. */
const totais = (dias: number, apontadasDias: number, extras = 0): TotaisCapacidade => {
  const nominal = dias * J
  const ausencia = Math.max(0, nominal - apontadasDias * J)
  const disponivel = nominal - ausencia
  const apontadas = disponivel + extras
  return {
    nominal,
    apontadas,
    extras,
    ausencia,
    disponivel,
    trabalhadas: disponivel + extras,
    disponibilidadePct: nominal === 0 ? null : (disponivel / nominal) * 100,
    indisponibilidadePct: nominal === 0 ? null : (ausencia / nominal) * 100,
    coberturaPct: nominal === 0 ? null : (Math.min(apontadas, nominal) / nominal) * 100,
    apontadasParaCobertura: Math.min(apontadas, nominal),
    apontadasForaDoRh: 0,
    diasNominais: dias,
    amostraPequena: dias >= 1 && dias < 20,
  }
}
const mes = (m: string, dias = 21, apontadasDias = 21, extras = 0): MesCapacidade => ({
  mes: m,
  totais: totais(dias, apontadasDias, extras),
})

describe('L2c base da capacidade (P1)', () => {
  it('base de 3 meses anteriores: média mensal, completa, o quarto não entra', () => {
    const r = calcularSerieCapacidade({
      meses: [
        mes('2026-07', 21, 21),
        mes('2026-08', 21, 21),
        mes('2026-09', 21, 14),
        mes('2026-10', 21, 7),
        mes('2026-11', 21, 21),
      ],
      mes: '2026-11',
    })
    expect(r.base?.mesesBase).toBe(3)
    expect(r.base?.baseIncompleta).toBe(false)
    expect(r.base?.mesesDaBase.map((m) => m.mes)).toEqual(['2026-10', '2026-09', '2026-08'])
    // disponibilidade 33,33; 66,67; 100 -> média 66,67
    expect(r.base?.disponibilidadePct).toBeCloseTo(66.6667, 3)
    expect(r.base?.indisponibilidadePct).toBeCloseTo(33.3333, 3)
    expect(r.base?.variacao.disponibilidadePp).toBe(33.3)
    expect(r.base?.variacao.indisponibilidadePp).toBe(-33.3)
  })

  it('baseIncompleta com menos de 3 meses; mês sem horas fica fora da base', () => {
    const r = calcularSerieCapacidade({
      meses: [
        mes('2026-08', 21, 0),
        mes('2026-09', 21, 21),
        mes('2026-10', 21, 21),
        mes('2026-11'),
      ],
      mes: '2026-11',
    })
    expect(r.base?.mesesBase).toBe(2)
    expect(r.base?.baseIncompleta).toBe(true)
    expect(r.base?.mesesDaBase.map((m) => m.mes)).toEqual(['2026-10', '2026-09'])
  })

  it('sem mês anterior com horas: base nula, sem variação inventada', () => {
    const r = calcularSerieCapacidade({ meses: [mes('2026-11')], mes: '2026-11' })
    expect(r.base).toBeNull()
    expect(r.serie).toHaveLength(1)
  })

  it('a variação de trabalhadas tem sinal (mês menos base, em segundos)', () => {
    const queda = calcularSerieCapacidade({
      meses: [mes('2026-10', 20, 20, 2 * H), mes('2026-11', 20, 10)],
      mes: '2026-11',
    })
    // base: 20*J + 2h ; mês: 10*J
    expect(queda.base?.trabalhadas).toBe(20 * J + 2 * H)
    expect(queda.base?.variacao.trabalhadas).toBe(10 * J - (20 * J + 2 * H))
    expect(queda.base?.variacao.trabalhadas).toBeLessThan(0)
    const alta = calcularSerieCapacidade({
      meses: [mes('2026-10', 20, 10), mes('2026-11', 20, 20, H)],
      mes: '2026-11',
    })
    expect(alta.base?.variacao.trabalhadas).toBe(10 * J + H)
  })

  it('trabalhadas da base é inteiro (média arredondada)', () => {
    const r = calcularSerieCapacidade({
      meses: [mes('2026-09', 20, 20, 1), mes('2026-10', 20, 20, 2), mes('2026-11')],
      mes: '2026-11',
    })
    expect(Number.isInteger(r.base?.trabalhadas)).toBe(true)
    expect(r.base?.trabalhadas).toBe(20 * J + 2) // média 1,5 arredonda para 2
  })

  it('percentual null com nominal 0: fora da média, e a variação sai null', () => {
    const r = calcularSerieCapacidade({
      meses: [
        { mes: '2026-09', totais: { ...totais(0, 0), apontadas: 100, disponivel: 0 } },
        mes('2026-10', 20, 10),
        mes('2026-11', 20, 20),
      ],
      mes: '2026-11',
    })
    // setembro tem horas mas nominal 0: entra na base, sem percentual; a média é só a de outubro
    expect(r.base?.mesesBase).toBe(2)
    expect(r.base?.disponibilidadePct).toBe(50)
    const sem = calcularSerieCapacidade({
      meses: [
        mes('2026-10', 20, 10),
        { mes: '2026-11', totais: { ...totais(0, 0), apontadas: 5 } },
      ],
      mes: '2026-11',
    })
    expect(sem.base?.variacao.disponibilidadePp).toBeNull()
    expect(sem.base?.variacao.coberturaPp).toBeNull()
    expect(sem.serie[1]?.disponibilidadePct).toBeNull()
  })

  it('mês parcial marcado na base e na série; amostra pequena em dias úteis (G10)', () => {
    const r = calcularSerieCapacidade({
      meses: [mes('2026-09', 21, 21), mes('2026-10', 12, 12), mes('2026-11', 21, 21)],
      mes: '2026-11',
      mesesParciais: ['2026-10'],
    })
    expect(r.base?.mesesDaBase).toEqual([
      { mes: '2026-10', parcial: true },
      { mes: '2026-09', parcial: false },
    ])
    expect(r.base?.amostraPequena).toBe(true) // outubro com 12 dias nominais
    expect(r.serie.map((p) => [p.mes, p.parcial, p.amostraPequena])).toEqual([
      ['2026-09', false, false],
      ['2026-10', true, true],
      ['2026-11', false, false],
    ])
  })

  it('sem mês pequeno, a base não leva o aviso; só o mês escolhido pequeno também avisa', () => {
    const ok = calcularSerieCapacidade({
      meses: [mes('2026-10'), mes('2026-11')],
      mes: '2026-11',
    })
    expect(ok.base?.amostraPequena).toBe(false)
    const pequeno = calcularSerieCapacidade({
      meses: [mes('2026-10'), mes('2026-11', 5, 5)],
      mes: '2026-11',
    })
    expect(pequeno.base?.amostraPequena).toBe(true)
  })

  it('mesesBaseMax vem da versão: 1 usa só o mês anterior', () => {
    const r = calcularSerieCapacidade({
      meses: [mes('2026-09'), mes('2026-10'), mes('2026-11')],
      mes: '2026-11',
      parametros: { ...PARAMETROS_PLACAR_V1, mesesBaseMax: 1 },
    })
    expect(r.base?.mesesBase).toBe(1)
    expect(r.base?.baseIncompleta).toBe(false)
  })
})

describe('L2c série mensal (P2)', () => {
  it('vai do primeiro mês com horas até o mês escolhido, em ordem; depois do escolhido fica fora', () => {
    const r = calcularSerieCapacidade({
      meses: [
        mes('2026-11'),
        mes('2026-08', 21, 0),
        mes('2026-10'),
        mes('2026-09'),
        mes('2026-12'),
      ],
      mes: '2026-11',
    })
    expect(r.serie.map((p) => p.mes)).toEqual(['2026-09', '2026-10', '2026-11'])
    expect(r.serie[0]).toEqual({
      mes: '2026-09',
      parcial: false,
      disponibilidadePct: 100,
      coberturaPct: 100,
      diasNominais: 21,
      amostraPequena: false,
    })
  })

  it('mês escolhido fora da entrada, repetido ou inválido falha alto', () => {
    expect(() => calcularSerieCapacidade({ meses: [mes('2026-10')], mes: '2026-11' })).toThrow()
    expect(() =>
      calcularSerieCapacidade({ meses: [mes('2026-11'), mes('2026-11')], mes: '2026-11' }),
    ).toThrow(/repetido/)
    expect(() => calcularSerieCapacidade({ meses: [mes('2026-11')], mes: '2026-13' })).toThrow()
  })

  it('nenhum mês com horas: série vazia e base nula', () => {
    const r = calcularSerieCapacidade({
      meses: [mes('2026-10', 21, 0), mes('2026-11', 21, 0)],
      mes: '2026-11',
    })
    expect(r).toEqual({ base: null, serie: [] })
  })

  it('base só com meses de nominal 0: percentuais da base null', () => {
    const semNominal = { ...totais(0, 0), apontadas: 3600 }
    const r = calcularSerieCapacidade({
      meses: [{ mes: '2026-10', totais: semNominal }, mes('2026-11')],
      mes: '2026-11',
    })
    expect(r.base?.mesesBase).toBe(1)
    expect(r.base?.disponibilidadePct).toBeNull()
    expect(r.base?.variacao.disponibilidadePp).toBeNull()
  })

  it('a série cruza a virada de ano', () => {
    const r = calcularSerieCapacidade({
      meses: [mes('2026-11'), mes('2026-12'), mes('2027-01')],
      mes: '2027-01',
    })
    expect(r.serie.map((p) => p.mes)).toEqual(['2026-11', '2026-12', '2027-01'])
    expect(r.base?.mesesDaBase.map((m) => m.mes)).toEqual(['2026-12', '2026-11'])
  })
})

describe('L2c regra única de base com o investimento (L5)', () => {
  const linhas = (m: string): LinhaInvestimento[] => [
    { mes: m, categoria: 'negocio', segundos: 100 * H, apontamentos: 30 },
  ]
  const caso = (comHoras: string[], escolhido: string) => {
    const inv = calcularInvestimento({
      linhas: comHoras.flatMap(linhas),
      categorias: ['negocio'],
      mes: escolhido,
      mesesParciais: ['2026-10'],
    })
    const cap = calcularSerieCapacidade({
      meses: comHoras.map((m) => mes(m)),
      mes: escolhido,
      mesesParciais: ['2026-10'],
    })
    return { inv, cap }
  }

  it.each([
    [['2026-07', '2026-08', '2026-09', '2026-10', '2026-11'], '2026-11'],
    [['2026-09', '2026-10', '2026-11'], '2026-11'],
    [['2026-06', '2026-10', '2026-11'], '2026-11'],
    [['2026-11'], '2026-11'],
    [['2026-09', '2026-11', '2026-12'], '2026-12'],
  ])('mesmos meses da base para %j em %s', (comHoras, escolhido) => {
    const { inv, cap } = caso(comHoras, escolhido)
    expect(cap.base?.mesesDaBase ?? []).toEqual(inv.mesesDaBase)
    expect(cap.base?.mesesBase ?? 0).toBe(inv.mesesBase)
    if (cap.base !== null) expect(cap.base.baseIncompleta).toBe(inv.baseIncompleta)
  })
})
