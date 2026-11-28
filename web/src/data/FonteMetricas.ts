import type {
  Dominio,
  FiltrosFluxo,
  ListaCardsO10,
  ListaCardsO12,
  EstadoColeta,
  MetricaId,
  PaginaColetas,
  VersaoCriterio,
} from '@metricas-dspd/contratos'
import type { OpcoesFiltro } from '@metricas-dspd/contratos'
import type { ContratoMetricas, ResultadoDe } from '@metricas-dspd/contratos'

/**
 * Fronteira entre a interface e os dados. A UI só conhece esta interface e os DTOs de `contracts/`.
 * Hoje a implementação é `MockFonteMetricas`; `HttpFonteMetricas` (GET /api/v1/metricas/:id), escolhida por `VITE_FONTE`.
 */
/** Lista de cards por trás de um cartão (K-620): só O10 e O12. */
export interface ListasCards {
  O10: ListaCardsO10
  O12: ListaCardsO12
}
export interface OpcoesListaCards extends OpcoesObter {
  page: number
  pageSize: number
}

/** Opções de uma chamada: `signal` é o `AbortSignal` do React Query (a fonte mock o ignora). */
export interface OpcoesObter {
  signal?: AbortSignal
}

export interface FonteMetricas {
  /** 'mock' liga o aviso permanente de dados fictícios. */
  readonly tipo: 'mock' | 'api'
  obter<K extends MetricaId>(
    id: K,
    filtros: ContratoMetricas[K]['filtros'],
    opcoes?: OpcoesObter,
  ): Promise<ResultadoDe<K>>
  /** Cards por trás do número do O10 ou do O12, sob demanda (K-620): lista de card, nunca de pessoa. */
  listaCards<L extends keyof ListasCards>(
    id: L,
    filtros: FiltrosFluxo,
    opcoes: OpcoesListaCards,
  ): Promise<ListasCards[L]>
  opcoesFiltro<D extends Dominio>(dominio: D): Promise<Extract<OpcoesFiltro, { dominio: D }>>
  /** Mudanças de critério de cálculo registradas (T2.6), de todos os domínios. */
  criterios(): Promise<VersaoCriterio[]>
  /** Data de corte (AAAA-MM-DD): "Dados até DD/MM/AAAA". */
  dataReferencia(): Promise<string>
  /** Estado de coleta de UMA fonte: selo de frescor, janela de calibração e falhas recentes (nunca somadas). */
  estadoColeta(dominio: Dominio): Promise<EstadoColeta>
  /** Histórico de coletas de uma fonte, mais recente primeiro, 20 por página (a partir da 1). */
  historicoColetas(dominio: Dominio, pagina: number): Promise<PaginaColetas>
}
