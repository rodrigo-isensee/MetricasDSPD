import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularT7 } from './index'
import { concluidosDeProjeto } from './e1'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-731 (pedido 113, P-K668-FL3 = 1a): projeto é só o card do tipo Projeto no quadro do Gerente. A base grava o card de outro tipo nesse quadro
// sem granularidade (NULL); a biblioteca não muda de cálculo: o card sem granularidade sai da amostra de projetos e o trabalho abaixo dele fica sem projeto.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)

const concluido = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-07-01T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-07-01T08:00:00-03:00',
    '2026-07-02T08:00:00-03:00',
    '2026-07-10T09:00:00-03:00',
    '2026-09-30T10:00:00-03:00',
  ),
  ...extra,
})

describe('K-731: card sem granularidade no quadro do Gerente', () => {
  it('E1: o card concluído sem granularidade (outro tipo no 35) sai da amostra de projetos', () => {
    const r = concluidosDeProjeto(
      ctxDe([concluido('P1'), concluido('P2'), concluido('Epico', { gran: null })]),
      F,
    )
    expect(r.map((i) => i.m.card.card_id).sort()).toEqual(['P1', 'P2'])
  })

  it('T7: a frente abaixo de um card sem granularidade vai para o grupo Sem projeto; a de um projeto de verdade fica nele', () => {
    const aberta = (id: string, pai: string): EspecCard => ({
      id,
      gran: 'frente',
      pai,
      criado: '2026-08-02T09:00-03:00',
      trilha: [
        ['Aguardando priorização', '2026-08-02T09:00-03:00'],
        ['Pronto para desenvolver', '2026-08-03T09:00-03:00'],
        ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
      ],
    })
    const t7 = calcularT7(
      ctxDe([
        {
          id: 'P1',
          gran: 'projeto',
          criado: '2026-06-01T09:00-03:00',
          trilha: [['Em desenvolvimento', '2026-06-20T09:00-03:00']],
        },
        {
          id: 'Epico',
          gran: null,
          criado: '2026-06-01T09:00-03:00',
          trilha: [['Em desenvolvimento', '2026-06-20T09:00-03:00']],
        },
        aberta('F-do-projeto', 'P1'),
        aberta('F-do-epico', 'Epico'),
      ]),
      F,
    )
    const porId = Object.fromEntries(t7.porProjeto.map((x) => [x.projetoId, x.abertas]))
    expect(porId).toEqual({ P1: 1, '-': 1 })
    expect(t7.kpis.projetosComFrentes).toBe(1)
  })
})
