/* eslint-disable @typescript-eslint/no-deprecated -- Cell ainda é a forma suportada de pintar barras individuais (padrão listrado em período em andamento) */
import { useId, useState, type ReactNode } from 'react'
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fmtInteiro } from '@/lib/formatar'
import { FaixaLeitura, LeitorDeToque, leituraDaLinha, useLeituraAoToque } from './FaixaLeitura'
import { GraficoBase } from './GraficoBase'
import { Legenda, type ItemLegenda } from './Legenda'
import { textoTotalDica } from './dica'
import { PadroesSvg } from './PadroesSvg'
import {
  ALTURA_FOLGA,
  ALTURA_MAXIMA_AGRUPADO,
  ALTURA_MAXIMA_FECHADO,
  ALTURA_MINIMA_ROTULO,
  ALTURA_MINIMA_ROTULO_2_LINHAS,
  LIMITE_MAIORES,
  alturaCompleta,
} from './agruparMaiores'
import { NO_GRAFICO, planejar } from './planejarBarras'
import {
  EIXO,
  bordaDoPapel,
  corDoPapel,
  rotuloEixoY,
  corNaPosicao,
  corSerie,
  preenchimento,
  uidSvg,
  type CorGrafico,
  type Padrao,
  type PapelSerie,
} from './tema'
import { TooltipTema } from './TooltipTema'

export interface SerieBarra {
  chave: string
  rotulo: string
  cor?: CorGrafico
  padrao?: Padrao
  /** Estado: `neutra` (sem problema: `--serie-neutra` com contorno de 1,5 px) ou `alerta` (problema: `--serie-alerta`). Ignora `cor`. */
  papel?: PapelSerie
}

/** Cor do contorno de uma série: a do papel (neutra, alerta) ou a da paleta. */
const corDaSerie = (s: { cor: CorGrafico; papel?: PapelSerie }, cor: CorGrafico = s.cor): string =>
  s.papel ? corDoPapel(s.papel) : corSerie(cor)

export interface CategoriaBarra {
  rotulo: string
  /**
   * Volume da categoria (ordenação e soma de "Outros"). Sem ele, vale a soma dos valores. Obrigatório de fato
   * quando os valores são percentuais (modo `percentual` com taxas): informe a contagem total da categoria.
   */
  total?: number
  /**
   * Contagem por série, para "Outros" recalcular o percentual sobre a soma das contagens (nunca a média dos
   * percentuais, CA-12). Só entra quando `valores` guarda percentuais de 0 a 100.
   */
  contagens?: Record<string, number>
  /** Fica sempre no fim do gráfico e da tabela, fora do corte e de Outros (ex.: "Não classificado" do O19). */
  fixaNoFim?: boolean
  /** Marca a barra "Outros" montada pelo componente: quantas categorias ela reúne. */
  outros?: number
  /** Mês/semana em andamento: desenhado com padrão listrado e rótulo (D9). */
  emAndamento?: boolean
  /**
   * Rótulo curto do eixo X das colunas (ex.: "E" e "S" no O7), com o mês opcional numa segunda linha. O rótulo
   * completo continua na tabela equivalente e no tooltip. Com ele, o eixo mostra todos os rótulos, sem pular.
   */
  eixo?: { curto: string; mes?: string }
  /**
   * Categoria da cauda (ex.: faixas acima do prazo seguro no histograma do O3): barra com padrão listrado,
   * explicada pela legenda `rotuloCauda`. Quem diz quais são é o servidor; o componente não decide.
   */
  cauda?: boolean
  valores: Record<string, number | null>
}

/** Linha vertical sobre uma categoria do eixo X, com o rótulo escrito sobre ela (histograma do O3, F2). */
export interface MarcaNaCategoria {
  /** Rótulo da categoria onde a linha cai, como em `CategoriaBarra.rotulo` (indicado pelo servidor). */
  categoria: string
  rotulo: string
  traco: 'tracejado' | 'pontilhado' | 'solido'
  /** Cor CSS da linha (régua de percentis, CA-24); o rótulo segue em `--texto`. Sem ela, `--texto`. */
  cor?: string
}

export interface ReferenciaBarra {
  valor: number
  rotulo: string
  traco?: 'tracejado' | 'pontilhado'
}

/**
 * Padrão "10 maiores + Outros" (pedido 111, G-1 e G-3): só para barras horizontais de categoria nominal
 * (sistema, área, motivo, causa, projeto). Até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma
 * barra final "Outros (N substantivo)" com a soma. A tabela equivalente traz a lista completa.
 */
export interface AgruparBarras {
  /** Plural das categorias na barra e na frase ("sistemas", "áreas", "motivos", "causas", "projetos"). */
  substantivo: string
  /** Unidade da frase de leitura; sem ela vale `unidade`. */
  unidade?: string
  /** `false` quando a medida por categoria não soma (taxa, mediana): corta nas 10 primeiras, sem Outros (CA-11). */
  somavel?: boolean
  /**
   * `true` quando a barra fixa no fim não é da população contada (ex.: "Sem projeto" entre os projetos): a frase
   * dos 10 maiores não a soma ao total e diz à parte quanto ela tem.
   */
  fixasForaDaFrase?: boolean
}

export interface BarrasProps {
  categorias: readonly CategoriaBarra[]
  series: readonly SerieBarra[]
  /** `vertical` = colunas; `horizontal` = barras horizontais. */
  orientacao?: 'vertical' | 'horizontal'
  modo?: 'agrupado' | 'empilhado' | 'percentual'
  /**
   * Liga o total da coluna (dica, rótulo acessível e tabela) nas barras empilhadas. Só para contagens, que
   * somam com sentido; tempos (medianas por bloco, T1) e proporções ficam sem total (K-604).
   */
  somaTotal?: boolean
  /** Frase extra na dica de uma categoria (ex.: os tipos reunidos em "Outros tipos"); a dica da barra "Outros" do agrupamento tem precedência. */
  notaDaCategoria?: (rotulo: string) => string | undefined
  /** Unidade para eixo e tabela ("itens", "dias úteis", "%"). */
  unidade?: string
  /** Unidade só dos títulos das colunas da tabela, quando a célula é a contagem e o gráfico, o percentual (E2). */
  unidadeTabela?: string
  formatar?: (v: number) => string
  /**
   * Formato decidido pela célula (série da categoria), não pelo valor: vale na tabela, na dica e no rótulo
   * de acessibilidade da barra. O eixo e o rótulo da série única seguem `formatar`.
   */
  formatarCelula?: (v: number, chaveSerie: string, rotuloCategoria: string) => string
  referencias?: readonly ReferenciaBarra[]
  /**
   * Linhas verticais sobre categorias do eixo X (só em colunas). O rótulo fica escrito sobre a linha e a
   * descrição vai no `aria-label`; categoria que não existe no gráfico não desenha a linha.
   */
  marcasNaCategoria?: readonly MarcaNaCategoria[]
  /** Legenda das categorias com `cauda`; sem ela, a cauda não entra na legenda. */
  rotuloCauda?: string
  /** Título do eixo X (ex.: "Dias úteis até ficar pronto"): fica visível sob os rótulos. */
  tituloX?: string
  /** Título do eixo Y quando difere da unidade (ex.: "Itens"). */
  tituloY?: string
  /** Mostra todos os rótulos da categoria no eixo X, sem pular (histograma); quebra em duas linhas se preciso. */
  todosRotulos?: boolean
  /**
   * Faixa sombreada entre um mínimo e um máximo (ex.: vazão O4, e o molde de O3, O9 e T4), com a linha
   * de mediana em `referencias`. Entra na legenda; é desenhada atrás das barras.
   */
  faixa?: { min: number; max: number; rotulo: string }
  /** Série sobreposta como linha, em eixo à direita (ex.: "% vencidos"). */
  linha?: { chave: string; rotulo: string; unidade?: string; formatar?: (v: number) => string }
  /**
   * Número escrito acima do topo da pilha (ou da série `sobre`), no lugar da linha em eixo duplo (K-605 L6a).
   * Valor nulo não escreve rótulo. `soNaTabela` mantém só a coluna da tabela e da dica. `amostraPequena` lista
   * categorias cujo número sai entre parênteses.
   */
  rotuloNoTopo?: {
    chave: string
    rotulo: string
    formatar?: (v: number) => string
    sobre?: string
    soNaTabela?: boolean
    amostraPequena?: readonly string[]
  }
  /** Legenda e caption da tabela equivalente. */
  descricao: string
  /** Sem `altura`, a barra horizontal calcula: linhas x 32 + 56 px, no mínimo 200 e no máximo 480 se agrupar; sem agrupar, acima de 720 a área rola por dentro (CA-9); altura explícita nunca rola. */
  altura?: number
  agrupar?: AgruparBarras
  espaco?: number
  larguraRotulos?: number
  /** Esconde a legenda HTML (série única). */
  semLegenda?: boolean
  extra?: ReactNode
}

/** Série que carrega o rótulo: a última com valor na pilha, ou a maior barra quando não empilha. */
const serieDoTopo = (c: CategoriaBarra, cfg: readonly { chave: string }[], empilha: boolean) => {
  const com = cfg.filter((s) => c.valores[s.chave] != null)
  if (empilha) return com.at(-1)?.chave
  return com.reduce<string | undefined>(
    (m, s) => (m === undefined || (c.valores[s.chave] ?? 0) > (c.valores[m] ?? 0) ? s.chave : m),
    undefined,
  )
}

const traco = (t?: 'tracejado' | 'pontilhado') =>
  t === 'pontilhado' ? '2 4' : t === 'tracejado' ? '6 4' : undefined

/** Rótulo longo do eixo vira reticências; o nome completo fica no tooltip e na tabela. */
/** Largura abaixo da qual o rótulo do eixo cede espaço à barra (CA-19). */
const LARGURA_COMPACTA = 640
/** Largura por barra abaixo da qual o mês do eixo do O7 perde o ano ("mai/2026" vira "mai"). */
const LARGURA_MINIMA_MES_COM_ANO = 36
const BARRA_MINIMA = 120
const MARGEM_ESQUERDA = 4

/**
 * Abaixo de 640 px o rótulo ocupa no máximo 40% da largura e a barra fica com pelo menos 120 px (CA-19);
 * a barra mínima manda quando os dois limites brigam. De 640 px para cima vale a largura informada.
 */
export function larguraRotulosEfetiva(
  informada: number,
  largura: number | undefined,
  margemDireita: number,
): number {
  if (largura === undefined || largura >= LARGURA_COMPACTA) return informada
  const comBarra = largura - BARRA_MINIMA - MARGEM_ESQUERDA - margemDireita
  return Math.max(48, Math.min(informada, Math.floor(largura * 0.4), comBarra))
}

/** Margem direita do gráfico com o valor no fim da barra: 7 px por caractere do maior texto mais 16, no mínimo 40 (UX A2). */
export const margemDoValor = (maiorTexto: number): number =>
  Math.max(40, Math.ceil(maiorTexto * 7) + 16)

const truncar = (t: string, max: number) => (t.length > max ? `${t.slice(0, max - 1)}…` : t)

/** Quebra o rótulo em até `linhas` linhas por palavra; só o que passar da última linha vira reticências (K-688). */
export function quebrarRotulo(t: string, max: number, linhas = 2): string[] {
  const saida: string[] = []
  let resto = t
  while (resto.length > max && saida.length < linhas - 1) {
    // Prefere quebrar depois do " · " (a 2ª linha traz o complemento); sem ele, na última palavra que cabe (UX A2).
    const ponto = resto.lastIndexOf(' · ', max - 2)
    const corte = ponto > 0 ? ponto + 2 : resto.lastIndexOf(' ', max)
    const ate = corte > 0 ? corte : max
    saida.push(resto.slice(0, ate))
    resto = resto.slice(ate).trimStart()
  }
  saida.push(truncar(resto, max))
  return saida
}

/** Caracteres que cabem num rótulo do eixo de `largura` px antes das reticências. */
export const corteDoRotulo = (largura: number) => Math.floor(largura / 6.5)

interface TickProps {
  x?: number
  y?: number
  payload?: { value: string }
  maximo: number
}

/** Rótulo do eixo de categorias: quebra em duas linhas, reticências só no que sobrar, nome completo em `title` (CA-7, K-688). */
function RotuloEixo({ x = 0, y = 0, payload = { value: '' }, maximo }: TickProps) {
  const completo = payload.value
  const linhas = quebrarRotulo(completo, maximo)
  return (
    <text
      x={x - 4}
      y={y}
      dy={linhas.length > 1 ? -2 : 4}
      textAnchor="end"
      fill={EIXO.tick.fill}
      fontSize={EIXO.tick.fontSize}
    >
      <title>{completo}</title>
      {linhas.map((l, i) => (
        <tspan key={i} x={x - 4} dy={i === 0 ? 0 : 13}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

interface TickCurtoProps {
  x?: number
  y?: number
  payload?: { value: string }
  porRotulo: ReadonlyMap<string, { curto: string; mes?: string }>
  /** Pouco espaço por barra (menos de 36 px): o mês perde o ano, que fica na tabela e no tooltip. */
  estreito?: boolean
}

/** Rótulo curto do eixo X (O7-1): a letra da barra e, quando houver, o mês numa segunda linha, sem truncar. */
function RotuloCurto({
  x = 0,
  y = 0,
  payload = { value: '' },
  porRotulo,
  estreito,
}: TickCurtoProps) {
  const eixo = porRotulo.get(payload.value) ?? { curto: payload.value }
  return (
    <text
      x={x}
      y={y}
      dy={12}
      textAnchor="middle"
      fill={EIXO.tick.fill}
      fontSize={EIXO.tick.fontSize}
    >
      <title>{payload.value}</title>
      {eixo.curto}
      {eixo.mes && (
        <tspan x={x - 4} dy={14} textAnchor="start">
          {estreito ? eixo.mes.split('/')[0] : eixo.mes}
        </tspan>
      )}
    </text>
  )
}

interface RotuloMarcaProps {
  x: number
  y: number
  rotulo: string
  categoria: string
  indice: number
  /** Marca nas últimas faixas: o texto termina na linha em vez de começar nela, para não sair do gráfico. */
  noFim?: boolean
}

/** O viewBox da linha de referência é cartesiano (x, y do topo); o tipo do recharts também admite o polar. */
const xDaMarca = (v: unknown): number => (v as { x?: number } | undefined)?.x ?? 0
const yDaMarca = (v: unknown): number => (v as { y?: number } | undefined)?.y ?? 0

/** Rótulo escrito sobre a linha da marca; marcas seguidas alternam a altura para não se sobrepor. */
function RotuloMarca({ x, y, rotulo, categoria, indice, noFim = false }: RotuloMarcaProps) {
  return (
    <text
      x={noFim ? x - 4 : x + 4}
      y={y + 12 + (indice % 2) * 14}
      textAnchor={noFim ? 'end' : 'start'}
      fill="var(--texto)"
      fontSize={EIXO.tick.fontSize}
      fontWeight={600}
      role="img"
      aria-label={`${rotulo}, na faixa ${categoria}`}
    >
      {rotulo}
    </text>
  )
}

/** Colunas ou barras (simples, agrupadas, empilhadas, 100%). Padrão listrado em períodos em andamento. */
export function Barras({
  categorias,
  series,
  orientacao = 'vertical',
  modo = 'agrupado',
  somaTotal = false,
  unidade = 'itens',
  unidadeTabela,
  formatar = (v) => fmtInteiro(v),
  formatarCelula,
  referencias = [],
  marcasNaCategoria = [],
  rotuloCauda,
  tituloX,
  tituloY,
  todosRotulos,
  faixa,
  linha,
  rotuloNoTopo,
  descricao,
  altura: alturaInformada,
  agrupar,
  notaDaCategoria,
  espaco,
  larguraRotulos: larguraInformada = 110,
  semLegenda,
  extra,
}: BarrasProps) {
  const horizontal = orientacao === 'horizontal'
  const { tocado, definir } = useLeituraAoToque()
  const [larguraGrafico, setLarguraGrafico] = useState<number>()
  const plano =
    agrupar && horizontal
      ? planejar(
          categorias,
          series.map((s) => s.chave),
          modo,
          agrupar,
        )
      : undefined
  const noGrafico: readonly CategoriaBarra[] = plano
    ? [...plano.visiveis, ...(plano.outros ? [plano.outros] : []), ...plano.fixas]
    : categorias
  // Altura do desenho: a informada ou, na barra horizontal, linhas x 32 + 56. O agrupado nunca passa de 480 px
  // (10 maiores + Outros + fixas); o domínio fechado passa de 720 px com mais de 21 linhas, e então rola por dentro (CA-9).
  const altura =
    alturaInformada ??
    (horizontal
      ? Math.min(alturaCompleta(noGrafico.length), plano ? ALTURA_MAXIMA_AGRUPADO : Infinity)
      : 260)
  // Altura explícita manda e nunca rola (CA-17): quem a informa responde pelo espaço que dá ao gráfico.
  const rolar = alturaInformada === undefined && horizontal && altura > ALTURA_MAXIMA_FECHADO
  // Rótulo do eixo só com espaço: abaixo de 24 px por linha, pula rótulos em vez de sobrepor (CA-6).
  // O rótulo de duas linhas (K-688) ocupa uns 25 px (dy -2 e +13): o mínimo conta a altura de 2 linhas quando algum rótulo quebra.
  const porLinha = (altura - ALTURA_FOLGA) / Math.max(1, noGrafico.length)
  const minimoRotulo = noGrafico.some((c) => c.rotulo.length > corteDoRotulo(larguraInformada))
    ? ALTURA_MINIMA_ROTULO_2_LINHAS
    : ALTURA_MINIMA_ROTULO
  const saltoRotulo = porLinha >= minimoRotulo ? 0 : Math.ceil(minimoRotulo / porLinha) - 1
  const dados = noGrafico.map((c) => ({
    __rotulo: c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo,
    __andamento: c.emAndamento ?? false,
    __outros: c.outros !== undefined,
    __cauda: c.cauda ?? false,
    ...c.valores,
  }))
  const eixoCurto = new Map(
    noGrafico.flatMap((c) =>
      c.eixo ? [[c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo, c.eixo] as const] : [],
    ),
  )
  const uid = uidSvg(useId())
  // Duas ou mais séries sem padrão informado: cada uma recebe um padrão por posição (cor nunca é o único canal, A6).
  // Série sem nenhum valor em nenhuma categoria não entra: nem na legenda, nem na tabela, nem no desenho.
  // Cor e padrão presos à posição da série na lista completa recebida (antes do filtro): quando uma série some,
  // as demais mantêm cor e padrão (K-366).
  const empilha = modo !== 'agrupado'
  // Toda série é sólida, empilhada ou não: nenhuma recebe textura automática (K-605 L5a, critério 98 pela legenda,
  // rótulo, dica e tabela). Textura só vem de quem a pede: listras (em andamento) e cruzado (acima do limite).
  const cfg = series
    .map((s, i) => ({
      ...s,
      cor: s.cor ?? corNaPosicao(i),
      padrao: empilha ? 'liso' : (s.padrao ?? 'liso'),
    }))
    .filter((s) => categorias.some((c) => c.valores[s.chave] != null))
  // Dica e tabela das empilhadas trazem o total da coluna primeiro: soma dos valores recebidos, sem métrica nova.
  // Fora do percentual e de unidade em %, onde os valores já são proporções e a soma não é contagem.
  const comTotal = somaTotal && modo === 'empilhado' && unidade !== '%'
  const totalDe = (c: CategoriaBarra) => cfg.reduce((t, s) => t + (c.valores[s.chave] ?? 0), 0)
  const semValor = (c: CategoriaBarra) => cfg.every((s) => c.valores[s.chave] == null)
  const textoTotal = (c: CategoriaBarra) =>
    textoTotalDica(c.rotulo, formatar(totalDe(c)), unidade, c.emAndamento)
  const totais = new Map(
    comTotal
      ? noGrafico
          .filter((c) => !semValor(c))
          .map(
            (c) =>
              [c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo, textoTotal(c)] as const,
          )
      : [],
  )
  const fmtEixo = (v: number) => (modo === 'percentual' ? `${Math.round(v * 100)}%` : formatar(v))

  const agrupou =
    plano !== undefined && (plano.demais.length > 0 || plano.semEstatistica.length > 0)
  // A1 do QA do F2: a tabela diz em que faixa cai cada marca e quais faixas são a cauda.
  const comObservacao =
    !horizontal &&
    (marcasNaCategoria.length > 0 || (!!rotuloCauda && categorias.some((c) => c.cauda)))
  const observacao = (c: CategoriaBarra) =>
    [
      ...marcasNaCategoria.filter((m) => m.categoria === c.rotulo).map((m) => m.rotulo),
      ...(rotuloCauda && c.cauda ? [rotuloCauda] : []),
    ].join('; ') || '—'
  const colunas = [
    { chave: '__cat', titulo: 'Categoria' },
    ...cfg.map((s) => ({
      chave: s.chave,
      titulo: `${s.rotulo} (${unidadeTabela ?? unidade})`,
      alinhar: 'direita' as const,
    })),
    ...(comTotal
      ? [{ chave: '__total', titulo: `Total (${unidade})`, alinhar: 'direita' as const }]
      : []),
    ...(linha
      ? [
          {
            chave: '__linha',
            titulo: `${linha.rotulo}${linha.unidade ? ` (${linha.unidade})` : ''}`,
            alinhar: 'direita' as const,
          },
        ]
      : []),
    ...(rotuloNoTopo
      ? [{ chave: '__topo', titulo: rotuloNoTopo.rotulo, alinhar: 'direita' as const }]
      : []),
    ...(agrupou ? [{ chave: '__no', titulo: 'No gráfico' }] : []),
    ...(comObservacao ? [{ chave: '__obs', titulo: 'Marcas e cauda' }] : []),
  ]
  const naTabela = plano ? plano.todas : categorias
  const textoTopo = (v: number | null | undefined) =>
    v == null || !rotuloNoTopo ? undefined : (rotuloNoTopo.formatar ?? formatar)(v)
  const linhasCategorias = naTabela.map((c) => ({
    __cat: c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo,
    ...(plano && agrupou
      ? {
          __no:
            plano.visiveis.includes(c) || plano.fixas.includes(c)
              ? NO_GRAFICO.propria
              : plano.demais.includes(c) && plano.somavel
                ? NO_GRAFICO.outros
                : NO_GRAFICO.tabela,
        }
      : {}),
    ...Object.fromEntries(
      cfg.map((s) => [
        s.chave,
        c.valores[s.chave] == null
          ? '—'
          : (formatarCelula?.(c.valores[s.chave] as number, s.chave, c.rotulo) ??
            formatar(c.valores[s.chave] as number)),
      ]),
    ),
    ...(comTotal ? { __total: semValor(c) ? '—' : formatar(totalDe(c)) } : {}),
    ...(comObservacao ? { __obs: observacao(c) } : {}),
    ...(linha
      ? {
          __linha:
            c.valores[linha.chave] == null
              ? '—'
              : (linha.formatar ?? formatar)(c.valores[linha.chave] as number),
        }
      : {}),
    ...(rotuloNoTopo ? { __topo: textoTopo(c.valores[rotuloNoTopo.chave]) ?? '—' } : {}),
  }))
  // Total da tabela agrupada: a soma das linhas fecha com o total do cartão (CA-8). Só quando a medida soma
  // (UX A1) e, no percentual, só quando os valores são contagens (T5); com percentuais (E7) a soma não fecha (UX A6).
  const somaNaTabela =
    plano !== undefined &&
    plano.somavel &&
    (modo !== 'percentual' || !categorias.some((c) => c.contagens))
  const linhas =
    agrupou && somaNaTabela
      ? [
          ...linhasCategorias,
          {
            __cat: 'Total',
            ...Object.fromEntries(
              cfg.map((s) => [
                s.chave,
                formatar(plano.todas.reduce((t, c) => t + (c.valores[s.chave] ?? 0), 0)),
              ]),
            ),
            ...(comTotal
              ? { __total: formatar(plano.todas.reduce((t, c) => t + totalDe(c), 0)) }
              : {}),
            __no: '',
          },
        ]
      : linhasCategorias

  const legenda: ItemLegenda[] = cfg.map((s) => ({
    rotulo: s.rotulo,
    cor: s.cor,
    padrao: s.padrao,
    ...(s.papel ? { papel: s.papel } : {}),
  }))
  // Faixa mín a máx: tinta clara neutra com borda, sem textura (a amostra sólida neutra a representa).
  if (faixa) legenda.push({ rotulo: faixa.rotulo, cor: 7, papel: 'neutra' })
  for (const r of referencias)
    legenda.push({ rotulo: r.rotulo, cor: 7, traco: r.traco ?? 'tracejado' })
  const marcas = horizontal
    ? []
    : marcasNaCategoria.filter((m) => noGrafico.some((c) => c.rotulo === m.categoria))
  for (const m of marcas)
    legenda.push({ rotulo: m.rotulo, cor: 7, traco: m.traco, ...(m.cor ? { corCss: m.cor } : {}) })
  if (rotuloCauda && noGrafico.some((c) => c.cauda))
    legenda.push({ rotulo: rotuloCauda, cor: 7, padrao: 'listras' })
  if (linha) legenda.push({ rotulo: linha.rotulo, cor: 7, traco: 'solido' })
  const legendaTopo: ItemLegenda[] =
    rotuloNoTopo && !rotuloNoTopo.soNaTabela && !horizontal
      ? [
          { rotulo: `Número sobre a coluna: ${rotuloNoTopo.rotulo}`, cor: 7, soTexto: true },
          ...(rotuloNoTopo.amostraPequena?.length
            ? [{ rotulo: 'Entre parênteses: amostra pequena', cor: 7 as const, soTexto: true }]
            : []),
        ]
      : []
  const porColuna = (larguraGrafico ?? 640) / Math.max(1, noGrafico.length)
  const rotuloDoTopo = (
    props: { x?: unknown; y?: unknown; width?: unknown; index?: number },
    chave: string,
  ) => {
    const c = props.index === undefined ? undefined : noGrafico[props.index]
    if (!c || !rotuloNoTopo) return null
    const topo = rotuloNoTopo.sobre ?? serieDoTopo(c, cfg, empilha)
    const texto = textoTopo(c.valores[rotuloNoTopo.chave])
    // Colunas estreitas (< 32 px): só as alternadas, a começar pela última categoria (CA-4).
    const pula = porColuna < 32 && (noGrafico.length - 1 - (props.index ?? 0)) % 2 !== 0
    if (topo !== chave || texto === undefined || pula) return null
    return (
      <text
        x={Number(props.x) + Number(props.width) / 2}
        y={Number(props.y) - 5}
        textAnchor="middle"
        fill="var(--texto)"
        fontSize={12}
        data-testid="barras-rotulo-topo"
      >
        {rotuloNoTopo.amostraPequena?.includes(c.rotulo) ? `(${texto})` : texto}
      </text>
    )
  }
  if (categorias.some((c) => c.emAndamento))
    legenda.push({ rotulo: 'Em andamento (fora das estatísticas)', cor: 7, padrao: 'listras' })

  const unidadeFrase = agrupar?.unidade ?? unidade
  // `plano` só existe com `agrupar`: o substantivo nunca falta quando a frase é escrita.
  const substantivo = agrupar?.substantivo ?? ''
  const textoOutros = plano?.outros
    ? `${plano.outros.rotulo.replace(/^Outros \(/, 'Outros: ').replace(/\)$/, '')}, ${formatar(plano.volumeOutros)} ${unidadeFrase}. A lista está em Ver como tabela.`
    : undefined
  const totalFrase = plano
    ? plano.volumeVisiveis +
      plano.volumeOutros +
      plano.volumeSemEstatistica +
      (agrupar?.fixasForaDaFrase ? 0 : plano.volumeFixas)
    : 0
  const unico = cfg.length === 1 && modo === 'agrupado'
  const mostraValor = unico && horizontal && plano !== undefined
  // Margem do valor no fim da barra: medida pelo maior texto, não fixa (UX A2).
  const maiorValor = mostraValor
    ? noGrafico.reduce(
        (m, c) => cfg.reduce((mm, s) => Math.max(mm, formatar(c.valores[s.chave] ?? 0).length), m),
        0,
      )
    : 0
  const margemDireita = linha ? 8 : mostraValor ? margemDoValor(maiorValor) : 16
  const larguraRotulos = larguraRotulosEfetiva(larguraInformada, larguraGrafico, margemDireita)
  const notas = plano && (
    <>
      {plano.outros && (
        <p className="mt-2 text-sm text-texto-2" data-testid="barras-frase-outros">
          Os {LIMITE_MAIORES} maiores somam {formatar(plano.volumeVisiveis)} de{' '}
          {formatar(totalFrase)} {unidadeFrase} (
          {fmtInteiro(Math.round((plano.volumeVisiveis / Math.max(1, totalFrase)) * 100))}
          %). Outros: {fmtInteiro(plano.demais.length)} {agrupar?.substantivo},{' '}
          {formatar(plano.volumeOutros)} {unidadeFrase}.
          {plano.semEstatistica.length > 0 &&
            ` Fora do gráfico por não ter valor calculado: ${fmtInteiro(plano.semEstatistica.length)} ${substantivo}, ${formatar(plano.volumeSemEstatistica)} ${unidadeFrase}.`}
          {agrupar?.fixasForaDaFrase &&
            plano.fixas.length > 0 &&
            ` ${plano.fixas.map((f) => f.rotulo).join(', ')}: ${formatar(plano.volumeFixas)} ${unidadeFrase}, fora desta conta.`}
        </p>
      )}
      {plano.demais.length > 0 && !plano.somavel && (
        <p className="mt-2 text-sm text-texto-2" data-testid="barras-aviso-corte">
          Mostrando {LIMITE_MAIORES} de {fmtInteiro(plano.demais.length + plano.visiveis.length)}.
          As demais estão em Ver como tabela.
        </p>
      )}
      {plano.semEstatistica.length > 0 && (
        <p className="mt-2 text-sm text-texto-2" data-testid="barras-aviso-sem-estatistica">
          {fmtInteiro(plano.semEstatistica.length)} {agrupar?.substantivo} sem valor calculado:
          ficam fora do gráfico e de Outros, só em Ver como tabela.
        </p>
      )}
    </>
  )

  return (
    <GraficoBase
      altura={altura}
      faixa={
        <FaixaLeitura
          linhas={cfg.length + (linha || rotuloNoTopo ? 1 : 0)}
          leitura={
            tocado === null
              ? null
              : leituraDaLinha(
                  dados.find((d) => d.__rotulo === tocado),
                  tocado,
                  [
                    ...cfg,
                    ...(linha
                      ? [
                          {
                            chave: linha.chave,
                            rotulo: linha.rotulo,
                            ...(linha.unidade ? { unidade: linha.unidade } : {}),
                            ...(linha.formatar ? { formatar: linha.formatar } : {}),
                          },
                        ]
                      : rotuloNoTopo
                        ? [
                            {
                              chave: rotuloNoTopo.chave,
                              rotulo: rotuloNoTopo.rotulo,
                              ...(rotuloNoTopo.formatar ? { formatar: rotuloNoTopo.formatar } : {}),
                            },
                          ]
                        : []),
                  ],
                  formatar,
                  unidade,
                )
          }
        />
      }
      {...(rolar
        ? {
            rolagem: {
              visivel: ALTURA_MAXIMA_FECHADO,
              rotulo: `${descricao}: ${fmtInteiro(noGrafico.length)} categorias, role para ver todas`,
            },
          }
        : {})}
      tabela={{ legenda: descricao, colunas, linhas }}
      legenda={
        <>
          {semLegenda ? (
            legendaTopo.length > 0 && <Legenda itens={legendaTopo} />
          ) : (
            <Legenda itens={[...legenda, ...legendaTopo]} />
          )}
          {notas}
          {extra}
        </>
      }
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 640, height: altura }}
        onResize={(largura) => setLarguraGrafico(largura)}
      >
        <ComposedChart
          data={dados}
          layout={horizontal ? 'vertical' : 'horizontal'}
          {...(modo === 'percentual' ? { stackOffset: 'expand' as const } : {})}
          {...(espaco !== undefined ? { barCategoryGap: espaco } : {})}
          margin={{
            top: rotuloNoTopo && !rotuloNoTopo.soNaTabela ? 22 : 8,
            right: margemDireita,
            bottom: 4,
            left: 4,
          }}
        >
          <PadroesSvg uid={uid} />
          <LeitorDeToque aoMudar={definir} />
          <CartesianGrid
            stroke={EIXO.grade}
            strokeDasharray="3 3"
            vertical={horizontal}
            horizontal={!horizontal}
          />
          {horizontal ? (
            <>
              <XAxis
                type="number"
                tick={EIXO.tick}
                stroke={EIXO.stroke}
                tickFormatter={fmtEixo}
                label={{
                  value: modo === 'percentual' ? '%' : unidade,
                  position: 'insideBottomRight',
                  offset: -2,
                  style: { fill: 'var(--texto-2)', fontSize: 12 },
                }}
              />
              <YAxis
                type="category"
                dataKey="__rotulo"
                stroke={EIXO.stroke}
                width={larguraRotulos}
                interval={saltoRotulo}
                tick={<RotuloEixo maximo={corteDoRotulo(larguraRotulos)} />}
              />
            </>
          ) : (
            <>
              <XAxis
                type="category"
                dataKey="__rotulo"
                stroke={EIXO.stroke}
                {...(eixoCurto.size
                  ? {
                      tick: (
                        <RotuloCurto
                          porRotulo={eixoCurto}
                          estreito={
                            larguraGrafico !== undefined &&
                            larguraGrafico / Math.max(1, noGrafico.length) <
                              LARGURA_MINIMA_MES_COM_ANO
                          }
                        />
                      ),
                      interval: 0,
                      height: 44,
                    }
                  : todosRotulos
                    ? { tick: EIXO.tick, interval: 0, height: tituloX ? 58 : 40 }
                    : { tick: EIXO.tick, interval: 'preserveStartEnd' as const, minTickGap: 8 })}
                {...(tituloX
                  ? {
                      label: {
                        value: tituloX,
                        position: 'insideBottom' as const,
                        offset: 0,
                        style: { fill: 'var(--texto-2)', fontSize: 12 },
                      },
                    }
                  : {})}
              />
              <YAxis
                yAxisId="esq"
                type="number"
                tick={EIXO.tick}
                stroke={EIXO.stroke}
                tickFormatter={fmtEixo}
                width={60}
                label={rotuloEixoY(modo === 'percentual' ? '%' : (tituloY ?? unidade))}
              />
              {linha && (
                <YAxis
                  yAxisId="dir"
                  orientation="right"
                  type="number"
                  tick={EIXO.tick}
                  stroke={EIXO.stroke}
                  width={60}
                  label={rotuloEixoY(linha.unidade ?? unidade, 'dir')}
                  tickFormatter={(v: number) => (linha.formatar ?? formatar)(v)}
                />
              )}
            </>
          )}
          <Tooltip
            content={
              <TooltipTema
                formatar={(v, k, rotulo) =>
                  k === linha?.chave
                    ? (linha.formatar ?? formatar)(v)
                    : (formatarCelula?.(v, k, String(rotulo ?? '')) ?? formatar(v))
                }
                {...(comTotal
                  ? {
                      total: (rotulo: string | number) => totais.get(String(rotulo)),
                      unidade,
                      cores: Object.fromEntries(cfg.map((s) => [s.chave, corDaSerie(s)])),
                    }
                  : {})}
                {...(rotuloNoTopo
                  ? {
                      depois: (rotulo: string | number) => {
                        const c = noGrafico.find(
                          (x) =>
                            (x.emAndamento ? `${x.rotulo} (em andamento)` : x.rotulo) ===
                            String(rotulo),
                        )
                        const t = c && textoTopo(c.valores[rotuloNoTopo.chave])
                        return t ? `${rotuloNoTopo.rotulo}: ${t}` : undefined
                      },
                    }
                  : {})}
                {...(plano?.outros || notaDaCategoria
                  ? {
                      nota: (rotulo: string | number) =>
                        (rotulo === plano?.outros?.rotulo ? textoOutros : undefined) ??
                        notaDaCategoria?.(String(rotulo)),
                    }
                  : {})}
              />
            }
            cursor={{ fill: 'var(--superficie-2)' }}
          />
          {faixa && (
            <ReferenceArea
              {...(horizontal
                ? { x1: faixa.min, x2: faixa.max }
                : { y1: faixa.min, y2: faixa.max, yAxisId: 'esq' })}
              fill="var(--serie-neutra)"
              fillOpacity={0.6}
              stroke="var(--serie-neutra-borda)"
              strokeWidth={1}
              strokeDasharray="4 3"
              ifOverflow="extendDomain"
            />
          )}
          {referencias.map((r) => (
            <ReferenceLine
              key={r.rotulo}
              {...(horizontal ? { x: r.valor } : { y: r.valor, yAxisId: 'esq' })}
              stroke="var(--texto)"
              strokeDasharray={traco(r.traco) ?? '6 4'}
            />
          ))}
          {marcas.map((m, i) => {
            const alvo = noGrafico.find((c) => c.rotulo === m.categoria)
            const x = alvo?.emAndamento ? `${alvo.rotulo} (em andamento)` : m.categoria
            return (
              <ReferenceLine
                key={`${m.rotulo}-${m.categoria}`}
                x={x}
                yAxisId="esq"
                stroke={m.cor ?? 'var(--texto)'}
                strokeWidth={2}
                strokeDasharray={
                  m.traco === 'tracejado' ? '6 4' : m.traco === 'pontilhado' ? '2 4' : undefined
                }
                label={{
                  content: (props) => (
                    <RotuloMarca
                      x={xDaMarca(props.viewBox)}
                      y={yDaMarca(props.viewBox)}
                      rotulo={m.rotulo}
                      categoria={m.categoria}
                      indice={i}
                      noFim={
                        noGrafico.findIndex((c) => c.rotulo === m.categoria) >= noGrafico.length - 2
                      }
                    />
                  ),
                }}
                ifOverflow="visible"
              />
            )
          })}
          {cfg.map((s) => (
            <Bar
              key={s.chave}
              dataKey={s.chave}
              name={s.rotulo}
              {...(horizontal ? {} : { yAxisId: 'esq' })}
              {...(empilha ? { stackId: 'pilha' } : {})}
              fill={preenchimento(s.padrao, s.cor, uid, s.papel)}
              stroke={bordaDoPapel(s.papel) ?? (empilha ? 'var(--superficie)' : corDaSerie(s))}
              strokeWidth={
                s.papel === 'neutra' ? 1.5 : empilha ? 2 : s.padrao === 'contorno' ? 2 : 1
              }
              isAnimationActive={false}
            >
              {dados.map((d, i) => {
                // Outros em cor neutra quando há uma série só; empilhado mantém as cores e o texto do rótulo (CA-16).
                const neutro = d.__outros && unico
                const cor = neutro ? 7 : s.cor
                return (
                  <Cell
                    key={i}
                    fill={
                      d.__andamento || d.__cauda
                        ? preenchimento('listras', cor, uid)
                        : preenchimento(
                            neutro ? 'liso' : s.padrao,
                            cor,
                            uid,
                            neutro ? undefined : s.papel,
                          )
                    }
                    stroke={
                      neutro
                        ? empilha
                          ? 'var(--superficie)'
                          : corSerie(cor)
                        : (bordaDoPapel(s.papel) ??
                          (empilha ? 'var(--superficie)' : corDaSerie(s, cor)))
                    }
                    strokeWidth={
                      s.papel === 'neutra' && !neutro
                        ? 1.5
                        : empilha
                          ? 2
                          : s.padrao === 'contorno'
                            ? 2
                            : 1
                    }
                    {...(comTotal && noGrafico[i] && !semValor(noGrafico[i])
                      ? {
                          role: 'img',
                          'aria-label': `${textoTotal(noGrafico[i])}. ${s.rotulo}: ${formatarCelula?.(noGrafico[i].valores[s.chave] ?? 0, s.chave, noGrafico[i].rotulo) ?? formatar(noGrafico[i].valores[s.chave] ?? 0)} ${unidade}`,
                        }
                      : {})}
                  />
                )
              })}
              {rotuloNoTopo && !rotuloNoTopo.soNaTabela && !horizontal && (
                <LabelList content={(p) => rotuloDoTopo(p, s.chave)} />
              )}
              {unico && horizontal && plano && (
                <LabelList
                  dataKey={s.chave}
                  position="right"
                  formatter={(v: unknown) => formatar(Number(v))}
                  style={{ fill: 'var(--texto)', fontSize: 12 }}
                />
              )}
            </Bar>
          ))}
          {linha && !horizontal && (
            <Line
              yAxisId="dir"
              dataKey={linha.chave}
              name={linha.rotulo}
              type="monotone"
              stroke="var(--texto)"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </GraficoBase>
  )
}
