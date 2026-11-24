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

/** Nome, sigla e "de cada 100" de cada nível, na fonte única (decisão 26a): a régua só acrescenta cor e traço. */
export const NIVEIS_PERCENTIL: Record<
  PercentilPublicado,
  { nome: string; sigla: 'P50' | 'P85' | 'P95'; deCada100: 50 | 85 | 95 }
> = {
  p50: { nome: 'Tempo típico', sigla: 'P50', deCada100: 50 },
  p85: { nome: 'Prazo seguro', sigla: 'P85', deCada100: 85 },
  p95: { nome: 'Limite do normal', sigla: 'P95', deCada100: 95 },
}

/** Rótulo curto de legenda e de linha de referência: "Prazo seguro (P85)". */
export const rotuloDoNivel = (p: PercentilPublicado): string =>
  `${NIVEIS_PERCENTIL[p].nome} (${NIVEIS_PERCENTIL[p].sigla})`

/** O que se conta e o que aconteceu com cada um na frase de "cada 100" (A2 da UX). */
export interface TextoCada100 {
  /** "itens" (padrão) ou "chamados". */
  substantivo?: string
  /** "terminaram" (padrão), "ficaram"... */
  verbo?: string
}

/** Frase de "cada 100": "85 de cada 100 itens terminaram em até 9 dias úteis". */
export const fraseDeCada100 = (
  p: PercentilPublicado,
  valorComUnidade: string,
  { substantivo = 'itens', verbo = 'terminaram' }: TextoCada100 = {},
): string =>
  `${NIVEIS_PERCENTIL[p].deCada100} de cada 100 ${substantivo} ${verbo} em até ${valorComUnidade}`
