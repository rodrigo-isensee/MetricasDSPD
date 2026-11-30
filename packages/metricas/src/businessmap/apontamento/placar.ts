/**
 * Pedido 119, L5 (K-901): Placar esforço x resultado (P2 = b) com a coluna Leitura de frases automáticas. Cálculo puro da
 * biblioteca T2.5. O esforço vem de `calcularInvestimento` (horas do BusinessMap); os indicadores chegam já calculados
 * por quem chama (L6 e demais métricas), com a origem marcada. Pela exceção 2 do CLAUDE.md (Q-B = b) a frase da
 * Leitura junta a variação das horas (BusinessMap) e indicadores do Acelerato lado a lado, mas esta biblioteca não
 * importa o Acelerato nem recalcula indicador: só compara valor atual com linha de base.
 *
 * Nenhum dado de pessoa. Indicador sem fonte (P10) sai como `semDado`, sem valor e sem situação, nunca simulado.
 * Limiares e frases vêm da versão de critério (P12, `ParametrosPlacar`); trocar a versão muda o resultado sem mudar código.
 * Indicador com 1 a 19 itens sai com o aviso e a quantidade (ADR 0039) e não entra na frase da Leitura.
 */
import { PARAMETROS_PLACAR_V1, type ParametrosPlacar } from '../../core/criterios'
import { amostraPequena } from '../../core/estatistica'
import { NAO_CLASSIFICADO, type ResultadoInvestimento } from './investimento'

export type DirecaoIndicador = 'maior-melhor' | 'menor-melhor' | 'contexto'
export type UnidadeIndicador = 'pct' | 'numero' | 'reais' | 'dias' | 'horas'
export type SituacaoIndicador = 'melhor' | 'estavel' | 'pior' | 'contexto' | 'sem-base'

export interface IndicadorEntrada {
  id: string
  rotulo: string
  direcao: DirecaoIndicador
  unidade: UnidadeIndicador
  origem: 'businessmap' | 'acelerato'
  /** Indicador sem fonte hoje (P10): sai como `semDado`, sem número. */
  semFonte?: boolean
  atual: number | null
  /** Média do indicador nos meses da linha de base (calculada por quem chama, com a mesma janela do esforço). */
  base: number | null
  /** Itens por trás do valor, quando houver; de 1 a 19 sai o aviso. */
  n?: number
}

export interface IndicadorPlacar {
  id: string
  rotulo: string
  origem: 'businessmap' | 'acelerato'
  unidade: UnidadeIndicador
  /** `true` = indicador sem fonte: os demais campos de valor saem nulos. */
  semDado: boolean
  atual: number | null
  base: number | null
  situacao: SituacaoIndicador | null
  amostraPequena: boolean
  aviso: string | null
}

export interface LinhaPlacar {
  categoria: string
  /** Parte das horas e variação em p.p. contra a base, vindas de `calcularInvestimento`. */
  pct: number | null
  variacaoPp: number | null
  movimento: ResultadoInvestimento['categorias'][number]['movimento']
  indicadores: IndicadorPlacar[]
  /** Frase da Leitura; `null` quando a linha não tem nenhum indicador com dado. */
  leitura: string | null
}

export interface EntradaPlacar {
  investimento: ResultadoInvestimento
  /** Indicadores por categoria; categoria sem entrada não tem linha de Placar (só as com indicador). */
  indicadores: Readonly<Record<string, readonly IndicadorEntrada[]>>
  /**
   * Categorias sem horas na fonte (Sustentação, k917 §3.1): a linha sai sempre, com `pct`, `variacaoPp` e base nulos, `movimento: 'sem-base'`
   * e a frase `semHoras` da versão na Leitura (`null` se a versão não a tem), nunca 0%. Os indicadores da linha saem sempre vazios:
   * os do Acelerato vão ao bloco `acelerato` pela `linhaPlacar`, não por aqui.
   */
  linhasSemHoras?: readonly string[]
  parametros?: ParametrosPlacar
}

export interface ResultadoPlacar {
  mes: string
  mesesBase: number
  baseIncompleta: boolean
  linhas: LinhaPlacar[]
}

/** Variação pequena (estável): em pct, abaixo de 1 p.p.; nos demais, abaixo de 5% da base com mínimo de 0,5. A regra do Placar, usada também pelos Cruzamentos (CRZ-1). */
export function variacaoPequena(
  i: { atual: number; base: number; unidade: UnidadeIndicador },
  par: ParametrosPlacar = PARAMETROS_PLACAR_V1,
): boolean {
  const d = Math.abs(i.atual - i.base)
  return i.unidade === 'pct'
    ? d < par.limiarPontosPercentuais
    : d < Math.max(par.limiarRelativo * Math.abs(i.base), par.limiarMinimoAbsoluto)
}

/** Situação de um indicador contra a base: estável abaixo do limiar da versão; melhor ou pior pela direção. */
export function situacaoDoIndicador(
  i: Pick<IndicadorEntrada, 'atual' | 'base' | 'direcao' | 'unidade'>,
  par: ParametrosPlacar = PARAMETROS_PLACAR_V1,
): SituacaoIndicador {
  if (i.atual === null || i.base === null || !Number.isFinite(i.base) || !Number.isFinite(i.atual))
    return 'sem-base'
  const d = i.atual - i.base
  if (i.direcao === 'contexto') return 'contexto'
  if (variacaoPequena({ atual: i.atual, base: i.base, unidade: i.unidade }, par)) return 'estavel'
  const bom = i.direcao === 'maior-melhor' ? d > 0 : d < 0
  return bom ? 'melhor' : 'pior'
}

function indicadorDoPlacar(i: IndicadorEntrada, par: ParametrosPlacar): IndicadorPlacar {
  const comum = { id: i.id, rotulo: i.rotulo, origem: i.origem, unidade: i.unidade }
  if (i.semFonte)
    return {
      ...comum,
      semDado: true,
      atual: null,
      base: null,
      situacao: null,
      amostraPequena: false,
      aviso: null,
    }
  const pequena = i.n !== undefined && amostraPequena(i.n)
  return {
    ...comum,
    semDado: false,
    atual: i.atual,
    base: i.base,
    situacao: situacaoDoIndicador(i, par),
    amostraPequena: pequena,
    aviso: pequena ? `Amostra pequena: ${i.n} itens (menos de 20)` : null,
  }
}

/** Frase da Leitura (P2), da tabela de texto da versão; `null` sem indicador com dado. */
export function leituraDaLinha(
  movimento: LinhaPlacar['movimento'],
  indicadores: readonly IndicadorPlacar[],
  par: ParametrosPlacar = PARAMETROS_PLACAR_V1,
): string | null {
  if (!indicadores.some((i) => !i.semDado)) return null
  if (movimento === 'sem-base') return par.frases.semBase
  const firmes = indicadores.filter(
    (i) => !i.semDado && !i.amostraPequena && (i.situacao === 'melhor' || i.situacao === 'pior'),
  )
  if (firmes.length === 0) {
    // indicador de 1 a 19 itens fica fora da frase; se só há amostra pequena com dado, não há leitura automática
    const comDado = indicadores.filter((i) => !i.semDado)
    return comDado.every((i) => i.amostraPequena) ? par.frases.amostraPequena : par.frases.estavel
  }
  const bons = firmes.filter((i) => i.situacao === 'melhor').length
  if (bons > 0 && bons < firmes.length) return par.frases.misto
  return par.frases.porMovimento[movimento][bons > 0 ? 'melhor' : 'pior']
}

export function calcularPlacar(e: EntradaPlacar): ResultadoPlacar {
  const par = e.parametros ?? PARAMETROS_PLACAR_V1
  const semHoras = [...new Set(e.linhasSemHoras ?? [])]
  const fraseSemHoras = par.frases.semHoras ?? null
  const linhasSemHoras = semHoras.map((categoria): LinhaPlacar => ({
    categoria,
    pct: null,
    variacaoPp: null,
    movimento: 'sem-base',
    indicadores: [],
    leitura: fraseSemHoras,
  }))
  const comHoras = e.investimento.categorias.flatMap((c): LinhaPlacar[] => {
    const entradas = e.indicadores[c.categoria]
    // a faixa própria nao-classificado não tem resultado ligado a ela; categoria sem indicador não tem linha
    if (
      c.categoria === NAO_CLASSIFICADO ||
      entradas === undefined ||
      semHoras.includes(c.categoria)
    )
      return []
    const indicadores = entradas.map((i) => indicadorDoPlacar(i, par))
    return [
      {
        categoria: c.categoria,
        pct: c.pct,
        variacaoPp: c.variacaoPp,
        movimento: c.movimento,
        indicadores,
        leitura: leituraDaLinha(c.movimento, indicadores, par),
      },
    ]
  })
  return {
    mes: e.investimento.mes,
    mesesBase: e.investimento.mesesBase,
    baseIncompleta: e.investimento.baseIncompleta,
    linhas: [...comHoras, ...linhasSemHoras],
  }
}
