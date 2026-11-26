import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, diaDeIso, isoDeDia } from '../core/calendario'
import { calcularO10, calcularO12, listarCardsO10, listarCardsO12 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

/** K-620: a lista de cards sai da mesma seleção do cartão (o total e as faixas batem com o O10 e o O12). */
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const D0 = diaDeIso('2026-08-03') // segunda-feira
const util = (k: number) => isoDeDia(D0 + k + 2 * Math.floor(k / 5))
const em = (k: number, hora: string) => util(k) + 'T' + hora + '-03:00'
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)

const entregue = (
  id: string,
  k0: number,
  k1: number,
  extra: Partial<EspecCard> = {},
): EspecCard => ({
  id,
  criado: em(k0, '08:00'),
  trilha: trilhaSimples(em(k0, '08:00'), em(k0, '09:00'), em(k0, '10:00'), em(k1, '16:00')),
  ...extra,
})
const aberto = (id: string, k0: number, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: em(k0, '08:00'),
  trilha: [
    ['Aguardando priorização', em(k0, '08:00')],
    ['Pronto para desenvolver', em(k0, '09:00')],
    ['Em desenvolvimento', em(k0, '10:00')],
  ],
  ...extra,
})
const parado = (id: string, k0: number, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: em(k0, '08:00'),
  trilha: [['Aguardando priorização', em(k0, '08:00')]],
  ...extra,
})

describe('listarCardsO12', () => {
  const cards: EspecCard[] = [
    entregue('A-entregue-atrasado', 0, 3, { dataAcordada: em(1, '12:00') }),
    aberto('B-aberto-vencido', 0, { dataAcordada: em(0, '12:00') }),
    entregue('C-descartado', 0, 1, { dataAcordada: em(2, '12:00'), descarte: em(6, '12:00') }),
    entregue('D-no-prazo', 0, 1, { dataAcordada: em(5, '12:00') }),
    entregue('E-sem-acordo', 0, 3),
    entregue('F-subtarefa', 0, 3, { dataAcordada: em(1, '12:00'), subtarefa: true }),
  ]

  it('lista exatamente os vencidos do cartão, com a situação de cada um', () => {
    const ctx = ctxDe(cards)
    const lista = listarCardsO12(ctx, F)
    expect(lista.length).toBe(calcularO12(ctx, F).totais.vencidos)
    const porId = new Map(lista.map((i) => [i.cardId, i]))
    expect(porId.get('A-entregue-atrasado')?.situacao).toBe('entregue-com-atraso')
    expect(porId.get('B-aberto-vencido')?.situacao).toBe('aberto-vencido')
    expect(porId.get('C-descartado')?.situacao).toBe('descartado-apos-prazo')
    for (const fora of ['D-no-prazo', 'E-sem-acordo', 'F-subtarefa'])
      expect(porId.has(fora)).toBe(false)
  })

  it('traz data do acordo, mês e dias úteis de atraso positivos; ordena por atraso desc. e cardId', () => {
    const lista = listarCardsO12(ctxDe(cards), F)
    const b = lista.find((i) => i.cardId === 'B-aberto-vencido')
    expect(b?.dataAcordada).toBe(util(0))
    expect(b?.mesAcordo).toBe(util(0).slice(0, 7))
    expect(lista.every((i) => i.diasAtrasoUteis > 0)).toBe(true)
    for (let i = 1; i < lista.length; i++) {
      const x = lista[i - 1]
      const y = lista[i]
      expect(
        x &&
          y &&
          (x.diasAtrasoUteis > y.diasAtrasoUteis ||
            (x.diasAtrasoUteis === y.diasAtrasoUteis && x.cardId < y.cardId)),
      ).toBe(true)
    }
    // O aberto desde o primeiro dia útil é o mais atrasado (corre até hoje).
    expect(lista[0]?.cardId).toBe('B-aberto-vencido')
  })

  it('o atraso do entregue vai até a entrega e o do descartado até o descarte, não até hoje', () => {
    const lista = listarCardsO12(ctxDe(cards), F)
    const a = lista.find((i) => i.cardId === 'A-entregue-atrasado')
    const c = lista.find((i) => i.cardId === 'C-descartado')
    const b = lista.find((i) => i.cardId === 'B-aberto-vencido')
    expect(a?.diasAtrasoUteis).toBeLessThan(3)
    expect(c?.diasAtrasoUteis).toBeLessThan(5)
    expect(a?.diasAtrasoUteis).toBeLessThan(b?.diasAtrasoUteis ?? 0)
  })

  it('o corpo não tem pessoa, responsabilidade do atraso nem área solicitante', () => {
    const chaves = new Set(listarCardsO12(ctxDe(cards), F).flatMap((i) => Object.keys(i)))
    expect([...chaves].sort()).toEqual([
      'cardId',
      'dataAcordada',
      'diasAtrasoUteis',
      'mesAcordo',
      'quadroId',
      'situacao',
      'tipo',
      'titulo',
    ])
  })

  it('sem vencidos, lista vazia', () => {
    expect(
      listarCardsO12(ctxDe([entregue('X', 0, 1, { dataAcordada: em(5, '12:00') })]), F),
    ).toEqual([])
  })
})

describe('listarCardsO10', () => {
  const cards: EspecCard[] = [
    parado('P-velho', 0),
    parado('P-medio', 20),
    parado('P-novo', 40),
    parado('P-novo-b', 40),
    aberto('Q-iniciado', 0),
    entregue('R-entregue', 0, 2),
    parado('S-subtarefa', 0, { subtarefa: true }),
  ]

  it('lista o backlog da visão do time: o total é o time.n e a faixa de cada card é a do histograma', () => {
    const ctx = ctxDe(cards)
    const cartao = calcularO10(ctx, F)
    const lista = listarCardsO10(ctx, F)
    expect(lista.length).toBe(cartao.time.n)
    expect(lista.map((i) => i.cardId).sort()).toEqual(['P-medio', 'P-novo', 'P-novo-b', 'P-velho'])
    const faixas = new Map<string, number>()
    for (const i of lista) faixas.set(i.faixa, (faixas.get(i.faixa) ?? 0) + 1)
    expect(faixas.get('61-90')).toBe(1)
    expect(faixas.get('31-60')).toBe(1)
    expect(faixas.get('0-30')).toBe(2)
  })

  it('traz as duas idades, ordena por idade em dias corridos desc. e cardId, sem campo de pessoa', () => {
    const lista = listarCardsO10(ctxDe(cards), F)
    expect(lista.map((i) => i.cardId)).toEqual(['P-velho', 'P-medio', 'P-novo', 'P-novo-b'])
    const velho = lista[0]
    expect(velho?.idadeDiasCorridos).toBeGreaterThan(60)
    // Dias úteis < dias corridos (fins de semana não contam).
    expect(velho?.idadeDiasUteis).toBeLessThan(velho?.idadeDiasCorridos ?? 0)
    expect(velho?.idadeDiasUteis).toBeGreaterThan(0)
    const chaves = new Set(lista.flatMap((i) => Object.keys(i)))
    expect([...chaves].sort()).toEqual([
      'cardId',
      'faixa',
      'idadeDiasCorridos',
      'idadeDiasUteis',
      'quadroId',
      'tipo',
      'titulo',
    ])
  })

  it('a equipe filtra a lista como filtra o cartão', () => {
    const ctx = ctxDe([
      parado('A', 0, { equipe: 'Equipe A' }),
      parado('B', 0, { equipe: 'Equipe B' }),
    ])
    for (const equipe of ['equipe-a', 'equipe-b']) {
      const f = { ...F, equipe: [equipe] }
      expect(listarCardsO10(ctx, f).length).toBe(calcularO10(ctx, f).time.n)
    }
  })

  it('card entregue antes da data de referência sai da lista', () => {
    expect(listarCardsO10(ctxDe([entregue('E', 0, 1)]), F)).toEqual([])
  })
})
