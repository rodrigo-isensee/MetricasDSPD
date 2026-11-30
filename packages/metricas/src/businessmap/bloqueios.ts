import type { FatoBloqueio } from './modelo'
import type { Intervalo } from '@metricas-dspd/contratos'
import { diaDeIso, fimDoExpediente, horasUteisEntre, type Calendario } from '../core/calendario'
import { DATA_BLOQUEIO_COM_DADO_REAL } from '../core/criterios'
import { dentro } from './comum'
import type { ContextoBM, MarcosCard } from './indice'

export interface BloqueiosDoPeriodo {
  /** Bloqueios com `fim` dentro do período, de cards que passaram pelos filtros. Duração sempre preenchida. */
  encerrados: readonly (FatoBloqueio & { duracao_horas_uteis: number })[]
  /** Bloqueios abertos no fim do período (inclui os que terminam depois dele): ficam fora de soma e percentil (O19). */
  abertos: number
}

/**
 * Base comum do O19 e do T10 (fato_bloqueio): só lê campos do bloqueio (motivo, fornecedor, início, fim,
 * duração), nunca pessoa. A seleção de cards (granularidade story) vem do chamador.
 */
export function bloqueiosDoPeriodo(
  ctx: ContextoBM,
  cards: readonly MarcosCard[],
  periodo: Intervalo,
): BloqueiosDoPeriodo {
  const corte = fimDoExpediente(diaDeIso(periodo.fim), ctx.cal)
  const encerrados: (FatoBloqueio & { duracao_horas_uteis: number })[] = []
  let abertos = 0
  for (const m of cards) {
    for (const b of ctx.idx.bloqueiosPorCard.get(m.card.card_id) ?? []) {
      // Aberto no fim do período: começou até o corte e ainda não tinha terminado nele (inclui o que termina depois).
      if (b.inicio <= corte && (b.fim === null || b.fim > corte)) abertos++
      if (b.fim !== null && b.duracao_horas_uteis !== null && dentro(ctx, b.fim, periodo))
        encerrados.push({ ...b, duracao_horas_uteis: b.duracao_horas_uteis })
    }
  }
  return { encerrados, abertos }
}

/** Instante do corte de 01/11/2026 (ADR 0041 item 5): meia-noite de Brasília (-03:00) da data da versão de critério. */
export const INSTANTE_CORTE_BLOQUEIO = Date.parse(`${DATA_BLOQUEIO_COM_DADO_REAL}T00:00:00-03:00`)

/**
 * K-757 L4 (review A1; decisão provisória do time, E1.629): a fonte `tempos` traz bloqueios desde 2025, mas o dado só vale a partir do corte. O bloqueio que começou antes
 * entra com início no corte e conta só o tempo depois dele (horas úteis do corte ao fim; aberto segue sem duração); o que terminou até o corte sai da leitura (segue gravado).
 * Fica na biblioteca (T2.5), nunca no SQL. Quem decide quando aplicar é o chamador (só a fonte `tempos`).
 */
export function cortarBloqueiosNoCorte(
  bloqueios: readonly FatoBloqueio[],
  cal: Calendario,
  corte: number = INSTANTE_CORTE_BLOQUEIO,
): FatoBloqueio[] {
  const saida: FatoBloqueio[] = []
  for (const b of bloqueios) {
    if (b.inicio >= corte) saida.push(b)
    else if (b.fim === null) saida.push({ ...b, inicio: corte })
    else if (b.fim > corte)
      saida.push({
        ...b,
        inicio: corte,
        duracao_horas_uteis:
          b.duracao_horas_uteis === null ? null : horasUteisEntre(corte, b.fim, cal),
      })
  }
  return saida
}
