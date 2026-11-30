/**
 * Pedido 119, CPE-1: as stories entregues num mês, para o custo por entrega da aba Capacidade/Tático. Função pura sobre a mesma seleção do O4
 * (`concluidosDeDemanda`: story, ativa, filtros do fluxo), então a contagem bate com a vazão do mês. A entrega vale a data vigente (K-679: card
 * reentregue vale a última). Devolve o card e o dia local da entrega até o qual as horas do card e das subtarefas contam (decisão do dono, 2026-11-30 06:33).
 * Só BusinessMap, sem pessoa; nunca frente nem projeto. Critério: `VERSAO_CRITERIO_CAPACIDADE_CUSTO_POR_ENTREGA`.
 */
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaLocal, mesDeDia } from '../../core/calendario'
import { selecionar } from '../comum'
import type { ContextoBM } from '../indice'

export interface EntregaDoMes {
  cardId: string
  /** Dia local (número do calendário) da entrega: a última hora que conta para o card. */
  ateDia: number
}

/** Stories entregues no mês `AAAA-MM` (dia local do calendário do contexto), na ordem da base. */
export function entregasDoMes(ctx: ContextoBM, f: FiltrosFluxo, mes: string): EntregaDoMes[] {
  return selecionar(ctx, f, 'story').flatMap((m) => {
    if (m.entrega === null) return []
    const ateDia = diaLocal(m.entrega, ctx.cal)
    return mesDeDia(ateDia) === mes ? [{ cardId: m.card.card_id, ateDia }] : []
  })
}
