import { MINIMO_AMOSTRA } from '@metricas-dspd/contratos'

/**
 * Parte curta da fonte única dos termos (E2.381): o que o pacote inicial precisa, sem os textos longos de
 * `termos.ts` (que só as telas com dica, legenda ou Ajuda carregam, sob demanda).
 */

/** Só estes percentis são publicados (CA-14). */
export const PERCENTIS_PUBLICADOS = ['p50', 'p85', 'p95'] as const
export type PercentilPublicado = (typeof PERCENTIS_PUBLICADOS)[number]

/** O porquê do mínimo, para a amostra insuficiente (CA-13). */
export const PORQUE_MINIMO = `Com menos de ${MINIMO_AMOSTRA} itens, o percentil muda muito de uma semana para outra e enganaria.`

const LEITURA_PERCENTIL: Record<PercentilPublicado, string> = {
  p50: 'P50, 50 de cada 100 itens terminaram em até',
  p85: 'P85, 85 de cada 100 itens terminaram em até',
  p95: 'P95, 95 de cada 100 itens terminaram em até',
}

/** Forma expandida para leitor de tela (CA-10): "P85, 85 de cada 100 itens terminaram em até 9 dias úteis". */
export const leituraPercentil = (p: PercentilPublicado, valorComUnidade: string): string =>
  `${LEITURA_PERCENTIL[p]} ${valorComUnidade}`

/** Âncora do termo na Ajuda (`/ajuda#termo-p85`). */
export const ancoraTermo = (id: string): string => `/ajuda#termo-${id}`
