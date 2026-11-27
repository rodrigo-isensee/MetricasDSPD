// QA do lote B2 (pedido 113, E18.180): oráculos das classes `calculo` e `capacidade`. Dado sintético, sem pessoa.
import { describe, expect, it } from 'vitest'
import { criarCalendario, diaDeIso } from '../../core/calendario'
import { PARAMETROS_CAPACIDADE_APONTAMENTO } from '../../core/criterios'
import {
  capacidadeDosDiasUteis,
  jornadaDaCapacidadeNoDia,
  regularidadeMensal,
  type DiaRegularidade,
} from './index'

const CAL = criarCalendario({ feriados: new Set(['2026-09-07']) })
const d = (data: string, segundos: number, ausencia = false): DiaRegularidade => ({
  data,
  segundos,
  ausencia,
})
const set = (dias: DiaRegularidade[], o: Record<string, unknown> = {}) =>
  regularidadeMensal({
    dias,
    calendario: CAL,
    janela: { de: '2026-09', ate: '2026-09' },
    inicioCarga: '2025-11-01',
    ultimaColetaOk: '2026-10-05',
    periodoAtivo: null,
    ...o,
  })[0]!

describe('qa.regularidade-b2.calculo', () => {
  it('8h47 (31620 s) e 8h49 (31740 s) completo; 8h46m59 abaixo; 8h49m01 acima, pelo mês inteiro', () => {
    const r = set([
      d('2026-09-01', 31619),
      d('2026-09-02', 31620),
      d('2026-09-03', 31680),
      d('2026-09-04', 31740),
      d('2026-09-08', 31741),
    ])
    expect(r.abaixo.dias).toBe(1)
    expect(r.completo.dias).toBe(3)
    expect(r.acima.dias).toBe(1)
    expect(r.sem.dias).toBe(16)
    expect(r.sem.dias + r.abaixo.dias + r.completo.dias + r.acima.dias).toBe(r.diasUteisNaConta)
    expect(r.diasUteisNaConta).toBe(21)
  })

  it('dia com 1 h de ausência sai inteiro, mesmo com 0 s; e ausência em fim de semana não vira dia fora da conta', () => {
    const r = set([
      d('2026-09-01', 3600, true),
      d('2026-09-02', 0, true),
      d('2026-09-05', 3600, true),
    ])
    expect(r.diasForaDaConta).toBe(2)
    expect(r.diasUteisNaConta).toBe(19)
    expect(r.abaixo.dias).toBe(0)
    expect(r.diasForaDosUteisComApontamento).toBe(1)
  })

  it('feriado e sábado com apontamento só na contagem própria; zero segundos não conta', () => {
    const r = set([d('2026-09-07', 31680), d('2026-09-05', 100), d('2026-09-06', 0)])
    expect(r.diasForaDosUteisComApontamento).toBe(2)
    expect(r.diasUteisNaConta).toBe(21)
    expect(r.sem.dias).toBe(21)
  })

  it('0 dias na conta: pct nulo e sem aviso; 1 e 19 avisam; 20 não', () => {
    const zero = set([], { periodoAtivo: { de: '2030-01-01', ate: '2030-01-02' } })
    expect(zero.diasUteisNaConta).toBe(0)
    expect([zero.sem.pct, zero.abaixo.pct, zero.completo.pct, zero.acima.pct]).toEqual([
      null,
      null,
      null,
      null,
    ])
    expect(zero.amostraPequena).toBe(false)
    expect(zero.estado).toBe('fechado')
    const um = set([d('2026-09-01', 31680)], {
      periodoAtivo: { de: '2026-09-01', ate: '2026-09-01' },
    })
    expect(um.diasUteisNaConta).toBe(1)
    expect(um.amostraPequena).toBe(true)
    expect(um.completo.pct).toBe(100)
    const dezenove = set([], { periodoAtivo: { de: '2026-09-02', ate: '2026-09-30' } })
    expect(dezenove.diasUteisNaConta).toBe(20)
    expect(dezenove.amostraPequena).toBe(false)
    const d19 = set([], { periodoAtivo: { de: '2026-09-03', ate: '2026-09-30' } })
    expect(d19.diasUteisNaConta).toBe(19)
    expect(d19.amostraPequena).toBe(true)
  })

  it('mês fechado, em andamento (coleta no meio) e sem dado (antes da carga e depois da coleta)', () => {
    const r = regularidadeMensal({
      dias: [],
      calendario: CAL,
      janela: { de: '2026-08', ate: '2026-11' },
      inicioCarga: '2026-09-01',
      ultimaColetaOk: '2026-10-15',
      periodoAtivo: null,
    })
    expect(r.map((m) => m.estado)).toEqual(['sem-dado', 'fechado', 'em-andamento', 'sem-dado'])
    expect(r[2]!.diasUteisNaConta).toBe(11)
  })

  it('carga que começa no dia 1 do mês não tira dia; começa no dia 2, tira o dia 1', () => {
    const a = set([], { inicioCarga: '2026-09-01' })
    const b = set([], { inicioCarga: '2026-09-02' })
    expect(a.diasUteisNaConta).toBe(21)
    expect(b.diasUteisNaConta).toBe(20)
    expect(b.diasForaDaConta).toBe(1)
  })
})

describe('qa.regularidade-b2.calculo (limites de cobertura)', () => {
  it('carga que começa no último dia do mês: o mês existe (fechado) com 1 dia na conta; no dia seguinte é sem-dado', () => {
    const r = set([], { inicioCarga: '2026-09-30' })
    expect(r.estado).toBe('fechado')
    expect(r.diasUteisNaConta).toBe(1)
    const s = set([], { inicioCarga: '2026-10-01' })
    expect(s.estado).toBe('sem-dado')
  })
  it('coleta no primeiro dia do mês: em andamento com 1 dia; no último dia do mês anterior, o mês é sem-dado', () => {
    const r = set([], { ultimaColetaOk: '2026-09-01' })
    expect(r.estado).toBe('em-andamento')
    expect(r.diasUteisNaConta).toBe(1)
    expect(set([], { ultimaColetaOk: '2026-08-31' }).estado).toBe('sem-dado')
  })
})

describe('qa.regularidade-b2.capacidade', () => {
  const corte = PARAMETROS_CAPACIDADE_APONTAMENTO.vigenteDesde
  const c = diaDeIso(corte)
  const CAL8 = criarCalendario({ feriados: new Set<string>() })
  it('2026-11-25 (quarta) já vale 31680; o dia anterior vale 8 h', () => {
    expect(jornadaDaCapacidadeNoDia('2026-11-24', CAL8)).toBe(28800)
    expect(jornadaDaCapacidadeNoDia(corte, CAL8)).toBe(31680)
    expect(capacidadeDosDiasUteis(c - 1, c - 1, CAL8)).toEqual({ dias: 1, segundos: 28800 })
    expect(capacidadeDosDiasUteis(c, c, CAL8)).toEqual({ dias: 1, segundos: 31680 })
  })
  it('período que cruza a data soma 8 h antes e 31680 s depois; intervalo invertido dá zero', () => {
    expect(capacidadeDosDiasUteis(c - 2, c + 1, CAL8)).toEqual({
      dias: 4,
      segundos: 2 * 28800 + 2 * 31680,
    })
    expect(capacidadeDosDiasUteis(c + 1, c, CAL8)).toEqual({ dias: 0, segundos: 0 })
  })
})
