import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularEIBM, calcularT7, calcularT9 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-746 (recomendado do K-728 e do K-738): o filtro de sistema chega ao cálculo do T7, do T9 e da EI_FL2.
// O filtro casa pelo slug do sistema; lista vazia é "Todos". Cada caso confere o valor calculado, não só que a chamada roda.
const filtro = (sistema: string[]): FiltrosFluxo => ({
  equipe: [],
  tipo: [],
  sistema,
  periodo: { tipo: '12s' },
})
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)

const projeto = (id: string, sistema: string): EspecCard => ({
  id,
  gran: 'projeto',
  sistema,
  criado: '2026-06-01T09:00-03:00',
  trilha: [
    ['Pronto para desenvolver', '2026-06-01T09:00-03:00'],
    ['Em desenvolvimento', '2026-06-10T09:00-03:00'],
  ],
})
const frente = (id: string, pai: string, sistema: string, entregue: boolean): EspecCard => ({
  id,
  gran: 'frente',
  pai,
  sistema,
  criado: '2026-08-03T09:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-08-03T09:00-03:00'],
    ['Pronto para desenvolver', '2026-08-03T09:00-03:00'],
    ['Em desenvolvimento', '2026-08-04T09:00-03:00'],
    ...(entregue ? ([['Entregue', '2026-09-01T09:00-03:00']] as [string, string][]) : []),
  ],
})

// P1 e P2 em Protheus e Fluig; P1 tem uma frente de cada sistema (a do Fluig sob projeto do Protheus).
const CARDS: EspecCard[] = [
  projeto('P1', 'Protheus'),
  projeto('P2', 'Fluig'),
  frente('F1', 'P1', 'Protheus', true),
  frente('F2', 'P1', 'Protheus', true),
  frente('F3', 'P1', 'Fluig', false),
  frente('F4', 'P2', 'Fluig', true),
  frente('F5', 'P2', 'Fluig', false),
]

describe('filtro de sistema no T7, no T9 e na EI_FL2 (K-746)', () => {
  it('T7: concluídas e abertas contam só as frentes do sistema escolhido', () => {
    const ctx = ctxDe(CARDS)
    const todos = calcularT7(ctx, filtro([]))
    expect([todos.base.complemento?.n, todos.kpis.frentesEmAndamento]).toEqual([3, 2])
    const protheus = calcularT7(ctx, filtro(['protheus']))
    expect([protheus.base.complemento?.n, protheus.kpis.frentesEmAndamento]).toEqual([2, 0])
    const fluig = calcularT7(ctx, filtro(['fluig']))
    expect([fluig.base.complemento?.n, fluig.kpis.frentesEmAndamento]).toEqual([1, 2])
    expect(fluig.idades.map((i) => i.cardId).sort()).toEqual(['F3', 'F5'])
  })

  it('EI_FL2: o único segmento tem os itens do sistema escolhido', () => {
    const ctx = ctxDe(CARDS)
    const n = (s: string[]) => calcularEIBM(ctx, filtro(s), 'FL2').segmentos[0]!.n
    expect(n([])).toBe(3)
    expect(n(['protheus'])).toBe(2)
    expect(n(['fluig'])).toBe(1)
    expect(n(['naoexiste'])).toBe(0)
  })

  it('T9: projeto e frentes passam pelo filtro; frente de outro sistema não entra na conta do projeto', () => {
    const ctx = ctxDe(CARDS)
    const todos = calcularT9(ctx, filtro([]))
    // Todos: o total de projetos é conferido (toEqual), não só que P1 e P2 aparecem
    expect(todos.projetos.map((p) => [p.projetoId, p.totalFrentes])).toEqual([
      ['P1', 3],
      ['P2', 2],
    ])
    const protheus = calcularT9(ctx, filtro(['protheus']))
    expect(protheus.projetos.map((p) => [p.projetoId, p.totalFrentes, p.concluidas])).toEqual([
      ['P1', 2, 2],
    ])
    const fluig = calcularT9(ctx, filtro(['fluig']))
    expect(fluig.projetos.map((p) => [p.projetoId, p.totalFrentes, p.concluidas])).toEqual([
      ['P2', 2, 1],
    ])
  })
})
