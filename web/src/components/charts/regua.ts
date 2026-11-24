/**
 * Régua dos três níveis de prazo (decisão 26a do pedido 113): cor e traço fixos por nível. Nome, sigla e frase vivem na fonte
 * única (`content/termos-base.ts`); o valor de cada nível vem pronto do servidor, nada aqui calcula.
 */
import type { PercentilPublicado } from '@/content/termos-base'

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
