/**
 * Régua dos três níveis de prazo (decisão 26a do pedido 113): cor e traço fixos por nível. Nome, sigla e frase vivem na fonte
 * única (`content/termos-base.ts`); o valor de cada nível vem pronto do servidor, nada aqui calcula.
 */
import { rotuloDoNivel, type PercentilPublicado } from '@/content/termos-base'
import { fmtNumero } from '@/lib/formatar'
import type { ReferenciaDispersao } from './Dispersao'
import { unidadeEmPalavras } from './unidades'

export interface EstiloNivelRegua {
  nivel: PercentilPublicado
  /** Variável CSS da cor fixa do nível (tokens.css). */
  cor: string
  /** Traço da linha de referência: a cor nunca é o único canal. */
  traco: 'solido' | 'tracejado' | 'pontilhado'
}

export const REGUA: readonly EstiloNivelRegua[] = [
  { nivel: 'p50', cor: 'var(--regua-p50)', traco: 'solido' },
  { nivel: 'p85', cor: 'var(--regua-p85)', traco: 'tracejado' },
  { nivel: 'p95', cor: 'var(--regua-p95)', traco: 'pontilhado' },
]

/**
 * Referências de percentil para `Dispersao` (CA-22): cor e traço da `REGUA`, rótulo "Prazo seguro (P85): 9 dias úteis".
 * Só os níveis presentes, na ordem 50, 85, 95. O valor vem pronto do servidor; nada aqui calcula.
 */
export function referenciasDaRegua(
  valores: Partial<Record<PercentilPublicado, number | null | undefined>>,
  unidade: string,
  formatar: (v: number) => string = (v) => fmtNumero(v, 1),
): ReferenciaDispersao[] {
  return REGUA.flatMap((d) => {
    const v = valores[d.nivel]
    return v == null
      ? []
      : [
          {
            valor: v,
            rotulo: `${rotuloDoNivel(d.nivel)}: ${formatar(v)} ${unidadeEmPalavras(unidade)}`,
            traco: d.traco,
            cor: d.cor,
          },
        ]
  })
}
