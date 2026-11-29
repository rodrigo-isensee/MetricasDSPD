import { describe, expect, it } from 'vitest'
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import {
  calcularInvestimento,
  mesAnterior,
  NAO_CLASSIFICADO,
  type LinhaInvestimento,
} from './investimento'

const H = 3600
const CATS = ['negocio', 'sustentacao']
/** Mês com 100 h: `neg` horas em negocio, o resto em sustentação; 30 apontamentos por categoria (acima do piso de 20). */
const mes = (m: string, neg: number, sus = 100 - neg, nc = 0): LinhaInvestimento[] => [
  { mes: m, categoria: 'negocio', segundos: neg * H, apontamentos: 30 },
  { mes: m, categoria: 'sustentacao', segundos: sus * H, apontamentos: 30 },
  ...(nc > 0 ? [{ mes: m, categoria: NAO_CLASSIFICADO, segundos: nc * H, apontamentos: 30 }] : []),
]
const cat = (r: ReturnType<typeof calcularInvestimento>, c: string) =>
  r.categorias.find((x) => x.categoria === c)!

describe('L5 distribuição das horas por categoria', () => {
  it('base de 2 meses: mesesBase = 2 e a base é incompleta', () => {
    const r = calcularInvestimento({
      linhas: [...mes('2026-09', 40), ...mes('2026-10', 50), ...mes('2026-11', 60)],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(r.mesesBase).toBe(2)
    expect(r.baseIncompleta).toBe(true)
    expect(r.mesesDaBase.map((m) => m.mes)).toEqual(['2026-10', '2026-09'])
    expect(cat(r, 'negocio').basePct).toBeCloseTo(45)
    expect(cat(r, 'negocio').variacaoPp).toBe(15)
  })

  it('a janela da base vem da versão: mesesBaseMax 1 usa só o mês anterior (qa)', () => {
    const r = calcularInvestimento({
      linhas: [...mes('2026-09', 10), ...mes('2026-10', 40), ...mes('2026-11', 60)],
      categorias: CATS,
      mes: '2026-11',
      parametros: { ...PARAMETROS_PLACAR_V1, mesesBaseMax: 1 },
    })
    expect(r.mesesBase).toBe(1)
    expect(r.baseIncompleta).toBe(false)
    expect(cat(r, 'negocio').basePct).toBeCloseTo(40)
  })

  it('com 3 meses anteriores usa os 3 e a base é completa; o quarto não entra', () => {
    const r = calcularInvestimento({
      linhas: [
        ...mes('2026-07', 10),
        ...mes('2026-08', 40),
        ...mes('2026-09', 40),
        ...mes('2026-10', 40),
        ...mes('2026-11', 60),
      ],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(r.mesesBase).toBe(3)
    expect(r.baseIncompleta).toBe(false)
    expect(cat(r, 'negocio').basePct).toBeCloseTo(40)
  })

  it('mês sem horas não entra na base (não vira zero)', () => {
    const r = calcularInvestimento({
      linhas: [...mes('2026-08', 40), ...mes('2026-10', 40), ...mes('2026-11', 40)],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(r.mesesBase).toBe(2)
    expect(cat(r, 'negocio').basePct).toBeCloseTo(40)
  })

  it('sem mês anterior: sem base, variação nula e movimento sem-base', () => {
    const r = calcularInvestimento({ linhas: mes('2026-11', 60), categorias: CATS, mes: '2026-11' })
    expect(r.mesesBase).toBe(0)
    expect(cat(r, 'negocio').basePct).toBeNull()
    expect(cat(r, 'negocio').variacaoPp).toBeNull()
    expect(cat(r, 'negocio').movimento).toBe('sem-base')
  })

  it('percentual das horas e horas por categoria (segundos inteiros)', () => {
    const r = calcularInvestimento({ linhas: mes('2026-11', 60), categorias: CATS, mes: '2026-11' })
    expect(cat(r, 'negocio')).toMatchObject({ segundos: 60 * H, horas: 60, pct: 60 })
    expect(cat(r, 'negocio').participacao).toMatchObject({ status: 'ok', n: 60 })
    expect(r.total).toEqual({ segundos: 100 * H, horas: 100, apontamentos: 60 })
  })

  it('movimento do esforço pelo limiar da versão (0,5 p.p.)', () => {
    const base = mes('2026-10', 50)
    const mov = (neg: number) =>
      cat(
        calcularInvestimento({
          linhas: [...base, ...mes('2026-11', neg)],
          categorias: CATS,
          mes: '2026-11',
        }),
        'negocio',
      ).movimento
    expect(mov(50.4)).toBe('estavel')
    expect(mov(50.5)).toBe('alta')
    expect(mov(49.5)).toBe('queda')
  })

  it('o limiar vem da versão: parâmetros diferentes mudam o resultado, sem mudar o código', () => {
    const linhas = [...mes('2026-10', 50), ...mes('2026-11', 52)]
    const largo: ParametrosPlacar = { ...PARAMETROS_PLACAR_V1, limiarEsforcoPontosPercentuais: 3 }
    const padrao = calcularInvestimento({ linhas, categorias: CATS, mes: '2026-11' })
    const outra = calcularInvestimento({
      linhas,
      categorias: CATS,
      mes: '2026-11',
      parametros: largo,
    })
    expect(cat(padrao, 'negocio').movimento).toBe('alta')
    expect(cat(outra, 'negocio').movimento).toBe('estavel')
  })

  it('nao-classificado é faixa própria, sempre por último, mesmo sem horas', () => {
    const com = calcularInvestimento({
      linhas: mes('2026-11', 50, 40, 10),
      categorias: [NAO_CLASSIFICADO, ...CATS],
      mes: '2026-11',
    })
    expect(com.categorias.map((c) => c.categoria)).toEqual([
      'negocio',
      'sustentacao',
      NAO_CLASSIFICADO,
    ])
    expect(cat(com, NAO_CLASSIFICADO)).toMatchObject({ segundos: 10 * H, pct: 10 })
    const sem = calcularInvestimento({
      linhas: mes('2026-11', 50),
      categorias: CATS,
      mes: '2026-11',
    })
    expect(cat(sem, NAO_CLASSIFICADO)).toMatchObject({ segundos: 0, pct: 0 })
  })

  it('categoria que só aparece nas linhas não se perde: entra antes do nao-classificado', () => {
    const r = calcularInvestimento({
      linhas: [{ mes: '2026-11', categoria: 'zeta', segundos: H, apontamentos: 25 }],
      categorias: ['negocio'],
      mes: '2026-11',
    })
    expect(r.categorias.map((c) => c.categoria)).toEqual(['negocio', 'zeta', NAO_CLASSIFICADO])
  })

  it('marca o mês parcial no atual, na base e na série', () => {
    const r = calcularInvestimento({
      linhas: [...mes('2026-10', 50), ...mes('2026-11', 60)],
      categorias: CATS,
      mes: '2026-11',
      mesesParciais: ['2026-11', '2026-10'],
    })
    expect(r.parcial).toBe(true)
    expect(r.mesesDaBase).toEqual([{ mes: '2026-10', parcial: true }])
    expect(r.serie.map((s) => [s.mes, s.parcial])).toEqual([
      ['2026-10', true],
      ['2026-11', true],
    ])
  })

  it('a série vai até o mês escolhido, em ordem, e ignora meses depois dele', () => {
    const r = calcularInvestimento({
      linhas: [...mes('2026-12', 70), ...mes('2026-10', 50), ...mes('2026-11', 60)],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(r.serie.map((s) => s.mes)).toEqual(['2026-10', '2026-11'])
    expect(r.serie[1]?.categorias[0]).toEqual({
      categoria: 'negocio',
      segundos: 60 * H,
      pct: 60,
      amostraPequena: false,
    })
  })

  it('mês escolhido sem horas: zeros e sem percentual', () => {
    const r = calcularInvestimento({ linhas: mes('2026-10', 50), categorias: CATS, mes: '2026-11' })
    expect(r.total.segundos).toBe(0)
    expect(cat(r, 'negocio').pct).toBeNull()
    expect(cat(r, 'negocio').variacaoPp).toBeNull()
  })

  it('amostra pequena (menos de 20 apontamentos): percentual sai com status insuficiente e n', () => {
    const r = calcularInvestimento({
      linhas: [{ mes: '2026-11', categoria: 'negocio', segundos: H, apontamentos: 5 }],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(cat(r, 'negocio').participacao).toMatchObject({ status: 'insuficiente', n: 5, pct: 100 })
  })

  it('marca de amostra pequena na fronteira 19 e 20 no pct, na variação e na série (QA A1, review A2)', () => {
    const linhas = (m: string, n: number): LinhaInvestimento[] => [
      { mes: m, categoria: 'negocio', segundos: 60 * H, apontamentos: n },
      { mes: m, categoria: 'sustentacao', segundos: 40 * H, apontamentos: 0 },
    ]
    const pequeno = calcularInvestimento({
      linhas: [...linhas('2026-10', 30), ...linhas('2026-11', 19)],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(cat(pequeno, 'negocio')).toMatchObject({
      amostraPequena: true,
      baseAmostraPequena: false,
    })
    expect(pequeno.serie.map((m) => m.amostraPequena)).toEqual([false, true])
    expect(pequeno.serie[1]!.categorias[0]).toMatchObject({ pct: 60, amostraPequena: true })
    const cheio = calcularInvestimento({
      linhas: [...linhas('2026-10', 19), ...linhas('2026-11', 20)],
      categorias: CATS,
      mes: '2026-11',
    })
    expect(cat(cheio, 'negocio')).toMatchObject({ amostraPequena: false, baseAmostraPequena: true })
    expect(cheio.serie.map((m) => m.amostraPequena)).toEqual([true, false])
    const vazio = calcularInvestimento({ linhas: [], categorias: CATS, mes: '2026-11' })
    expect(cat(vazio, 'negocio').amostraPequena).toBe(false)
  })

  it('atravessa o ano e recusa mês inválido', () => {
    expect(mesAnterior('2026-01', 1)).toBe('2025-12')
    expect(mesAnterior('2026-03', 3)).toBe('2025-12')
    expect(() => mesAnterior('2026-13', 1)).toThrow('Mês inválido')
    expect(() =>
      calcularInvestimento({
        linhas: [{ mes: 'x', categoria: 'a', segundos: 1, apontamentos: 1 }],
        categorias: [],
        mes: '2026-11',
      }),
    ).toThrow('Mês inválido')
  })
})
