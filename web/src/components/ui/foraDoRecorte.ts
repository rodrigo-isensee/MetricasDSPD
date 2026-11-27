import type { TextoNota } from './NotaMetodologica'

/** Texto único do "fora do recorte" (K-568), igual em todos os cartões do BusinessMap. Sem nome de pessoa, time ou quadro. */
export const TEXTO_FORA_DO_RECORTE =
  'Cards fora do recorte não entram nesta conta. São os cards que foram movidos, no BusinessMap, para um quadro que o painel não acompanha. Eles não foram apagados nem cancelados: ficam de fora enquanto estiverem lá e voltam à conta, com o histórico, se o quadro passar a ser acompanhado ou se o card voltar para um quadro acompanhado.'

/**
 * Acrescentado só nos cartões cujo texto já fala de descartados (CA-4). A frase é neutra de propósito:
 * o descartado entra na conta em uns cartões (O25, O27) e fica fora em outros (O3, O12), e o próprio
 * cartão já diz como.
 */
export const TEXTO_NAO_CONFUNDA_COM_DESCARTADO =
  'Não confunda com descartado: o descartado é um card cancelado dentro de um quadro acompanhado, e a nota deste cartão diz se e como o descartado entra na conta; o fora do recorte nem chega a ser contado.'

/** Devolve a nota com o texto do "fora do recorte" depois do "Como ler" atual (só cartões do BusinessMap). */
export function comForaDoRecorte(nota: TextoNota): TextoNota {
  const fala = (Object.values(nota) as string[]).some((t) => /descart/i.test(t))
  const extra = fala
    ? `${TEXTO_FORA_DO_RECORTE} ${TEXTO_NAO_CONFUNDA_COM_DESCARTADO}`
    : TEXTO_FORA_DO_RECORTE
  return { ...nota, comoLer: `${nota.comoLer} ${extra}` }
}

/** Aplica `comForaDoRecorte` a cada cartão do mapa, menos aos ids em `exceto` (cartões que não são do BusinessMap). */
export function comForaDoRecorteEm<T extends Record<string, TextoNota>>(
  notas: T,
  exceto: readonly string[] = [],
): T {
  const saida: Record<string, TextoNota> = {}
  for (const [id, nota] of Object.entries(notas)) {
    saida[id] = exceto.includes(id) ? nota : comForaDoRecorte(nota)
  }
  return saida as T
}
