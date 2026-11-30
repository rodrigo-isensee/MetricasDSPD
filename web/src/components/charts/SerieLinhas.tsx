import { marcacoesVisiveis } from '@/lib/marcasCriterio'
import { useId } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MarcacaoCriterio } from '@metricas-dspd/contratos'
import { fmtData, fmtNumero } from '@/lib/formatar'
import { FaixaLeitura, LeitorDeToque, leituraDaLinha, useLeituraAoToque } from './FaixaLeitura'
import { GraficoBase } from './GraficoBase'
import { Legenda, type ItemLegenda } from './Legenda'
import { LegendaEmAndamento, type PeriodoEmAndamento } from './LegendaEmAndamento'
import { rotuloDoNivel, type PercentilPublicado } from '@/content/termos-base'
import { PontoLinha } from './PontoLinha'
import { REGUA } from './regua'
import { PadroesSvg } from './PadroesSvg'
import {
  EIXO,
  corNaPosicao,
  idPadrao,
  rotuloEixoY,
  corSerie,
  corDoPapel,
  uidSvg,
  type IndiceCor,
  type PapelSerie,
} from './tema'
import { TooltipTema } from './TooltipTema'

export interface SerieLinha {
  chave: string
  rotulo: string
  cor?: IndiceCor
  traco?: 'solido' | 'tracejado' | 'pontilhado'
  /** Nível da régua: a série usa a cor, o traço e o nome do nível (CA-24); vale sobre `cor`, `traco` e `rotulo`. */
  nivel?: PercentilPublicado
  /** Desenha a série no eixo da direita (unidade diferente). */
  eixoDireito?: boolean
}

export interface FaixaEntre {
  /** Chaves das duas séries que delimitam a faixa (ex.: P50 e P95, ou cliente e time). */
  de: string
  ate: string
  rotulo: string
  cor?: IndiceCor
  /** Faixa de estado: tinta do papel (neutra ou alerta), nunca cor de tipo. */
  papel?: PapelSerie
  /** Preenche com padrão (nunca só cor, critério 98) em vez de cor translúcida. */
  padrao?: 'listras' | 'hachura' | 'pontos' | 'cruzado'
  /** Só a parte em que `ate` passa de `de` (ex.: WIP acima do limite). */
  somenteAcima?: boolean
}

export interface PontoSerie {
  /** AAAA-MM (mês) ou AAAA-MM-DD (semana/dia): também posiciona as marcações de critério. */
  x: string
  emAndamento?: boolean
  /** Contagem já formatada (ex.: "12 demandas"): mês de amostra pequena vira losango e ganha sufixo na tabela. */
  amostraPequena?: string
  valores: Record<string, number | null>
}

function sufixoDoPeriodo(rotulo: string, p: PontoSerie): string {
  if (p.emAndamento && p.amostraPequena)
    return `${rotulo} (em andamento; amostra pequena, ${p.amostraPequena})`
  if (p.emAndamento) return `${rotulo} (em andamento)`
  if (p.amostraPequena) return `${rotulo} (amostra pequena, ${p.amostraPequena})`
  return rotulo
}

export interface SerieLinhasProps {
  pontos: readonly PontoSerie[]
  series: readonly SerieLinha[]
  faixas?: readonly FaixaEntre[]
  /** Mudanças de critério (T2.6): linha vertical tracejada com rótulo + lista em texto. */
  marcacoes?: readonly MarcacaoCriterio[]
  formatarX: (x: string) => string
  formatar?: (v: number) => string
  unidade: string
  unidadeDireita?: string
  descricao: string
  altura?: number
  /** Período do ponto em andamento, para a legenda; sem ele, "mês" se `x` for AAAA-MM e "período" nos demais. */
  periodo?: PeriodoEmAndamento
}

const dash = (t?: SerieLinha['traco']) =>
  t === 'tracejado' ? '7 4' : t === 'pontilhado' ? '2 4' : undefined

/** Posição (x) em que a mudança de critério cruza a série: o primeiro ponto em/depois da data. */
function pontoDaMarcacao(pontos: readonly PontoSerie[], m: MarcacaoCriterio): string | null {
  for (const p of pontos) if (p.x >= m.data.slice(0, p.x.length)) return p.x
  return null
}

/**
 * Série temporal com várias linhas, faixas entre linhas (percentis, cliente x time) e marcadores
 * de mudança de critério. Pontos nulos viram lacuna (nunca interpolados: amostra insuficiente).
 */
export function SerieLinhas({
  pontos,
  series,
  faixas = [],
  marcacoes = [],
  formatarX,
  formatar = (v) => fmtNumero(v, 1),
  unidade,
  unidadeDireita,
  descricao,
  altura = 260,
  periodo,
}: SerieLinhasProps) {
  const uid = uidSvg(useId())
  const { tocado, definir } = useLeituraAoToque()
  const cfg = series.map((s, i) => {
    const r = s.nivel ? REGUA.find((d) => d.nivel === s.nivel) : undefined
    return {
      ...s,
      cor: s.cor ?? corNaPosicao(i),
      ...(r
        ? { rotulo: rotuloDoNivel(r.nivel), traco: r.traco, corCss: r.cor }
        : { corCss: undefined as string | undefined }),
    }
  })
  const emAndamento = new Set(pontos.flatMap((p, i) => (p.emAndamento ? [i] : [])))
  const amostraPequena = new Set(pontos.flatMap((p, i) => (p.amostraPequena ? [i] : [])))
  const dados = pontos.map((p) => {
    const linha: Record<string, unknown> = { __x: p.x, ...p.valores }
    faixas.forEach((f, i) => {
      const a = p.valores[f.de]
      const b = p.valores[f.ate]
      linha[`__faixa${i}`] =
        a != null && b != null
          ? f.somenteAcima
            ? [a, Math.max(a, b)]
            : [Math.min(a, b), Math.max(a, b)]
          : null
    })
    return linha
  })
  const colunas = [
    { chave: '__x', titulo: 'Período' },
    ...cfg.map((s) => ({
      chave: s.chave,
      titulo: `${s.rotulo} (${s.eixoDireito ? (unidadeDireita ?? unidade) : unidade})`,
      alinhar: 'direita' as const,
    })),
  ]
  const linhas = pontos.map((p) => ({
    __x: sufixoDoPeriodo(formatarX(p.x), p),
    ...Object.fromEntries(
      cfg.map((s) => [
        s.chave,
        p.valores[s.chave] == null ? '— amostra pequena' : formatar(p.valores[s.chave] as number),
      ]),
    ),
  }))
  const legenda: ItemLegenda[] = [
    ...cfg.map((s) => ({
      rotulo: s.rotulo,
      cor: s.cor,
      traco: s.traco ?? ('solido' as const),
      ...(s.corCss ? { corCss: s.corCss } : {}),
    })),
    ...faixas.map((f, i) => ({
      rotulo: f.rotulo,
      cor: f.cor ?? corNaPosicao(cfg.length + i),
      padrao: f.padrao ?? ('listras' as const),
      ...(f.papel ? { papel: f.papel } : {}),
    })),
  ]
  const direita = cfg.some((s) => s.eixoDireito)
  const marcadas = marcacoesVisiveis(marcacoes)
    .map((m) => ({ m, x: pontoDaMarcacao(pontos, m) }))
    .filter((x): x is { m: MarcacaoCriterio; x: string } => x.x !== null)

  return (
    <GraficoBase
      altura={altura}
      tabela={{ legenda: descricao, colunas, linhas }}
      faixa={
        <FaixaLeitura
          linhas={cfg.length}
          leitura={
            tocado === null
              ? null
              : leituraDaLinha(
                  dados.find((d) => d.__x === tocado),
                  pontos.find((p) => p.x === tocado)?.emAndamento
                    ? `${formatarX(tocado)} (em andamento)`
                    : formatarX(tocado),
                  cfg.map((s) => ({
                    chave: s.chave,
                    rotulo: s.rotulo,
                    ...(s.eixoDireito ? { unidade: unidadeDireita ?? unidade } : {}),
                  })),
                  formatar,
                  unidade,
                )
          }
        />
      }
      legenda={
        <>
          <Legenda itens={legenda} />
          {pontos.some((p) => p.emAndamento) && (
            <LegendaEmAndamento
              periodo={periodo ?? (pontos[0]?.x.length === 7 ? 'mês' : 'período')}
            />
          )}
          {marcadas.length > 0 && (
            <ul className="mt-2 list-none space-y-1 p-0 text-xs text-texto-2">
              {marcadas.map(({ m }) => (
                <li key={m.id} data-testid="marcador-criterio">
                  <span aria-hidden="true">⚑ </span>
                  Mudança de critério em {fmtData(m.data)}: {m.descricao}
                </li>
              ))}
            </ul>
          )}
        </>
      }
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 640, height: altura }}
      >
        <ComposedChart data={dados} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}>
          <PadroesSvg uid={uid} />
          <LeitorDeToque aoMudar={definir} />
          <CartesianGrid stroke={EIXO.grade} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="__x"
            tick={EIXO.tick}
            stroke={EIXO.stroke}
            tickFormatter={formatarX}
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="esq"
            tick={EIXO.tick}
            stroke={EIXO.stroke}
            tickFormatter={formatar}
            width={64}
            label={rotuloEixoY(unidade)}
          />
          {direita && (
            <YAxis
              yAxisId="dir"
              orientation="right"
              tick={EIXO.tick}
              stroke={EIXO.stroke}
              width={64}
              label={rotuloEixoY(unidadeDireita ?? unidade, 'dir')}
            />
          )}
          <Tooltip
            content={
              <TooltipTema formatar={(v) => formatar(v)} rotuloX={(x) => formatarX(String(x))} />
            }
          />
          {faixas.map((f, i) => (
            <Area
              key={`f${i}`}
              yAxisId="esq"
              dataKey={`__faixa${i}`}
              name={f.rotulo}
              stroke="none"
              fill={
                f.padrao
                  ? `url(#${idPadrao(f.padrao, f.cor ?? corNaPosicao(cfg.length + i), uid)})`
                  : f.papel
                    ? corDoPapel(f.papel)
                    : corSerie(f.cor ?? corNaPosicao(cfg.length + i))
              }
              fillOpacity={f.padrao ? 0.9 : 0.18}
              isAnimationActive={false}
              connectNulls={false}
              legendType="none"
            />
          ))}
          {marcadas.map(({ m, x }) => (
            <ReferenceLine
              key={m.id}
              yAxisId="esq"
              x={x}
              stroke="var(--atencao)"
              strokeDasharray="4 3"
              strokeWidth={2}
              label={{
                value: `⚑ ${fmtData(m.data)}`,
                fill: 'var(--atencao)',
                fontSize: 11,
                position: 'insideTopLeft',
              }}
            />
          ))}
          {cfg.map((s) => (
            <Line
              key={s.chave}
              yAxisId={s.eixoDireito ? 'dir' : 'esq'}
              dataKey={s.chave}
              name={s.rotulo}
              type="linear"
              stroke={s.corCss ?? corSerie(s.cor)}
              strokeWidth={2.5}
              {...(dash(s.traco) ? { strokeDasharray: dash(s.traco) as string } : {})}
              dot={(p: { cx?: number; cy?: number; index: number }) => (
                <PontoLinha
                  key={`${s.chave}-${p.index}`}
                  cx={p.cx}
                  cy={p.cy}
                  cor={s.corCss ?? corSerie(s.cor)}
                  vazado={emAndamento.has(p.index)}
                  {...(amostraPequena.has(p.index) ? { forma: 'losango' as const } : {})}
                />
              )}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </GraficoBase>
  )
}
