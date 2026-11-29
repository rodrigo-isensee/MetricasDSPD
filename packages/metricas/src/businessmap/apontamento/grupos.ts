/**
 * Pedido 119, L5b (P3): participação dos grupos de categoria da aba Capacidade, no mês escolhido e em cada ponto da série.
 * Cálculo puro da biblioteca T2.5: lê o resultado de `calcularInvestimento` (L5) e soma a participação das categorias de
 * cada grupo sobre o mesmo denominador (o total do mês); o front e a rota não somam. Só horas apontadas do BusinessMap, em
 * participação (%); nenhum dado de pessoa.
 *
 * O grupo `sustentacao` não tem categoria de horas (k917 §3.1: a hora do BusinessMap nunca vira `sustentacao`), então sai
 * sempre com `pct`, `basePct` e `variacaoPp` nulos, nunca 0: zero diria que não houve trabalho de sustentação. As horas
 * `nao-classificado` e qualquer categoria fora da tabela ficam no denominador e em nenhum grupo.
 *
 * No ponto da série só há a participação do mês: `basePct` e `variacaoPp` saem nulos (a base é do mês escolhido).
 */
import { CATEGORIA_CAPACIDADE as C } from '@metricas-dspd/contratos'
import { amostraPequena } from '../../core/estatistica'
import type { ResultadoInvestimento } from './investimento'

/** Ids fixos dos grupos, na ordem de exibição (o mesmo conjunto de `GRUPOS_INVESTIMENTO` do contrato). */
export const IDS_GRUPOS = [
  'evolucao-adequacao',
  'sustentacao',
  'consultoria-discovery',
  'capacitacao-administrativo',
] as const
export type IdGrupoInvestimento = (typeof IDS_GRUPOS)[number]

/** Categorias de cada grupo (ids das categorias de horas do BusinessMap). `sustentacao` não tem nenhuma. */
export const CATEGORIAS_DOS_GRUPOS: Readonly<Record<IdGrupoInvestimento, readonly string[]>> = {
  'evolucao-adequacao': [
    C.evolucaoNegocio,
    C.saudeTecnologica,
    C.eficienciaEngenharia,
    C.regulatorio,
  ],
  sustentacao: [],
  'consultoria-discovery': [C.consultoria, C.discovery],
  'capacitacao-administrativo': [C.capacitacao, C.administrativo],
}

export interface GrupoInvestimento {
  id: IdGrupoInvestimento
  pct: number | null
  basePct: number | null
  variacaoPp: number | null
  amostraPequena: boolean
}

export interface ResultadoGrupos {
  /** Os quatro grupos do mês escolhido, cada um uma vez, na ordem de `IDS_GRUPOS`. */
  grupos: GrupoInvestimento[]
  /** Os quatro grupos em cada ponto de `serie[]` do investimento, na mesma ordem dos meses. */
  serie: { mes: string; grupos: GrupoInvestimento[] }[]
}

const umaCasa = (n: number): number => Math.round(n * 10) / 10

/** Soma os valores presentes; `null` quando nenhum existe (sem horas no mês ou sem base). */
function somar(valores: readonly (number | null)[]): number | null {
  const presentes = valores.filter((v): v is number => v !== null)
  return presentes.length === 0 ? null : presentes.reduce((s, v) => s + v, 0)
}

export function calcularGrupos(r: ResultadoInvestimento): ResultadoGrupos {
  const doMes = r.categorias
  const amostraMes = amostraPequena(r.total.apontamentos)
  const grupos = IDS_GRUPOS.map((id): GrupoInvestimento => {
    const membros = doMes.filter((c) => CATEGORIAS_DOS_GRUPOS[id].includes(c.categoria))
    const pct = somar(membros.map((c) => c.pct))
    const basePct = somar(membros.map((c) => c.basePct))
    return {
      id,
      pct,
      basePct,
      variacaoPp: pct === null || basePct === null ? null : umaCasa(pct - basePct),
      amostraPequena: pct !== null && amostraMes,
    }
  })
  const serie = r.serie.map((p) => ({
    mes: p.mes,
    grupos: IDS_GRUPOS.map((id): GrupoInvestimento => {
      const pct = somar(
        p.categorias
          .filter((c) => CATEGORIAS_DOS_GRUPOS[id].includes(c.categoria))
          .map((c) => c.pct),
      )
      return {
        id,
        pct,
        basePct: null,
        variacaoPp: null,
        amostraPequena: pct !== null && p.amostraPequena,
      }
    }),
  }))
  return { grupos, serie }
}
