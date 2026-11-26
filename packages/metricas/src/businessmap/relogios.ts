import { horasUteisEntre } from '../core/calendario'
import type { ContextoBM, MarcosCard } from './indice'
import { du } from './comum'

export interface Relogios {
  /** entrada -> entrega */
  cliente: number
  /** saída do backlog -> entrega (pedido 113, decisão 32a; antes, do compromisso) */
  equipe: number
  /** compromisso -> entrega, sem o intervalo entregue de reabertos (P10; antes, do início) */
  ciclo: number
}

/**
 * Os três relógios do pedido em dias úteis (O9, EI). null se faltar algum marco ou não houver entrega. Pedido 113 (E18.51, decisão 32a):
 * Equipe parte da saída do backlog e Ciclo parte do compromisso. O Tempo de ciclo do O3 (`cicloHU`, do início) não muda.
 */
export function relogiosDe(ctx: ContextoBM, m: MarcosCard): Relogios | null {
  if (m.entrega === null || m.compromisso === null || m.saidaBacklog === null || m.cicloHU === null)
    return null
  // P10: o intervalo entre uma entrega e a transição seguinte (a reabertura, por coluna de trabalho ou de fila) não conta. Vem das
  // transições, não dos segmentos: reabrir por fila não abre segmento (K-624) e o tempo entregue ficaria no Ciclo (S1, borda 2a).
  let entregue = 0
  let desde: number | null = null
  for (const tr of ctx.idx.transicoesPorCard.get(m.card.card_id) ?? []) {
    const def = ctx.idx.papelDe(m.card.quadro_id, tr.coluna_destino)
    if (!def) continue
    if (def.papel === 'entrega') {
      desde ??= tr.timestamp
    } else if (desde !== null) {
      if (tr.timestamp > m.compromisso)
        entregue += horasUteisEntre(Math.max(desde, m.compromisso), tr.timestamp, ctx.cal)
      desde = null
    }
  }
  return {
    cliente: du(ctx, horasUteisEntre(m.entrada, m.entrega, ctx.cal)),
    equipe: du(ctx, horasUteisEntre(m.saidaBacklog, m.entrega, ctx.cal)),
    ciclo: du(ctx, horasUteisEntre(m.compromisso, m.entrega, ctx.cal) - entregue),
  }
}
