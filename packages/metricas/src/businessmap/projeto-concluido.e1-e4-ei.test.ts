import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { VERSAO_CRITERIO_PROJETO_CONCLUIDO_DO_E1, VERSOES_DA_BIBLIOTECA } from '../core/criterios'
import { concluidosDeProjeto } from './e1'
import { calcularE4 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-740 (pedido 120, W6-12; decisão do dono P-118-C = 1a): um só projeto concluído em todo o Estratégico, o do E1 (entregue e com início);
// o E4 e o EI_FL3 passam a usá-lo. Projeto entregue sem nunca ter entrado em execução (sem início) não é concluído em nenhum deles.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }

const comInicio: EspecCard = {
  id: 'P-com-inicio',
  gran: 'projeto',
  criado: '2026-08-01T08:00:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-08-01T08:00:00-03:00'],
    ['Em desenvolvimento', '2026-08-10T08:00:00-03:00'],
    ['Entregue', '2026-09-10T10:00:00-03:00'],
  ],
}
const semInicio: EspecCard = {
  id: 'P-sem-inicio',
  gran: 'projeto',
  criado: '2026-08-01T08:00:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-08-01T08:00:00-03:00'],
    ['Entregue', '2026-09-12T10:00:00-03:00'],
  ],
}

describe('K-740: o projeto concluído do E4 é o do E1', () => {
  const ctx = criarContextoBM(umaBase([comInicio, semInicio]), HOJE_TESTE, CALENDARIO_PADRAO)

  it('o E1 conta só o projeto entregue com início', () => {
    expect(concluidosDeProjeto(ctx, F).map((i) => i.m.card.card_id)).toEqual(['P-com-inicio'])
  })

  it('os concluídos do E4 somam os mesmos projetos do E1 (o entregue sem início fica fora)', () => {
    const concluidos = calcularE4(ctx, F).trimestres.reduce((t, x) => t + x.concluidos, 0)
    expect(concluidos).toBe(concluidosDeProjeto(ctx, F).length)
    expect(concluidos).toBe(1)
  })

  it('a versão de critério é datada, registrada na biblioteca e afeta E4 e EI_FL3', () => {
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_PROJETO_CONCLUIDO_DO_E1)
    expect(VERSAO_CRITERIO_PROJETO_CONCLUIDO_DO_E1).toMatchObject({
      data: '2026-11-28',
      afeta: ['E4', 'EI_FL3'],
    })
  })
})
