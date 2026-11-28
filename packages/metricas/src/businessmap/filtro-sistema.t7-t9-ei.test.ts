import { describe, expect, it } from 'vitest'
import { APLICABILIDADE_FLUXO, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularEIBM, calcularT7, calcularT9 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-671 (decisão do dono de 2026-11-28, substitui o K-746): o filtro de sistema não atua em T7, T9 e EI_FL2.
// Frente e projeto não têm sistema mapeado; com sistema, o resultado é igual ao de sem sistema, e a aplicabilidade não o declara.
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

describe.each([['protheus'], ['fluig'], ['naoexiste'], ['protheus', 'fluig']])(
  'filtro de sistema %s no T7, no T9 e na EI_FL2 (K-671)',
  (...sistemas) => {
    it('T7: concluídas, abertas e idades iguais às de sem sistema', () => {
      const ctx = ctxDe(CARDS)
      const sem = calcularT7(ctx, filtro([]))
      const com = calcularT7(ctx, filtro(sistemas))
      expect([sem.base.complemento?.n, sem.kpis.frentesEmAndamento]).toEqual([3, 2])
      expect([com.base.complemento?.n, com.kpis.frentesEmAndamento]).toEqual([3, 2])
      expect(com.idades.map((i) => i.cardId).sort()).toEqual(['F3', 'F5'])
    })

    it('EI_FL2: o único segmento tem os mesmos itens de sem sistema', () => {
      const ctx = ctxDe(CARDS)
      const n = (s: string[]) => calcularEIBM(ctx, filtro(s), 'FL2').segmentos[0]!.n
      expect(n(sistemas)).toBe(n([]))
      expect(n(sistemas)).toBe(3)
    })

    it('T9: projetos e frentes iguais aos de sem sistema, nenhum projeto some', () => {
      const ctx = ctxDe(CARDS)
      const linhas = (s: string[]) =>
        calcularT9(ctx, filtro(s)).projetos.map((p) => [p.projetoId, p.totalFrentes, p.concluidas])
      expect(linhas(sistemas)).toEqual([
        ['P1', 3, 2],
        ['P2', 2, 1],
      ])
      expect(linhas(sistemas)).toEqual(linhas([]))
    })
  },
)

describe('aplicabilidade do sistema (K-671)', () => {
  it.each(['T7', 'T9', 'EI_FL2'] as const)('%s não declara sistema; o período segue', (id) => {
    expect(APLICABILIDADE_FLUXO[id]).toEqual(['periodo'])
  })

  it('a EI_FL1 segue com sistema (o recorte só sai do nível das frentes)', () => {
    expect(APLICABILIDADE_FLUXO.EI_FL1).toContain('sistema')
  })
})

// A1 do QA e A2 do review (E1.198): o cálculo do FL1 e do FL3 segue filtrando por sistema (mata o mutante semSistema: true).
const story = (id: string, sistema: string): EspecCard => ({
  id,
  sistema,
  criado: '2026-08-03T09:00-03:00',
  trilha: [
    ['Pronto para desenvolver', '2026-08-03T09:00-03:00'],
    ['Em desenvolvimento', '2026-08-04T09:00-03:00'],
    ['Entregue', '2026-09-01T09:00-03:00'],
  ],
})
const projetoEntregue = (id: string, sistema: string): EspecCard => ({
  ...projeto(id, sistema),
  trilha: [...projeto(id, sistema).trilha, ['Entregue', '2026-09-01T09:00-03:00']],
})

describe('o sistema segue atuando no FL1 e no FL3 (E1.198)', () => {
  it('EI_FL1: com sistema o n é o dos itens do sistema, menor que sem sistema', () => {
    const ctx = ctxDe([story('S1', 'Protheus'), story('S2', 'Protheus'), story('S3', 'Fluig')])
    const n = (s: string[]) =>
      calcularEIBM(ctx, filtro(s), 'FL1').segmentos.reduce((t, x) => t + x.n, 0)
    expect(n([])).toBe(3)
    expect(n(['protheus'])).toBe(2)
    expect(n(['fluig'])).toBe(1)
    expect(n(['naoexiste'])).toBe(0)
  })

  it('EI_FL3: com sistema o n é o dos projetos do sistema, menor que sem sistema', () => {
    const ctx = ctxDe([
      projetoEntregue('P1', 'Protheus'),
      projetoEntregue('P2', 'Protheus'),
      projetoEntregue('P3', 'Fluig'),
    ])
    const n = (s: string[]) => calcularEIBM(ctx, filtro(s), 'FL3').segmentos[0]!.n
    expect(n([])).toBe(3)
    expect(n(['protheus'])).toBe(2)
    expect(n(['naoexiste'])).toBe(0)
  })
})
