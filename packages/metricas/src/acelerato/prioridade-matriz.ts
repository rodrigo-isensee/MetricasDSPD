import type { Prioridade, VersaoCriterio } from '@metricas-dspd/contratos'
import { MATRIZ_PRIORIDADE, type Chamado } from './modelo'

/**
 * K-529 B3 (pedido 121, ADR 0023): prioridade P1 a P5 derivada da matriz Impacto x Urgência. Só Acelerato. Impacto e Urgência são
 * entrada da matriz e nada mais; esta função não é consumida por nenhum indicador (a `prioridade` gravada segue valendo no S1 a S11).
 */
export interface EntradaMatriz {
  impacto: Chamado['impacto'] | null
  urgencia: Chamado['urgencia'] | null
  /** Urgência escrita sem dois-pontos no Acelerato; lida na sua própria chave. */
  urgencia_variante: Chamado['urgencia'] | null
}

export interface ResultadoMatriz {
  prioridade: Prioridade | null
  /** As duas grafias de Urgência no domínio e diferentes: sem prioridade, sem escolher por palpite (P-L9C-2). */
  conflito: boolean
}

export function prioridadePelaMatriz(e: EntradaMatriz): ResultadoMatriz {
  const { urgencia, urgencia_variante: variante } = e
  if (urgencia !== null && variante !== null && urgencia !== variante) {
    return { prioridade: null, conflito: true }
  }
  const u = urgencia ?? variante
  if (e.impacto === null || u === null) return { prioridade: null, conflito: false }
  return { prioridade: MATRIZ_PRIORIDADE[e.impacto][u], conflito: false }
}

/** Matriz v1 (briefing §3.4, PROC 30.000.010 v002, p. 5). Mudar a matriz é versão nova, com data. Sem `afeta`: nenhum indicador a lê ainda. */
export const VERSAO_CRITERIO_MATRIZ_PRIORIDADE_V1: VersaoCriterio = {
  id: 'criterio-2026-11-30-matriz-impacto-urgencia-v1',
  data: '2026-11-30',
  descricao: 'Matriz Impacto x Urgência v1, briefing §3.4 e PROC 30.000.010 v002, p. 5 (K-529)',
  afeta: [],
}
