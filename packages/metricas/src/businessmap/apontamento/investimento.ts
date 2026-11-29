/**
 * Pedido 119, L5 (K-901): distribuição das horas por categoria de investimento, série mensal e linha de base, da aba
 * Capacidade (decisões P2, P12 e Q-B do dono). Cálculo puro da biblioteca T2.5; só horas apontadas do BusinessMap, em
 * segundos inteiros; nenhum dado de pessoa (a entrada já vem somada por mês e categoria). A categoria vem de quem chama
 * (regras do L4): este arquivo não decide categoria. Os limiares vêm da versão de critério (`ParametrosPlacar`).
 *
 * Linha de base: média da participação (%) dos até 3 meses anteriores ao mês escolhido que têm horas; `mesesBase` diz
 * quantos entraram e o mês parcial é marcado, nunca escondido. As horas sem categoria ficam na faixa própria
 * `nao-classificado`, sempre presente e por último.
 */
import { CATEGORIA_NAO_CLASSIFICADO, type PctComPiso } from '@metricas-dspd/contratos'
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import { amostraPequena } from '../../core/estatistica'
import { ordenarNeutro } from '../../core/ordenar'
import { horas, pctComPiso } from './comum'

export const NAO_CLASSIFICADO = CATEGORIA_NAO_CLASSIFICADO

/** Horas apontadas de um mês numa categoria, já somadas (sem pessoa). `mes` no formato AAAA-MM. */
export interface LinhaInvestimento {
  mes: string
  categoria: string
  segundos: number
  apontamentos: number
}

export interface EntradaInvestimento {
  linhas: readonly LinhaInvestimento[]
  /** Categorias na ordem de exibição; `nao-classificado` entra sempre, por último. */
  categorias: readonly string[]
  /** Mês escolhido (AAAA-MM). */
  mes: string
  /** Meses ainda em curso ou com coleta incompleta (AAAA-MM): saem marcados, não escondidos. */
  mesesParciais?: readonly string[]
  parametros?: ParametrosPlacar
}

export type MovimentoEsforco = 'alta' | 'estavel' | 'queda' | 'sem-base'

export interface CategoriaInvestimento {
  categoria: string
  segundos: number
  horas: number
  apontamentos: number
  /** Parte das horas do mês, com o piso de 20 apontamentos sobre a base do mês (ADR 0039). */
  participacao: PctComPiso
  /** Valor numérico da participação (ou `null` sem apontamento); em amostra pequena sai junto do aviso na `participacao`. */
  pct: number | null
  /**
   * Marca de amostra pequena (ADR 0039, item 2): o mês tem de 1 a 19 apontamentos. `pct`, `variacaoPp` e `movimento`
   * saem com o valor, mas a interface mostra o aviso junto (a `participacao` traz o `n`).
   */
  amostraPequena: boolean
  /** Algum mês da base tem de 1 a 19 apontamentos: a `basePct` e a variação carregam o aviso. */
  baseAmostraPequena: boolean
  /** Média da participação nos meses da base; `null` sem mês anterior com horas. */
  basePct: number | null
  /** Variação em pontos percentuais contra a base, com uma casa decimal; `null` sem base. */
  variacaoPp: number | null
  movimento: MovimentoEsforco
}

export interface MesDaSerie {
  mes: string
  parcial: boolean
  segundos: number
  apontamentos: number
  /** Marca de amostra pequena do mês (de 1 a 19 apontamentos): o `pct` de cada categoria sai com o aviso. */
  amostraPequena: boolean
  categorias: { categoria: string; segundos: number; pct: number | null; amostraPequena: boolean }[]
}

export interface ResultadoInvestimento {
  mes: string
  parcial: boolean
  /** Meses anteriores com horas que entraram na linha de base (0 a `mesesBaseMax`). */
  mesesBase: number
  mesesDaBase: { mes: string; parcial: boolean }[]
  /** Menos meses que o máximo da versão: a base é parcial e a interface avisa. */
  baseIncompleta: boolean
  total: { segundos: number; horas: number; apontamentos: number }
  categorias: CategoriaInvestimento[]
  /** Do primeiro mês com horas até o mês escolhido. */
  serie: MesDaSerie[]
}

const FORMATO_MES = /^\d{4}-(0[1-9]|1[0-2])$/

function validarMes(mes: string): void {
  if (!FORMATO_MES.test(mes)) throw new Error(`Mês inválido (esperado AAAA-MM): ${mes}`)
}

/** Mês `k` meses antes de `mes` (AAAA-MM). */
export function mesAnterior(mes: string, k: number): string {
  validarMes(mes)
  const total = Number(mes.slice(0, 4)) * 12 + (Number(mes.slice(5, 7)) - 1) - k
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`
}

const umaCasa = (n: number): number => Math.round(n * 10) / 10

/** Categorias na ordem pedida; as que só aparecem nas linhas vêm depois, por id; `nao-classificado` fecha a lista. */
function ordemDeCategorias(
  pedidas: readonly string[],
  linhas: readonly LinhaInvestimento[],
): string[] {
  const vistas = new Set(pedidas.filter((c) => c !== NAO_CLASSIFICADO))
  const extras = ordenarNeutro(
    [...new Set(linhas.map((l) => l.categoria))].filter(
      (c) => c !== NAO_CLASSIFICADO && !vistas.has(c),
    ),
    (c) => [c],
  )
  return [...vistas, ...extras, NAO_CLASSIFICADO]
}

interface MesAgregado {
  segundos: number
  apontamentos: number
  porCategoria: Map<string, { segundos: number; apontamentos: number }>
}

function agregarPorMes(linhas: readonly LinhaInvestimento[]): Map<string, MesAgregado> {
  const meses = new Map<string, MesAgregado>()
  for (const l of linhas) {
    validarMes(l.mes)
    const m = meses.get(l.mes) ?? {
      segundos: 0,
      apontamentos: 0,
      porCategoria: new Map<string, { segundos: number; apontamentos: number }>(),
    }
    const c = m.porCategoria.get(l.categoria) ?? { segundos: 0, apontamentos: 0 }
    c.segundos += l.segundos
    c.apontamentos += l.apontamentos
    m.segundos += l.segundos
    m.apontamentos += l.apontamentos
    m.porCategoria.set(l.categoria, c)
    meses.set(l.mes, m)
  }
  return meses
}

const participacaoDe = (m: MesAgregado | undefined, categoria: string): PctComPiso => {
  const c = m?.porCategoria.get(categoria)
  return pctComPiso(c?.segundos ?? 0, m?.segundos ?? 0, m?.apontamentos ?? 0)
}

const pctDe = (p: PctComPiso): number | null => p.pct ?? null

export function calcularInvestimento(e: EntradaInvestimento): ResultadoInvestimento {
  validarMes(e.mes)
  const par = e.parametros ?? PARAMETROS_PLACAR_V1
  const parciais = new Set(e.mesesParciais ?? [])
  const meses = agregarPorMes(e.linhas)
  const ordem = ordemDeCategorias(e.categorias, e.linhas)
  const atual = meses.get(e.mes)

  // meses anteriores que formam a base: os `mesesBaseMax` anteriores em calendário, só os que têm horas
  const mesesDaBase = Array.from({ length: par.mesesBaseMax }, (_, i) => mesAnterior(e.mes, i + 1))
    .filter((m) => (meses.get(m)?.segundos ?? 0) > 0)
    .map((m) => ({ mes: m, parcial: parciais.has(m) }))

  const categorias = ordem.map((categoria): CategoriaInvestimento => {
    const c = atual?.porCategoria.get(categoria)
    const participacao = participacaoDe(atual, categoria)
    const pct = pctDe(participacao)
    const valoresBase = mesesDaBase
      .map((b) => pctDe(participacaoDe(meses.get(b.mes), categoria)))
      .filter((v): v is number => v !== null)
    const basePct =
      valoresBase.length === 0 ? null : valoresBase.reduce((s, v) => s + v, 0) / valoresBase.length
    const baseAmostraPequena = mesesDaBase.some((b) =>
      amostraPequena(meses.get(b.mes)?.apontamentos ?? 0),
    )
    const variacaoPp = basePct === null || pct === null ? null : umaCasa(pct - basePct)
    const movimento: MovimentoEsforco =
      variacaoPp === null
        ? 'sem-base'
        : variacaoPp >= par.limiarEsforcoPontosPercentuais
          ? 'alta'
          : variacaoPp <= -par.limiarEsforcoPontosPercentuais
            ? 'queda'
            : 'estavel'
    return {
      categoria,
      segundos: c?.segundos ?? 0,
      horas: horas(c?.segundos ?? 0),
      apontamentos: c?.apontamentos ?? 0,
      participacao,
      pct,
      amostraPequena: amostraPequena(atual?.apontamentos ?? 0),
      baseAmostraPequena,
      basePct,
      variacaoPp,
      movimento,
    }
  })

  const serie = ordenarNeutro(
    [...meses.keys()].filter((m) => m <= e.mes),
    (m) => [m],
  ).map((mes): MesDaSerie => {
    const m = meses.get(mes) as MesAgregado
    return {
      mes,
      parcial: parciais.has(mes),
      segundos: m.segundos,
      apontamentos: m.apontamentos,
      amostraPequena: amostraPequena(m.apontamentos),
      categorias: ordem.map((categoria) => ({
        categoria,
        segundos: m.porCategoria.get(categoria)?.segundos ?? 0,
        pct: pctDe(participacaoDe(m, categoria)),
        amostraPequena: amostraPequena(m.apontamentos),
      })),
    }
  })

  return {
    mes: e.mes,
    parcial: parciais.has(e.mes),
    mesesBase: mesesDaBase.length,
    mesesDaBase,
    baseIncompleta: mesesDaBase.length < par.mesesBaseMax,
    total: {
      segundos: atual?.segundos ?? 0,
      horas: horas(atual?.segundos ?? 0),
      apontamentos: atual?.apontamentos ?? 0,
    },
    categorias,
    serie,
  }
}
