/**
 * Retrabalho da aba Capacidade (pedido 119, lote L3, K-897, decisão P14 do dono de 2026-11-28): o nome é RETRABALHO e
 * o valor é a parte das horas apontadas que caiu em cards de correção (`bug_interno` e `defeito_producao`, categorias
 * de `businessmap-conferencia.json`), por equipe e período, com série mensal. Soma em segundos inteiros (`somaSegundos`
 * do L1), sem cálculo próprio de tempo. Piso de 20 apontamentos como na distribuição (sem apontamento, sem `pct`, nunca 0%). Sem campo de pessoa
 * na saída: só a equipe. Só BusinessMap.
 */
import { ordenarNeutro } from '../../core/ordenar'
import type { PctComPiso } from '@metricas-dspd/contratos'
import { agrupar, pctComPiso, somaSegundos } from './comum'
import type { DimApontamento, LinhaApontamento } from './tipos'

/** Categorias de card que contam como correção (fonte: `businessmap-conferencia.json`). */
export const CATEGORIAS_CORRECAO = ['bug_interno', 'defeito_producao'] as const

/** Linha de apontamento com a categoria do card (já resolvida pela projeção, nunca texto livre). */
export type LinhaRetrabalho = Pick<LinhaApontamento, 'data' | 'segundos' | 'equipe'> & {
  categoria: string
}

export interface EntradaRetrabalho {
  linhas: readonly LinhaRetrabalho[]
  /** AAAA-MM-DD, inclusive nos dois extremos. */
  periodo: { de: string; ate: string }
}

export interface RetrabalhoRecorte {
  /** Horas apontadas em cards de correção, em segundos inteiros. */
  segundosCorrecao: number
  segundosTotal: number
  /**
   * Parte das horas em correção, em %, com o piso de 20 apontamentos (ADR 0039, o mesmo da distribuição): de 1 a 19 sai
   * `insuficiente` com o `pct` e o `n`; com 0 apontamento sai `insuficiente` sem `pct`, nunca 0%.
   */
  pct: PctComPiso
}

export interface RetrabalhoMes extends RetrabalhoRecorte {
  /** AAAA-MM. */
  mes: string
}

export interface RetrabalhoEquipe extends RetrabalhoRecorte {
  equipe: DimApontamento
  mensal: RetrabalhoMes[]
}

export interface ResultadoRetrabalho {
  porEquipe: RetrabalhoEquipe[]
  total: RetrabalhoRecorte
  mensal: RetrabalhoMes[]
}

const ehCorrecao = (l: LinhaRetrabalho): boolean =>
  (CATEGORIAS_CORRECAO as readonly string[]).includes(l.categoria)

function recorte(linhas: readonly LinhaRetrabalho[]): RetrabalhoRecorte {
  const segundosTotal = somaSegundos(linhas)
  const segundosCorrecao = somaSegundos(linhas.filter(ehCorrecao))
  return {
    segundosCorrecao,
    segundosTotal,
    // o n é a base do percentual: só apontamento com horas (segundos > 0); 0 h nunca vira 0% (A6 do review, A2 do QA)
    pct: pctComPiso(segundosCorrecao, segundosTotal, linhas.filter((l) => l.segundos > 0).length),
  }
}

const serie = (linhas: readonly LinhaRetrabalho[]): RetrabalhoMes[] =>
  ordenarNeutro([...agrupar(linhas, (l) => l.data.slice(0, 7))], ([mes]) => [mes]).map(
    ([mes, ls]) => ({ mes, ...recorte(ls) }),
  )

export function calcularRetrabalho(e: EntradaRetrabalho): ResultadoRetrabalho {
  const noPeriodo = e.linhas.filter((l) => l.data >= e.periodo.de && l.data <= e.periodo.ate)
  const porEquipe = ordenarNeutro([...agrupar(noPeriodo, (l) => l.equipe.id)], ([id]) => [id]).map(
    ([, ls]) => ({
      equipe: {
        id: (ls[0] as LinhaRetrabalho).equipe.id,
        rotulo: (ls[0] as LinhaRetrabalho).equipe.rotulo,
      },
      ...recorte(ls),
      mensal: serie(ls),
    }),
  )
  return { porEquipe, total: recorte(noPeriodo), mensal: serie(noPeriodo) }
}
