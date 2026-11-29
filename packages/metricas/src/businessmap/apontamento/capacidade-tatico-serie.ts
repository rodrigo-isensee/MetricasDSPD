/**
 * Pedido 119, L2c: série mensal e linha de base da capacidade (decisões P1 e P2 do dono), da aba Capacidade. Cálculo puro
 * da biblioteca T2.5; só BusinessMap; nenhum dado de pessoa (a entrada é o total do time de cada mês, o que
 * `calcularCapacidadeTatico` já devolve em `time`). A formação da base é a MESMA do L5 (`calcularInvestimento`): os
 * `mesesBaseMax` meses anteriores ao mês escolhido, em calendário, só os que têm horas apontadas; média mensal dos que
 * entraram; mês parcial marcado, nunca escondido. Por isso `mesesDaBase` sai igual ao do investimento para o mesmo mês,
 * desde que os dois recebam os mesmos meses com horas.
 */
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import { ordenarNeutro } from '../../core/ordenar'
import type { TotaisCapacidade } from './capacidade-tatico'
import { mesAnterior } from './investimento'

/** Total do time num mês (`time` de `calcularCapacidadeTatico` sobre o mês inteiro). `mes` no formato AAAA-MM. */
export interface MesCapacidade {
  mes: string
  totais: TotaisCapacidade
}

export interface EntradaSerieCapacidade {
  /** Do primeiro mês com horas até o mês escolhido (meses depois do escolhido são ignorados). */
  meses: readonly MesCapacidade[]
  /** Mês escolhido (AAAA-MM); tem de estar em `meses`. */
  mes: string
  /** Meses ainda em curso ou com coleta incompleta (AAAA-MM): saem marcados, não escondidos. */
  mesesParciais?: readonly string[]
  parametros?: ParametrosPlacar
}

export interface BaseCapacidadeTatico {
  mesesBase: number
  mesesDaBase: { mes: string; parcial: boolean }[]
  /** Menos meses que o máximo da versão: a base é parcial e a interface avisa. */
  baseIncompleta: boolean
  /** Média mensal das trabalhadas dos meses da base, em segundos inteiros. */
  trabalhadas: number
  /** Média dos percentuais mensais que existem (nominal maior que 0); `null` sem nenhum. */
  disponibilidadePct: number | null
  indisponibilidadePct: number | null
  coberturaPct: number | null
  variacao: {
    /** Mês menos base, em segundos, com sinal. */
    trabalhadas: number
    /** Em pontos percentuais com uma casa; `null` quando o percentual do mês ou o da base não existe. */
    disponibilidadePp: number | null
    indisponibilidadePp: number | null
    coberturaPp: number | null
  }
  /** O mês ou algum mês da base tem de 1 a 19 dias nominais: a comparação carrega o aviso (G10). */
  amostraPequena: boolean
}

export interface PontoSerieCapacidade {
  mes: string
  parcial: boolean
  disponibilidadePct: number | null
  coberturaPct: number | null
  diasNominais: number
  amostraPequena: boolean
}

export interface ResultadoSerieCapacidade {
  /** `null` sem nenhum mês anterior com horas: não há base, e nenhuma variação é inventada (zero seria mentira). */
  base: BaseCapacidadeTatico | null
  /** Do primeiro mês com horas até o mês escolhido, em ordem de mês. */
  serie: PontoSerieCapacidade[]
}

const umaCasa = (n: number): number => Math.round(n * 10) / 10

const media = (valores: readonly (number | null)[]): number | null => {
  const v = valores.filter((x): x is number => x !== null)
  return v.length === 0 ? null : v.reduce((s, x) => s + x, 0) / v.length
}

const variacaoPp = (mes: number | null, base: number | null): number | null =>
  mes === null || base === null ? null : umaCasa(mes - base)

const trabalhadasDe = (t: TotaisCapacidade): number => t.disponivel + t.extras

export function calcularSerieCapacidade(e: EntradaSerieCapacidade): ResultadoSerieCapacidade {
  mesAnterior(e.mes, 0) // valida o formato AAAA-MM
  const par = e.parametros ?? PARAMETROS_PLACAR_V1
  const parciais = new Set(e.mesesParciais ?? [])
  const porMes = new Map<string, TotaisCapacidade>()
  for (const m of e.meses) {
    mesAnterior(m.mes, 0)
    if (porMes.has(m.mes)) throw new Error(`Mês repetido na série da capacidade: ${m.mes}`)
    porMes.set(m.mes, m.totais)
  }
  const atual = porMes.get(e.mes)
  if (atual === undefined) throw new Error(`Mês escolhido fora da série da capacidade: ${e.mes}`)

  const temHoras = (mes: string): boolean => (porMes.get(mes)?.apontadas ?? 0) > 0

  const mesesDaBase = Array.from({ length: par.mesesBaseMax }, (_, i) => mesAnterior(e.mes, i + 1))
    .filter(temHoras)
    .map((mes) => ({ mes, parcial: parciais.has(mes) }))
  const totaisBase = mesesDaBase.map((b) => porMes.get(b.mes) as TotaisCapacidade)

  let base: BaseCapacidadeTatico | null = null
  if (totaisBase.length > 0) {
    const trabalhadas = Math.round(media(totaisBase.map(trabalhadasDe)) as number)
    const disponibilidadePct = media(totaisBase.map((t) => t.disponibilidadePct))
    const indisponibilidadePct = media(totaisBase.map((t) => t.indisponibilidadePct))
    const coberturaPct = media(totaisBase.map((t) => t.coberturaPct))
    base = {
      mesesBase: mesesDaBase.length,
      mesesDaBase,
      baseIncompleta: mesesDaBase.length < par.mesesBaseMax,
      trabalhadas,
      disponibilidadePct,
      indisponibilidadePct,
      coberturaPct,
      variacao: {
        trabalhadas: trabalhadasDe(atual) - trabalhadas,
        disponibilidadePp: variacaoPp(atual.disponibilidadePct, disponibilidadePct),
        indisponibilidadePp: variacaoPp(atual.indisponibilidadePct, indisponibilidadePct),
        coberturaPp: variacaoPp(atual.coberturaPct, coberturaPct),
      },
      amostraPequena: atual.amostraPequena || totaisBase.some((t) => t.amostraPequena),
    }
  }

  const ate = ordenarNeutro(
    [...porMes.keys()].filter((m) => m <= e.mes),
    (m) => [m],
  )
  const primeiro = ate.findIndex(temHoras)
  const serie = (primeiro < 0 ? [] : ate.slice(primeiro)).map((mes): PontoSerieCapacidade => {
    const t = porMes.get(mes) as TotaisCapacidade
    return {
      mes,
      parcial: parciais.has(mes),
      disponibilidadePct: t.disponibilidadePct,
      coberturaPct: t.coberturaPct,
      diasNominais: t.diasNominais,
      amostraPequena: t.amostraPequena,
    }
  })

  return { base, serie }
}
