import { unidadeEmPalavras } from './unidades'

/**
 * Primeira linha da dica das barras empilhadas (critério 5): rótulo e total com a unidade em palavras
 * ("Março/2026: 42 itens"). Vale o mesmo texto da tabela e da dica; o total é a soma já feita pelo `somaTotal`
 * do componente Barras (K-604), nunca um cálculo novo.
 */
export function textoTotalDica(
  rotulo: string,
  totalFormatado: string,
  unidade: string,
  emAndamento = false,
): string {
  return `${rotulo}: ${totalFormatado} ${unidadeEmPalavras(unidade)}${emAndamento ? ' (em andamento, ainda pode mudar)' : ''}`
}
