import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularEIBM, calcularT7, calcularT9 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-671 e K-738 (decisão do dono P-K671-1 = 1a): frente e projeto não têm time, então os filtros de equipe e de setor
// não atuam em T7, T9 e EI_FL2. Com equipe ou setor, o resultado é igual ao de sem filtro (antes, zerava).
const filtro = (extra: Partial<FiltrosFluxo>): FiltrosFluxo => ({
  equipe: [],
  tipo: [],
  sistema: [],
  periodo: { tipo: '12s' },
  ...extra,
})
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)

const projeto = (id: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-06-01T09:00-03:00',
  trilha: [
    ['Pronto para desenvolver', '2026-06-01T09:00-03:00'],
    ['Em desenvolvimento', '2026-06-10T09:00-03:00'],
  ],
})
const frente = (id: string, pai: string, entregue: boolean): EspecCard => ({
  id,
  gran: 'frente',
  pai,
  criado: '2026-08-03T09:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-08-03T09:00-03:00'],
    ['Pronto para desenvolver', '2026-08-03T09:00-03:00'],
    ['Em desenvolvimento', '2026-08-04T09:00-03:00'],
    ...(entregue ? ([['Entregue', '2026-09-01T09:00-03:00']] as [string, string][]) : []),
  ],
})

const CARDS: EspecCard[] = [
  projeto('P1'),
  projeto('P2'),
  frente('F1', 'P1', true),
  frente('F2', 'P1', true),
  frente('F3', 'P1', false),
  frente('F4', 'P2', true),
  frente('F5', 'P2', false),
]

const RECORTES: [string, Partial<FiltrosFluxo>][] = [
  ['equipe', { equipe: ['time-a'] }],
  ['setor', { setor: ['setor-a'] }],
  ['equipe e setor', { equipe: ['time-a'], setor: ['setor-a'] }],
]

describe.each(RECORTES)('filtro de %s no T7, no T9 e na EI_FL2 (K-671, K-738)', (_nome, extra) => {
  it('T7: concluídas, abertas e idades iguais às de sem filtro', () => {
    const ctx = ctxDe(CARDS)
    const sem = calcularT7(ctx, filtro({}))
    const com = calcularT7(ctx, filtro(extra))
    expect([sem.base.complemento?.n, sem.kpis.frentesEmAndamento]).toEqual([3, 2])
    expect([com.base.complemento?.n, com.kpis.frentesEmAndamento]).toEqual([3, 2])
    expect(com.idades.map((i) => i.cardId).sort()).toEqual(['F3', 'F5'])
  })

  it('EI_FL2: o único segmento tem os mesmos itens de sem filtro', () => {
    const ctx = ctxDe(CARDS)
    expect(calcularEIBM(ctx, filtro(extra), 'FL2').segmentos[0]!.n).toBe(
      calcularEIBM(ctx, filtro({}), 'FL2').segmentos[0]!.n,
    )
    expect(calcularEIBM(ctx, filtro(extra), 'FL2').segmentos[0]!.n).toBe(3)
  })

  it('T9: projetos e frentes iguais aos de sem filtro, nenhum projeto some', () => {
    const ctx = ctxDe(CARDS)
    const com = calcularT9(ctx, filtro(extra))
    expect(com.projetos.map((p) => [p.projetoId, p.totalFrentes, p.concluidas])).toEqual([
      ['P1', 3, 2],
      ['P2', 2, 1],
    ])
    expect(com).toEqual(calcularT9(ctx, filtro({})))
  })
})
