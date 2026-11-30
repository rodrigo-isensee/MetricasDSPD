import { fmtInteiro, plural } from '@/lib/formatar'

export type SituacaoO2 = 'acima-p95' | 'entre-p85-p95' | 'dentro' | 'sem-referencia'

/**
 * Situação do item a mostrar (K-658 L3 e L15; vale para o O2 e o T7). Com a referência do tipo pequena (1 a 19), o servidor manda a situação
 * no irmão `situacaoAmostraPequena`, com o n; a tela a mostra com o selo. Nada é recalculado aqui.
 */
export function situacaoDoItem(i: {
  situacao: SituacaoO2
  situacaoAmostraPequena?: { n: number; valor: Exclude<SituacaoO2, 'sem-referencia'> } | undefined
}): { situacao: SituacaoO2; n?: number } {
  const p = i.situacao === 'sem-referencia' ? i.situacaoAmostraPequena : undefined
  return p ? { situacao: p.valor, n: p.n } : { situacao: i.situacao }
}

/** O n do irmão é o de itens entregues do tipo (a referência), não o de itens abertos da base do cartão. */
export const textoReferenciaPequena = (n: number) =>
  `Amostra pequena: ${fmtInteiro(n)} ${plural(n, 'item entregue', 'itens entregues')} do tipo.`

/** Texto curto da situação do item, um só para o O2 e o T7 (leitor de tela e linha da tabela). */
export const TEXTO_SITUACAO: Record<SituacaoO2, string> = {
  'acima-p95': 'Acima do P95',
  'entre-p85-p95': 'Entre P85 e P95',
  dentro: 'Dentro do esperado',
  'sem-referencia': 'Sem referência',
}
