import type { Estatistica, Percentis } from '@metricas-dspd/contratos'

export type SituacaoComReferencia = 'acima-p95' | 'entre-p85-p95' | 'dentro'

/** Situação da idade contra os percentis de referência (mesma regra com a referência `ok` ou de amostra pequena). */
export function situacaoContra(idade: number, ref: Percentis): SituacaoComReferencia {
  return idade > ref.p95 ? 'acima-p95' : idade > ref.p85 ? 'entre-p85-p95' : 'dentro'
}

/**
 * Situação do item contra a referência do seu tipo (ADR 0039, 11a). Com 20 ou mais, `situacao` como sempre; de 1 a 19, `situacao` segue
 * `sem-referencia` e o irmão `situacaoAmostraPequena` leva a situação com o `n` da referência; sem concluídos, só `sem-referencia`.
 */
export function situacaoDoItem(idade: number, ref: Estatistica<Percentis>) {
  if (ref.status === 'ok')
    return {
      situacao: situacaoContra(idade, ref.valor) as SituacaoComReferencia | 'sem-referencia',
    }
  if (ref.valor !== undefined)
    return {
      situacao: 'sem-referencia' as const,
      situacaoAmostraPequena: { n: ref.n, valor: situacaoContra(idade, ref.valor) },
    }
  return { situacao: 'sem-referencia' as const }
}
