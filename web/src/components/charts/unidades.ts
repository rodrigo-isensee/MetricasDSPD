/**
 * Unidade em palavras (critério 6 do pedido 113): "h" vira "horas", "h úteis" vira "horas úteis", "min" vira
 * "minutos". Texto que já é palavra passa como veio. Só troca o texto; nenhum cálculo.
 */
const EM_PALAVRAS: Readonly<Record<string, string>> = {
  h: 'horas',
  'h úteis': 'horas úteis',
  'h corridas': 'horas corridas',
  min: 'minutos',
  d: 'dias',
}

export function unidadeEmPalavras(unidade: string): string {
  return EM_PALAVRAS[unidade.trim()] ?? unidade
}
