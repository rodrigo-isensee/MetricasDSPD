/* eslint-disable @typescript-eslint/no-deprecated -- Cell ainda é a forma suportada de pintar barras individuais (padrão listrado em período em andamento) */
import { useId, type ReactNode } from 'react'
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
import { GraficoBase } from './GraficoBase'
import { Legenda, type ItemLegenda } from './Legenda'
import { PadroesSvg } from './PadroesSvg'
import {
  ALTURA_FOLGA,
  ALTURA_MAXIMA_AGRUPADO,
  ALTURA_MAXIMA_FECHADO,
  ALTURA_MINIMA_ROTULO,
  LIMITE_MAIORES,
  LIMITE_TODAS,
  alturaAutomatica,
  cortarMaiores,
  ordenarPorVolume,
} from './agruparMaiores'
import {
  EIXO,
  PADROES,
  rotuloEixoY,
  corNaPosicao,
  corSerie,
  preenchimento,
  uidSvg,
  type IndiceCor,
  type Padrao,
} from './tema'
import { TooltipTema } from './TooltipTema'

export interface SerieBarra {
  chave: string
  rotulo: string
  cor?: IndiceCor
  padrao?: Padrao
}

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
  /** Marca a barra "Outros" montada pelo componente: quantas categorias ela reúne. */
  outros?: number
  /** Mês/semana em andamento: desenhado com padrão listrado e rótulo (D9). */
  emAndamento?: boolean
  valores: Record<string, number | null>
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
}

export interface BarrasProps {
  categorias: readonly CategoriaBarra[]
  series: readonly SerieBarra[]
  /** `vertical` = colunas; `horizontal` = barras horizontais. */
  orientacao?: 'vertical' | 'horizontal'
  modo?: 'agrupado' | 'empilhado' | 'percentual'
  /** Unidade para eixo e tabela ("itens", "dias úteis", "%"). */
  unidade?: string
  formatar?: (v: number) => string
  referencias?: readonly ReferenciaBarra[]
  /**
   * Faixa sombreada entre um mínimo e um máximo (ex.: vazão O4, e o molde de O3, O9 e T4), com a linha
   * de mediana em `referencias`. Entra na legenda; é desenhada atrás das barras.
   */
  faixa?: { min: number; max: number; rotulo: string }
  /** Série sobreposta como linha, em eixo à direita (ex.: "% vencidos"). */
  linha?: { chave: string; rotulo: string; unidade?: string; formatar?: (v: number) => string }
  /** Legenda e caption da tabela equivalente. */
  descricao: string
  /** Sem `altura`, a barra horizontal calcula: linhas x 32 + 56 px, entre 200 e 480 (720 sem agrupar). */
  altura?: number
  agrupar?: AgruparBarras
  espaco?: number
  larguraRotulos?: number
  /** Esconde a legenda HTML (série única). */
  semLegenda?: boolean
  extra?: ReactNode
}

const traco = (t?: 'tracejado' | 'pontilhado') =>
  t === 'pontilhado' ? '2 4' : t === 'tracejado' ? '6 4' : undefined

/** Rótulo longo do eixo vira reticências; o nome completo fica no tooltip e na tabela. */
const truncar = (t: string, max: number) => (t.length > max ? `${t.slice(0, max - 1)}…` : t)

const NO_GRAFICO = {
  propria: 'Barra própria',
  outros: 'Dentro de Outros',
  tabela: 'Só na tabela',
} as const

interface Plano {
  /** Todas as categorias, na ordem do gráfico (tabela equivalente). */
  todas: CategoriaBarra[]
  visiveis: CategoriaBarra[]
  demais: CategoriaBarra[]
  /** Barra final "Outros", quando a medida soma. */
  outros?: CategoriaBarra
  /** Categorias sem estatística publicada (menos de 20 itens): só na tabela (CA-13). */
  semEstatistica: CategoriaBarra[]
  volumeVisiveis: number
  volumeOutros: number
  somavel: boolean
}

/** Ordena, corta e soma "Outros" (CA-1 a CA-4, CA-11 a CA-13). Até 12 categorias, nada é cortado. */
function planejar(
  categorias: readonly CategoriaBarra[],
  chaves: readonly string[],
  modo: 'agrupado' | 'empilhado' | 'percentual',
  agrupar: AgruparBarras,
): Plano {
  const volume = (c: CategoriaBarra) =>
    c.total ?? chaves.reduce((t, k) => t + (c.valores[k] ?? 0), 0)
  const nome = (c: CategoriaBarra) => c.rotulo
  const somavel = agrupar.somavel !== false
  const agrupa = categorias.length > LIMITE_TODAS
  const publicavel = (c: CategoriaBarra) => !agrupa || chaves.some((k) => c.valores[k] != null)
  const ordenadas = ordenarPorVolume(categorias.filter(publicavel), volume, nome)
  const semEstatistica = ordenarPorVolume(
    categorias.filter((c) => !publicavel(c)),
    volume,
    nome,
  )
  const { visiveis, demais } = cortarMaiores(ordenadas)
  const volumeVisiveis = visiveis.reduce((t, c) => t + volume(c), 0)
  const volumeOutros = demais.reduce((t, c) => t + volume(c), 0)
  let outros: CategoriaBarra | undefined
  if (demais.length > 0 && somavel) {
    const porContagem = modo === 'percentual' && demais.some((c) => c.contagens)
    outros = {
      rotulo: `Outros (${fmtInteiro(demais.length)} ${agrupar.substantivo})`,
      outros: demais.length,
      total: volumeOutros,
      valores: Object.fromEntries(
        chaves.map((k) => {
          if (porContagem) {
            const soma = demais.reduce((t, c) => t + (c.contagens?.[k] ?? 0), 0)
            return [k, volumeOutros > 0 ? (soma / volumeOutros) * 100 : null]
          }
          const vs = demais.map((c) => c.valores[k]).filter((v): v is number => v != null)
          return [k, vs.length > 0 ? vs.reduce((t, v) => t + v, 0) : null]
        }),
      ),
    }
  }
  return {
    todas: [...ordenadas, ...semEstatistica],
    visiveis,
    demais,
    ...(outros ? { outros } : {}),
    semEstatistica,
    volumeVisiveis,
    volumeOutros,
    somavel,
  }
}

interface TickProps {
  x?: number
  y?: number
  payload?: { value: string }
  maximo: number
}

/** Rótulo do eixo de categorias: truncado com reticências e com o nome completo em `title` (CA-7). */
function RotuloEixo({ x = 0, y = 0, payload, maximo }: TickProps) {
  const completo = payload?.value ?? ''
  return (
    <text
      x={x - 4}
      y={y}
      dy={4}
      textAnchor="end"
      fill={EIXO.tick.fill}
      fontSize={EIXO.tick.fontSize}
    >
      <title>{completo}</title>
      {truncar(completo, maximo)}
    </text>
  )
}

/** Colunas ou barras (simples, agrupadas, empilhadas, 100%). Padrão listrado em períodos em andamento. */
export function Barras({
  categorias,
  series,
  orientacao = 'vertical',
  modo = 'agrupado',
  unidade = 'itens',
  formatar = (v) => fmtInteiro(v),
  referencias = [],
  faixa,
  linha,
  descricao,
  altura: alturaInformada,
  agrupar,
  espaco,
  larguraRotulos = 110,
  semLegenda,
  extra,
}: BarrasProps) {
  const horizontal = orientacao === 'horizontal'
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
    ? [...plano.visiveis, ...(plano.outros ? [plano.outros] : [])]
    : categorias
  const altura =
    alturaInformada ??
    (horizontal
      ? alturaAutomatica(noGrafico.length, plano ? ALTURA_MAXIMA_AGRUPADO : ALTURA_MAXIMA_FECHADO)
      : 260)
  // Rótulo do eixo só com espaço: abaixo de 24 px por linha, pula rótulos em vez de sobrepor (CA-6).
  const porLinha = (altura - ALTURA_FOLGA) / Math.max(1, noGrafico.length)
  const saltoRotulo =
    porLinha >= ALTURA_MINIMA_ROTULO ? 0 : Math.ceil(ALTURA_MINIMA_ROTULO / porLinha) - 1
  const dados = noGrafico.map((c) => ({
    __rotulo: c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo,
    __andamento: c.emAndamento ?? false,
    __outros: c.outros !== undefined,
    ...c.valores,
  }))
  const uid = uidSvg(useId())
  // Duas ou mais séries sem padrão informado: cada uma recebe um padrão por posição (cor nunca é o único canal, A6).
  // Série sem nenhum valor em nenhuma categoria não entra: nem na legenda, nem na tabela, nem no desenho.
  // Cor e padrão presos à posição da série na lista completa recebida (antes do filtro): quando uma série some,
  // as demais mantêm cor e padrão (K-366).
  const semPadrao = series.filter((s) => !s.padrao).length
  const cfg = series
    .map((s, i) => ({
      ...s,
      cor: s.cor ?? corNaPosicao(i),
      padrao: s.padrao ?? (semPadrao >= 2 ? (PADROES[i % PADROES.length] as Padrao) : 'liso'),
    }))
    .filter((s) => categorias.some((c) => c.valores[s.chave] != null))
  const empilha = modo !== 'agrupado'
  const fmtEixo = (v: number) => (modo === 'percentual' ? `${Math.round(v * 100)}%` : formatar(v))

  const agrupou =
    plano !== undefined && (plano.demais.length > 0 || plano.semEstatistica.length > 0)
  const colunas = [
    { chave: '__cat', titulo: 'Categoria' },
    ...cfg.map((s) => ({
      chave: s.chave,
      titulo: `${s.rotulo} (${unidade})`,
      alinhar: 'direita' as const,
    })),
    ...(linha
      ? [
          {
            chave: '__linha',
            titulo: `${linha.rotulo}${linha.unidade ? ` (${linha.unidade})` : ''}`,
            alinhar: 'direita' as const,
          },
        ]
      : []),
    ...(agrupou ? [{ chave: '__no', titulo: 'No gráfico' }] : []),
  ]
  const naTabela = plano ? plano.todas : categorias
  const linhasCategorias = naTabela.map((c) => ({
    __cat: c.emAndamento ? `${c.rotulo} (em andamento)` : c.rotulo,
    ...(plano && agrupou
      ? {
          __no: plano.visiveis.includes(c)
            ? NO_GRAFICO.propria
            : plano.demais.includes(c) && plano.somavel
              ? NO_GRAFICO.outros
              : NO_GRAFICO.tabela,
        }
      : {}),
    ...Object.fromEntries(
      cfg.map((s) => [
        s.chave,
        c.valores[s.chave] == null ? '—' : formatar(c.valores[s.chave] as number),
      ]),
    ),
    ...(linha
      ? {
          __linha:
            c.valores[linha.chave] == null
              ? '—'
              : (linha.formatar ?? formatar)(c.valores[linha.chave] as number),
        }
      : {}),
  }))
  // Total da tabela agrupada: a soma das linhas fecha com o total do cartão (CA-8). Percentual não soma.
  const linhas =
    agrupou && modo !== 'percentual'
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
            __no: '',
          },
        ]
      : linhasCategorias

  const legenda: ItemLegenda[] = cfg.map((s) => ({
    rotulo: s.rotulo,
    cor: s.cor,
    padrao: s.padrao,
  }))
  if (faixa) legenda.push({ rotulo: faixa.rotulo, cor: 7, padrao: 'pontos' })
  for (const r of referencias)
    legenda.push({ rotulo: r.rotulo, cor: 7, traco: r.traco ?? 'tracejado' })
  if (linha) legenda.push({ rotulo: linha.rotulo, cor: 7, traco: 'solido' })
  if (categorias.some((c) => c.emAndamento))
    legenda.push({ rotulo: 'Em andamento (fora das estatísticas)', cor: 7, padrao: 'listras' })

  const unidadeFrase = agrupar?.unidade ?? unidade
  const textoOutros = plano?.outros
    ? `${plano.outros.rotulo.replace(/^Outros \(/, 'Outros: ').replace(/\)$/, '')}, ${formatar(plano.volumeOutros)} ${unidadeFrase}. A lista está em Ver como tabela.`
    : undefined
  const unico = cfg.length === 1 && modo === 'agrupado'
  const notas = plano && (
    <>
      {plano.outros && (
        <p className="mt-2 text-sm text-texto-2" data-testid="barras-frase-outros">
          Os {LIMITE_MAIORES} maiores somam {formatar(plano.volumeVisiveis)} de{' '}
          {formatar(plano.volumeVisiveis + plano.volumeOutros)} {unidadeFrase} (
          {fmtInteiro(
            Math.round(
              (plano.volumeVisiveis / Math.max(1, plano.volumeVisiveis + plano.volumeOutros)) * 100,
            ),
          )}
          %). Outros: {fmtInteiro(plano.demais.length)} {agrupar?.substantivo},{' '}
          {formatar(plano.volumeOutros)} {unidadeFrase}.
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
          {fmtInteiro(plano.semEstatistica.length)} {agrupar?.substantivo} com menos de 20 itens não
          publicam estatística: ficam fora do gráfico e de Outros, só em Ver como tabela.
        </p>
      )}
    </>
  )

  return (
    <GraficoBase
      altura={altura}
      tabela={{ legenda: descricao, colunas, linhas }}
      legenda={
        <>
          {!semLegenda && <Legenda itens={legenda} />}
          {notas}
          {extra}
        </>
      }
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 640, height: altura }}
      >
        <ComposedChart
          data={dados}
          layout={horizontal ? 'vertical' : 'horizontal'}
          {...(modo === 'percentual' ? { stackOffset: 'expand' as const } : {})}
          {...(espaco !== undefined ? { barCategoryGap: espaco } : {})}
          margin={{
            top: 8,
            right: linha ? 8 : unico && horizontal && plano ? 40 : 16,
            bottom: 4,
            left: 4,
          }}
        >
          <PadroesSvg uid={uid} />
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
                tick={<RotuloEixo maximo={Math.floor(larguraRotulos / 6.5)} />}
              />
            </>
          ) : (
            <>
              <XAxis
                type="category"
                dataKey="__rotulo"
                tick={EIXO.tick}
                stroke={EIXO.stroke}
                interval="preserveStartEnd"
                minTickGap={8}
              />
              <YAxis
                yAxisId="esq"
                type="number"
                tick={EIXO.tick}
                stroke={EIXO.stroke}
                tickFormatter={fmtEixo}
                width={60}
                label={rotuloEixoY(modo === 'percentual' ? '%' : unidade)}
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
                formatar={(v, k) =>
                  k === linha?.chave ? (linha.formatar ?? formatar)(v) : formatar(v)
                }
                {...(plano?.outros
                  ? {
                      nota: (rotulo: string | number) =>
                        rotulo === plano.outros?.rotulo ? textoOutros : undefined,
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
              fill="var(--serie-7)"
              fillOpacity={0.14}
              stroke="var(--serie-7)"
              strokeOpacity={0.5}
              strokeDasharray="2 3"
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
          {cfg.map((s) => (
            <Bar
              key={s.chave}
              dataKey={s.chave}
              name={s.rotulo}
              {...(horizontal ? {} : { yAxisId: 'esq' })}
              {...(empilha ? { stackId: 'pilha' } : {})}
              fill={preenchimento(s.padrao, s.cor, uid)}
              stroke={corSerie(s.cor)}
              strokeWidth={s.padrao === 'contorno' ? 2 : 1}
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
                      d.__andamento
                        ? preenchimento('listras', cor, uid)
                        : preenchimento(neutro ? 'liso' : s.padrao, cor, uid)
                    }
                    stroke={corSerie(cor)}
                  />
                )
              })}
              {unico && horizontal && plano && (
                <LabelList
                  dataKey={s.chave}
                  position="right"
                  formatter={(v: unknown) => (typeof v === 'number' ? formatar(v) : '')}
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
