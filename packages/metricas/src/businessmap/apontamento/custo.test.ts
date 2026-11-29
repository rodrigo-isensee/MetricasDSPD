import { describe, expect, it } from 'vitest'
import { VALOR_HORA_PADRAO_REAIS } from '../../core/criterios'
import { calcularCusto } from './custo'

const entregas = (n: number, segundos = 7200) =>
  Array.from({ length: n }, (_, i) => ({ cardId: i + 1, segundos }))

describe('custo em reais (K-914, E1.128)', () => {
  it('custo por entrega = horas x valor da hora, dividido pelas entregas', () => {
    const r = calcularCusto({
      valorHoraReais: VALOR_HORA_PADRAO_REAIS,
      entregas: entregas(20),
      administrativoSegundos: 0,
    })
    expect(r.porEntrega.horas).toBe(40)
    expect(r.porEntrega.totalReais).toBe(5600)
    expect(r.porEntrega.porEntregaReais).toBe(280)
    expect(r.porEntrega.amostraPequena).toBe(false)
    expect(r.porEntrega.aviso).toBeNull()
  })

  it('de 1 a 19 entregas sai com aviso e n', () => {
    const r = calcularCusto({
      valorHoraReais: 140,
      entregas: entregas(5),
      administrativoSegundos: 0,
    })
    expect(r.porEntrega.amostraPequena).toBe(true)
    expect(r.porEntrega.n).toBe(5)
    expect(r.porEntrega.aviso).toContain('5 entregas')
    expect(r.porEntrega.porEntregaReais).toBe(280)
  })

  it('sem entrega: sem dado, sem número', () => {
    const r = calcularCusto({ valorHoraReais: 140, entregas: [], administrativoSegundos: 0 })
    expect(r.porEntrega).toMatchObject({
      semDado: true,
      motivo: 'sem-entrega',
      porEntregaReais: null,
    })
  })

  it('sem valor da hora (nulo, zero, negativo ou NaN): nenhum custo sai', () => {
    for (const v of [null, 0, -1, Number.NaN]) {
      const r = calcularCusto({
        valorHoraReais: v,
        entregas: entregas(25),
        administrativoSegundos: 3600,
      })
      expect(r.valorHoraReais).toBeNull()
      expect(r.porEntrega).toMatchObject({
        semDado: true,
        motivo: 'sem-valor-da-hora',
        totalReais: null,
      })
      expect(r.administrativo).toMatchObject({ semDado: true, totalReais: null })
    }
  })

  it('administrativo = horas x valor da hora; zero hora dá R$ 0 com dado', () => {
    const a = calcularCusto({ valorHoraReais: 140, entregas: [], administrativoSegundos: 9000 })
    expect(a.administrativo).toEqual({ semDado: false, motivo: null, horas: 2.5, totalReais: 350 })
    const z = calcularCusto({ valorHoraReais: 140, entregas: [], administrativoSegundos: 0 })
    expect(z.administrativo.totalReais).toBe(0)
  })

  it('segundos negativos não abatem custo', () => {
    const r = calcularCusto({
      valorHoraReais: 100,
      entregas: [
        { cardId: 1, segundos: -3600 },
        { cardId: 2, segundos: 3600 },
      ],
      administrativoSegundos: -10,
    })
    expect(r.porEntrega.totalReais).toBe(100)
    expect(r.administrativo.totalReais).toBe(0)
  })

  it('faixa de tamanho: sem dado, o campo não existe no BusinessMap', () => {
    const r = calcularCusto({
      valorHoraReais: 140,
      entregas: entregas(30),
      administrativoSegundos: 0,
    })
    expect(r.porFaixa).toEqual({ semDado: true, motivo: 'sem-campo-de-tamanho', faixas: [] })
  })

  it('arredonda em centavos', () => {
    const r = calcularCusto({
      valorHoraReais: 140,
      entregas: [{ cardId: 1, segundos: 1 }],
      administrativoSegundos: 0,
    })
    expect(r.porEntrega.totalReais).toBe(0.04)
  })
})
