import { describe, expect, it } from 'vitest'
import { criarCalendario } from '../../core/calendario'
import { calcularCapacidadeTatico, type PessoaCapacidadeEntrada, type VigenciaRh } from './index'

const H = 3600
const J = 31680
const CAL = criarCalendario({ feriados: new Set(['2026-09-07']) }) // segunda
const A = 'p1' as PessoaCapacidadeEntrada['pessoaRef']
const B = 'p2' as PessoaCapacidadeEntrada['pessoaRef']
const aberta: VigenciaRh[] = [{ de: '2020-01-01', ate: null }]

/** Um dia só: devolve o dia calculado da pessoa. */
const umDia = (
  data: string,
  segundos: number | null,
  vigencias: VigenciaRh[] = aberta,
  parametros?: Parameters<typeof calcularCapacidadeTatico>[0]['parametros'],
) => {
  const r = calcularCapacidadeTatico({
    pessoas: [
      {
        pessoaRef: A,
        dias: segundos === null ? [] : [{ data, segundos }],
        vigencias,
      },
    ],
    calendario: CAL,
    periodo: { de: data, ate: data },
    ...(parametros === undefined ? {} : { parametros }),
  })
  return r.porPessoa[0]!.dias[0]!
}

describe('capacidade tática por pessoa e dia', () => {
  it('dia útil com 10 h: 1 h 12 de extra e 0 de ausência', () => {
    const d = umDia('2026-09-08', 10 * H)
    expect(d.extras).toBe(4320)
    expect(d.ausencia).toBe(0)
    expect(d.nominal).toBe(J)
    expect(d.disponivel).toBe(J)
  })
  it('dia útil com 5 h: 3 h 48 de ausência e 0 de extra', () => {
    const d = umDia('2026-09-08', 5 * H)
    expect(d.ausencia).toBe(13680)
    expect(d.extras).toBe(0)
    expect(d.disponivel).toBe(J - 13680)
  })
  it('dia útil sem apontamento: 8 h 48 de ausência', () => {
    const d = umDia('2026-09-08', null)
    expect(d.ausencia).toBe(J)
    expect(d.disponivel).toBe(0)
  })
  it('exatamente 8 h 48: nem extra nem ausência', () => {
    const d = umDia('2026-09-08', J)
    expect([d.extras, d.ausencia]).toEqual([0, 0])
  })
  it('fronteiras J-1 e J+1: 1 s de ausência e 1 s de extra', () => {
    const menos = umDia('2026-09-08', J - 1) // 31.679
    expect([menos.extras, menos.ausencia, menos.disponivel]).toEqual([0, 1, J - 1])
    const mais = umDia('2026-09-08', J + 1) // 31.681
    expect([mais.extras, mais.ausencia, mais.disponivel]).toEqual([1, 0, J])
  })
  it('feriado com 3 h: 3 h de extra, nominal 0, 0 de ausência', () => {
    const d = umDia('2026-09-07', 3 * H)
    expect([d.extras, d.ausencia, d.nominal]).toEqual([3 * H, 0, 0])
  })
  it('fim de semana sem apontamento: tudo zero', () => {
    const d = umDia('2026-09-12', null)
    expect([d.extras, d.ausencia, d.nominal, d.disponivel]).toEqual([0, 0, 0, 0])
  })
  it('dia fora da vigência no RH: nominal, extras e ausência 0', () => {
    const d = umDia('2026-09-08', 10 * H, [{ de: '2026-09-09', ate: null }])
    expect([d.nominal, d.extras, d.ausencia, d.apontadas]).toEqual([0, 0, 0, 10 * H])
    const depois = umDia('2026-09-08', null, [{ de: '2026-01-01', ate: '2026-09-07' }])
    expect([depois.nominal, depois.ausencia]).toEqual([0, 0])
  })
  it('vigência inclusiva nas duas pontas', () => {
    const v = [{ de: '2026-09-08', ate: '2026-09-08' }]
    expect(umDia('2026-09-08', null, v).nominal).toBe(J)
  })
  it('duas entradas na mesma data somam os segundos', () => {
    const r = calcularCapacidadeTatico({
      pessoas: [
        {
          pessoaRef: A,
          dias: [
            { data: '2026-09-08', segundos: 5 * H },
            { data: '2026-09-08', segundos: 5 * H },
          ],
          vigencias: aberta,
        },
      ],
      calendario: CAL,
      periodo: { de: '2026-09-08', ate: '2026-09-08' },
    })
    expect(r.porPessoa[0]!.dias[0]!.extras).toBe(4320)
  })
})

describe('totais, percentuais e time', () => {
  const entrada = {
    pessoas: [
      {
        pessoaRef: A,
        dias: [
          { data: '2026-09-08', segundos: 10 * H },
          { data: '2026-09-09', segundos: 5 * H },
          { data: '2026-09-07', segundos: 3 * H },
        ],
        vigencias: aberta,
      },
      { pessoaRef: B, dias: [{ data: '2026-09-08', segundos: J }], vigencias: aberta },
    ],
    calendario: CAL,
    periodo: { de: '2026-09-07', ate: '2026-09-09' },
  }
  const r = calcularCapacidadeTatico(entrada)
  it('totais da pessoa e percentuais', () => {
    const t = r.porPessoa[0]!.total
    // A: 2 dias úteis nominais; 09/09 com 5 h; 08/09 com 10 h; 10/09 não está no período
    expect(t.nominal).toBe(2 * J)
    expect(t.ausencia).toBe(13680)
    expect(t.extras).toBe(4320 + 3 * H)
    expect(t.disponivel).toBe(t.nominal - t.ausencia)
    expect(t.disponibilidadePct).toBeCloseTo((t.disponivel / t.nominal) * 100, 9)
    expect(t.indisponibilidadePct).toBeCloseTo((t.ausencia / t.nominal) * 100, 9)
  })
  it('o total do time é a soma das pessoas, com % refeito sobre a soma', () => {
    const soma = (k: 'nominal' | 'apontadas' | 'extras' | 'ausencia' | 'disponivel') =>
      r.porPessoa.reduce((s, p) => s + p.total[k], 0)
    for (const k of ['nominal', 'apontadas', 'extras', 'ausencia', 'disponivel'] as const)
      expect(r.time[k]).toBe(soma(k))
    expect(r.time.disponibilidadePct).toBeCloseTo((r.time.disponivel / r.time.nominal) * 100, 9)
    expect(r.time.diasNominais).toBe(4)
  })
  it('nominal 0 não divide: percentuais nulos', () => {
    const v = calcularCapacidadeTatico({
      ...entrada,
      pessoas: [{ pessoaRef: A, dias: [], vigencias: [] }],
    })
    expect(v.time.disponibilidadePct).toBeNull()
    expect(v.time.indisponibilidadePct).toBeNull()
    expect(v.time.coberturaPct).toBeNull()
    expect(v.time.amostraPequena).toBe(false)
  })
  it('amostra pequena: 1 a 19 dias nominais sai com o aviso, 20 não', () => {
    const mes = (ate: string) =>
      calcularCapacidadeTatico({
        pessoas: [{ pessoaRef: A, dias: [], vigencias: aberta }],
        calendario: criarCalendario(),
        periodo: { de: '2026-10-01', ate },
      }).time
    expect(mes('2026-10-01').amostraPequena).toBe(true)
    expect(mes('2026-10-28').diasNominais).toBe(19)
    expect(mes('2026-10-28').amostraPequena).toBe(true)
    expect(mes('2026-10-29').diasNominais).toBe(20)
    expect(mes('2026-10-29').amostraPequena).toBe(false)
  })
})

describe('cobertura (Q-C) com o teto diário como parâmetro', () => {
  const base = {
    pessoas: [
      {
        pessoaRef: A,
        dias: [
          { data: '2026-09-08', segundos: 10 * H },
          { data: '2026-09-09', segundos: 5 * H },
        ],
        vigencias: aberta,
      },
    ],
    calendario: CAL,
    periodo: { de: '2026-09-08', ate: '2026-09-09' },
  }
  it('sem teto: apontadas inteiras sobre o nominal', () => {
    const t = calcularCapacidadeTatico(base).time
    expect(t.apontadasParaCobertura).toBe(15 * H)
    expect(t.coberturaPct).toBeCloseTo((15 * H * 100) / (2 * J), 9)
  })
  it('com teto de 8 h 48: espelho da ausência (cobertura = disponibilidade)', () => {
    const t = calcularCapacidadeTatico({
      ...base,
      parametros: { tetoApontadasPorDiaSegundos: J },
    }).time
    expect(t.apontadasParaCobertura).toBe(J + 5 * H)
    expect(t.coberturaPct).toBeCloseTo(t.disponibilidadePct!, 9)
    expect(t.apontadas).toBe(15 * H)
  })
  it('o teto não mexe em extras nem ausência', () => {
    const a = calcularCapacidadeTatico(base).time
    const b = calcularCapacidadeTatico({
      ...base,
      parametros: { tetoApontadasPorDiaSegundos: H },
    }).time
    expect([b.extras, b.ausencia]).toEqual([a.extras, a.ausencia])
  })
})
