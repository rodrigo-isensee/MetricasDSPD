// QA do K-592 L4a (brief E10.51): fronteiras 0/1/19/20, base real x semeada, O21 e T13 pelo valor do L2.
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo, TipoCard } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, diaDeIso, instanteDeIso, isoDeDia } from '../core/calendario'
import {
  calcularE7,
  calcularO21,
  calcularT11,
  calcularT13,
  calcularT8,
  EXTENSAO_TAMBEM_BM_VAZIA,
  type ExtensaoTambemBM,
  type VinculoPredecessor,
} from './index'
import { EXTENSAO_BM_VAZIA, type ExtensaoBM, type Sprint, type SprintCard } from './extensao'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const F12M: FiltrosFluxo = { ...F, periodo: { tipo: '12m' } }
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)

const entregue = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-09-01T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-09-01T08:00:00-03:00',
    '2026-09-02T08:00:00-03:00',
    '2026-09-03T08:00:00-03:00',
    '2026-09-30T10:00:00-03:00',
  ),
  ...extra,
})
const varios = (n: number, p: string, extra: Partial<EspecCard> = {}) =>
  Array.from({ length: n }, (_, i) => entregue(`${p}${i}`, extra))

describe('K-592 L4a QA: E7 por sistema (fronteiras 0, 1, 19, 20)', () => {
  it.each([
    [1, true],
    [19, true],
    [20, false],
  ])(
    'sistema com %i entregas: irmão = %s; o campo velho segue null abaixo de 20',
    (n, temIrmao) => {
      const outro = varios(40, 'o', { sistema: 'Fluig' })
      const r = calcularE7(ctxDe([...varios(n, 'p', { sistema: 'Protheus' }), ...outro]), F)
      expect(SCHEMAS_RESULTADO.E7.safeParse(r).success).toBe(true)
      const s = r.sistemas.find((x) => x.sistema === 'Protheus')!
      if (temIrmao) {
        expect(s.participacao).toBeNull()
        expect(s.participacaoAmostraPequena?.n).toBe(n)
        expect(s.participacaoAmostraPequena?.valor).toMatchObject({ k: n, n: n + 40 })
        expect(s.participacaoAmostraPequena?.valor.pct).toBeCloseTo((n / (n + 40)) * 100, 9)
      } else {
        expect(s).not.toHaveProperty('participacaoAmostraPequena')
        expect(s.participacao).not.toBeNull()
      }
    },
  )

  it('n=0: sistema sem entrega não aparece; sem nenhuma entrega, lista vazia', () => {
    const r = calcularE7(ctxDe([]), F)
    expect(r.sistemas).toEqual([])
    expect(JSON.stringify(r)).not.toContain('AmostraPequena')
  })

  it('o irmão é por sistema: um com 19 e outro com 20 não se contaminam', () => {
    const r = calcularE7(
      ctxDe([
        ...varios(19, 'a', { sistema: 'Protheus' }),
        ...varios(20, 'b', { sistema: 'Fluig' }),
      ]),
      F,
    )
    expect(r.sistemas.find((x) => x.sistema === 'Protheus')?.participacaoAmostraPequena?.n).toBe(19)
    expect(r.sistemas.find((x) => x.sistema === 'Fluig')).not.toHaveProperty(
      'participacaoAmostraPequena',
    )
  })
})

describe('K-592 L4a QA: T11 (fronteiras 0, 1, 19, 20; real x semeada)', () => {
  const entrada = (iso: string, extra: object = {}) => ({
    criado_em: instanteDeIso(`${iso}T10:00:00-03:00`, CALENDARIO_PADRAO),
    tipo: 'Melhoria' as TipoCard,
    equipe: 'Equipe A',
    sistema: 'Protheus',
    ...extra,
  })
  const ext = (n: number, dadoReal: boolean): ExtensaoTambemBM => ({
    ...EXTENSAO_TAMBEM_BM_VAZIA,
    entradasSazonais: Array.from({ length: n }, (_, i) =>
      entrada(`2026-03-${String((i % 27) + 1).padStart(2, '0')}`),
    ),
    dadoReal,
  })
  const ctx = () => ctxDe([])

  it.each([
    [1, true],
    [19, true],
    [20, false],
    [0, false],
  ])('base real com %i demandas: irmãos = %s', (n, tem) => {
    const r = calcularT11(ctx(), F, ext(n, true))
    expect(SCHEMAS_RESULTADO.T11.safeParse(r).success).toBe(true)
    if (tem) {
      expect(r.mediaMensalAmostraPequena?.n).toBe(n)
      expect(r.anosAmostraPequena?.n).toBe(n)
      expect(r.mediaMensal).toBeNull()
      expect(r.anos).toEqual([])
      const marco = r.anosAmostraPequena?.valor
        .find((a) => a.ano === 2026)
        ?.meses.find((m) => m.mes === 3)
      expect(marco?.entradas).toBe(n)
      expect(r.mediaMensalAmostraPequena?.valor).not.toBeNull()
    } else {
      expect(r).not.toHaveProperty('anosAmostraPequena')
      expect(r).not.toHaveProperty('mediaMensalAmostraPequena')
    }
  })

  it('base semeada (sem dadoReal) com 5 demandas: publica como antes e não traz irmão', () => {
    const r = calcularT11(ctx(), F, ext(5, false))
    expect(r.anos.length).toBeGreaterThan(0)
    expect(r.mediaMensal).not.toBeNull()
    expect(r).not.toHaveProperty('anosAmostraPequena')
    expect(r).not.toHaveProperty('mediaMensalAmostraPequena')
  })

  it('o n do irmão é o depois dos filtros: 25 demandas, filtro deixa 5 -> irmão com n=5', () => {
    const e = ext(25, true)
    e.entradasSazonais = e.entradasSazonais.map((x, i) =>
      i < 5 ? x : { ...x, equipe: 'Equipe B' },
    )
    const r = calcularT11(ctx(), { ...F, equipe: ['equipe-a'] }, e)
    expect(r.anosAmostraPequena?.n).toBe(5)
    expect(r.base.n).toBe(5)
  })
})

describe('K-592 L4a QA: T8 (fronteiras 0, 1, 19, 20; real x semeada; conta do agregado)', () => {
  const SEGUNDA = diaDeIso('2026-03-02')
  const sprint = (i: number): Sprint => ({
    sprint_id: `S${i}`,
    nome: `Sprint S${i}`,
    inicio: isoDeDia(SEGUNDA + 7 * i),
    fim: isoDeDia(SEGUNDA + 7 * i + 4),
  })
  const card = (id: string, criado: string, ent: string | null): EspecCard => ({
    id,
    criado,
    trilha: [
      ['Aguardando priorização', criado],
      ...(ent === null
        ? []
        : ([
            ['Pronto para desenvolver', criado],
            ['Em desenvolvimento', criado],
            ['Entregue', ent],
          ] as [string, string][])),
    ],
  })
  /** cada sprint: 1 planejado entregue; as `naoPlan` primeiras têm um 2º filho criado dentro da sprint (não planejado). */
  function mundo(n: number, naoPlan = 0, real = true) {
    const sprints: Sprint[] = []
    const cards: EspecCard[] = []
    const vinc: SprintCard[] = []
    for (let i = 0; i < n; i++) {
      sprints.push(sprint(i))
      cards.push(
        card(
          `C${i}`,
          `${isoDeDia(SEGUNDA + 7 * i - 3)}T09:00-03:00`,
          `${isoDeDia(SEGUNDA + 7 * i + 2)}T10:00-03:00`,
        ),
      )
      vinc.push({ card_id: `C${i}`, sprint_id: `S${i}`, ligado_em: null })
      if (i < naoPlan) {
        cards.push(card(`N${i}`, `${isoDeDia(SEGUNDA + 7 * i + 1)}T09:00-03:00`, null))
        vinc.push({ card_id: `N${i}`, sprint_id: `S${i}`, ligado_em: null })
      }
    }
    const ext: ExtensaoBM = {
      ...EXTENSAO_BM_VAZIA,
      sprints,
      sprintCards: vinc,
      sprintsDadoReal: real,
    }
    return { cards, ext }
  }

  it.each([
    [1, true],
    [19, true],
    [20, false],
    [0, false],
  ])('base real com %i sprints: irmãos = %s', (n, tem) => {
    const m = mundo(n)
    const r = calcularT8(ctxDe(m.cards), F12M, m.ext)
    expect(SCHEMAS_RESULTADO.T8.safeParse(r).success).toBe(true)
    if (tem) {
      expect(r.sprints).toEqual([])
      expect(r.agregado.entreguePct.status).toBe('insuficiente')
      expect(r.agregado.entreguePct).not.toHaveProperty('pct')
      expect(r.sprintsAmostraPequena?.n).toBe(n)
      expect(r.sprintsAmostraPequena?.valor).toHaveLength(n)
      expect(r.agregadoAmostraPequena?.n).toBe(n)
      expect(r.agregadoAmostraPequena?.valor.entreguePct.status).toBe('insuficiente')
      expect(r.agregadoAmostraPequena?.valor.naoPlanejadoPct.status).toBe('insuficiente')
    } else {
      expect(r).not.toHaveProperty('sprintsAmostraPequena')
      expect(r).not.toHaveProperty('agregadoAmostraPequena')
    }
  })

  it('o agregado do irmão é a conta de verdade: 5 sprints, 2 com entrada não planejada', () => {
    const m = mundo(5, 2)
    const r = calcularT8(ctxDe(m.cards), F12M, m.ext)
    const a = r.agregadoAmostraPequena!.valor
    expect(a.entreguePct).toMatchObject({ k: 5, n: 5 })
    expect(a.entreguePct).toHaveProperty('pct', 100)
    expect(a.naoPlanejadoPct).toMatchObject({ k: 2, n: 7 })
    expect((a.naoPlanejadoPct as { pct: number }).pct).toBeCloseTo((2 / 7) * 100, 9)
  })

  it('sprint que termina depois de hoje fica fora do recorte (por isso emAndamento nunca entra na soma do irmão)', () => {
    const m = mundo(3)
    m.ext.sprints.push({
      sprint_id: 'SF',
      nome: 'Sprint SF',
      inicio: '2026-10-05',
      fim: '2026-10-12',
    })
    m.cards.push(card('CF', '2026-10-01T09:00-03:00', null))
    m.ext.sprintCards.push({ card_id: 'CF', sprint_id: 'SF', ligado_em: null })
    const r = calcularT8(ctxDe(m.cards), F12M, m.ext)
    expect(r.sprintsAmostraPequena?.valor).toHaveLength(3)
    expect(r.agregadoAmostraPequena?.valor.entreguePct).toMatchObject({ k: 3, n: 3 })
  })

  it('base semeada (sem sprintsDadoReal) com 5 sprints: publica como antes, sem irmão', () => {
    const m = mundo(5, 0, false)
    const r = calcularT8(ctxDe(m.cards), F12M, m.ext)
    expect(r.sprints).toHaveLength(5)
    expect(r).not.toHaveProperty('sprintsAmostraPequena')
    expect(r).not.toHaveProperty('agregadoAmostraPequena')
  })
})

describe('K-592 L4a QA: O21 e T13 com n entre 1 e 19 saem pelo valor do L2', () => {
  const retorno = (id: string): EspecCard => ({
    id,
    criado: '2026-09-01T08:00:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-09-01T08:00:00-03:00'],
      ['Pronto para desenvolver', '2026-09-02T08:00:00-03:00'],
      ['Em desenvolvimento', '2026-09-14T09:00:00-03:00'],
      ['Em teste', '2026-09-16T09:00:00-03:00'],
    ],
    retornoEm: [
      ['Em desenvolvimento', '2026-09-17T09:00:00-03:00'],
      ['Em teste', '2026-09-18T09:00:00-03:00'],
      ['Entregue', '2026-09-24T10:00:00-03:00'],
    ],
  })
  const sem = (id: string) => entregue(id)

  it.each([1, 19])(
    'O21 com %i entregas: taxa e pares com×sem insuficientes COM valor e n; schema ok',
    (n) => {
      const k = Math.min(3, n)
      const cards = [
        ...Array.from({ length: k }, (_, i) => retorno(`r${i}`)),
        ...Array.from({ length: n - k }, (_, i) => sem(`s${i}`)),
      ]
      const r = calcularO21(ctxDe(cards), F)
      expect(SCHEMAS_RESULTADO.O21.safeParse(r).success).toBe(true)
      expect(r.entregas.status).toBe('insuficiente')
      expect(r.entregas).toMatchObject({ k, n })
      expect((r.entregas as { pct: number }).pct).toBeCloseTo((k / n) * 100, 9)
      for (const c of r.comparacoes) {
        for (const g of [c.com, c.sem]) {
          if (g.status === 'insuficiente' && g.n >= 1) expect(g).toHaveProperty('valor')
        }
      }
    },
  )

  it('O21 com 20 entregas: ok; com 0: insuficiente sem pct', () => {
    const r20 = calcularO21(ctxDe(Array.from({ length: 20 }, (_, i) => sem(`s${i}`))), F)
    expect(r20.entregas.status).toBe('ok')
    const r0 = calcularO21(ctxDe([]), F)
    expect(r0.entregas.status).toBe('insuficiente')
    expect(r0.entregas).not.toHaveProperty('pct')
  })

  const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
  const vinculo = (card_id: string): VinculoPredecessor => ({
    card_id,
    relacionado_id: `rel-${card_id}`,
    tipo: 'predecessor',
    outro_quadro: true,
    criado_em: t('2026-09-10T09:00:00-03:00'),
    anterior_a_coleta: false,
    removido_em: null,
  })
  it.each([1, 19])(
    'T13 com %i entregas com dado: taxa insuficiente com pct; par com×sem com valor',
    (n) => {
      const cards = Array.from({ length: n }, (_, i) => entregue(`c${i}`))
      const k = Math.min(2, n)
      const r = calcularT13(ctxDe(cards), F, {
        ...EXTENSAO_TAMBEM_BM_VAZIA,
        vinculos: cards.slice(0, k).map((c) => vinculo(c.id)),
      })
      expect(SCHEMAS_RESULTADO.T13.safeParse(r).success).toBe(true)
      const s = r.porGranularidade.find((g) => g.granularidade === 'story')!
      expect(s.entregas.status).toBe('insuficiente')
      expect(s.entregas).toMatchObject({ k, n })
      expect((s.entregas as { pct: number }).pct).toBeCloseTo((k / n) * 100, 9)
      for (const c of s.comparacoes)
        for (const g of [c.com, c.sem])
          if (g.status === 'insuficiente' && g.n >= 1) expect(g).toHaveProperty('valor')
    },
  )
})
