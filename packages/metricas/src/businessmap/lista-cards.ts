import type { ItemCardO10, ItemCardO12, FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaLocal, fimDoExpediente, horasUteisEntre, isoDeDia } from '../core/calendario'
import { rotuloFaixaBacklog } from '../core/histograma'
import { ordenarNeutro } from '../core/ordenar'
import { du, r2 } from './comum'
import { instanteDoDescarte } from './descartado'
import type { ContextoBM, MarcosCard } from './indice'
import { backlogDoTimeO10 } from './o10'
import { vencidosO12 } from './o12'

/** O link é do servidor (a biblioteca não conhece URL); o quadro vai junto para ele montar o endereço. */
export type ItemListaO12 = Omit<ItemCardO12, 'link'> & { quadroId: string }
export type ItemListaO10 = Omit<ItemCardO10, 'link'> & { quadroId: string }

/** Fim que `vencido` compara: o descarte, a entrega ou a data de corte (o aberto). */
function fimDoAtraso(ctx: ContextoBM, m: MarcosCard): number {
  if (m.descartado)
    return (instanteDoDescarte(m.card, 0, m.entrega) as { instante: number }).instante
  return m.entrega ?? ctx.hoje
}

/**
 * Lista do O12 (K-620): os cards de `totais.vencidos`, pela mesma seleção do cartão. Ordem: atraso desc., desempate `cardId`.
 * Sem pessoa, sem responsabilidade do atraso, sem área solicitante.
 */
export function listarCardsO12(ctx: ContextoBM, f: FiltrosFluxo): ItemListaO12[] {
  const itens = vencidosO12(ctx, f).map(({ m, mes }) => {
    const acordada = m.card.data_acordada as number
    const atraso = du(ctx, horasUteisEntre(acordada, fimDoAtraso(ctx, m), ctx.cal))
    return {
      cardId: m.card.card_id,
      titulo: m.card.titulo,
      tipo: m.card.tipo,
      quadroId: m.card.quadro_id,
      mesAcordo: mes,
      dataAcordada: isoDeDia(diaLocal(acordada, ctx.cal)),
      situacao: m.descartado
        ? ('descartado-apos-prazo' as const)
        : m.entrega !== null
          ? ('entregue-com-atraso' as const)
          : ('aberto-vencido' as const),
      diasAtrasoUteis: r2(atraso),
    }
  })
  return ordenarNeutro(itens, (i) => [-i.diasAtrasoUteis, i.cardId])
}

/**
 * Lista do O10 (K-620): o backlog da visão do time na data de referência (o `time` do cartão). Ordem: idade em dias corridos desc.,
 * desempate `cardId`. A faixa é a do histograma; a idade em dias úteis vai ao fim do expediente da referência (o mesmo instante do cartão).
 */
export function listarCardsO10(ctx: ContextoBM, f: FiltrosFluxo): ItemListaO10[] {
  const { ref, time } = backlogDoTimeO10(ctx, f)
  const t = Math.min(ctx.hoje, fimDoExpediente(ref, ctx.cal))
  const itens = time.map(({ idade, m }) => ({
    cardId: m.card.card_id,
    titulo: m.card.titulo,
    tipo: m.card.tipo,
    quadroId: m.card.quadro_id,
    idadeDiasCorridos: idade,
    idadeDiasUteis: r2(du(ctx, horasUteisEntre(Math.min(m.entrada, t), t, ctx.cal))),
    faixa: rotuloFaixaBacklog(idade),
  }))
  return ordenarNeutro(itens, (i) => [-i.idadeDiasCorridos, i.cardId])
}
