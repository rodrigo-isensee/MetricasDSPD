import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fmtData, fmtInteiro, fmtMes } from '@/lib/formatar'
import { corSerie, EIXO, rotuloEixoY } from './tema'
import { unidadeEmPalavras } from './unidades'

export interface DadoMensal {
  /** AAAA-MM */
  mes: string
  /** `null`: não publicado (poucos itens). */
  valor: number | null
  /** Primeiro dia do histórico quando o mês não publica por janela incompleta (vence os poucos itens). */
  janelaIncompleta?: string
  /** Rótulo do eixo para o ponto sem valor por outro motivo que não poucos itens. */
  motivo?: string
  /** Texto do ponto sem valor (o motivo), lido na dica. */
  texto?: string
}

export interface MarcaMensal {
  id: string
  /** AAAA-MM do eixo em que a linha vertical cai. */
  mes: string
  /** AAAA-MM-DD da mudança de critério. */
  data: string
}

const COR = corSerie(1)

/** Ponto vazado: círculo aberto sobre o eixo, a forma (e o texto do mês) dizem "não publicado", nunca só a cor. */
function MarcadorVazado(p: { cx?: number; cy?: number; payload?: { vazio?: number | null } }) {
  if (p.payload?.vazio == null || p.cx === undefined || p.cy === undefined) return <g />
  return (
    <circle
      cx={p.cx}
      cy={p.cy}
      r={5}
      fill="var(--fundo)"
      stroke={COR}
      strokeWidth={2}
      data-testid="marcador-vazado"
    />
  )
}

/** "2026-09" -> "Setembro de 2026". */
const mesDaDica = (mes: string): string => {
  const [a, m] = mes.split('-')
  const nome = new Date(Date.UTC(Number(a), Number(m) - 1, 1)).toLocaleDateString('pt-BR', {
    month: 'long',
    timeZone: 'UTC',
  })
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${a}`
}

/** Dica do ponto: valor com unidade; ponto sem valor diz o motivo. */
function DicaMensal({
  active,
  label,
  dados,
  unidade,
}: {
  active?: boolean | undefined
  label?: string | number | undefined
  dados: readonly DadoMensal[]
  unidade: string
}) {
  const d = dados.find((x) => x.mes === label)
  if (!active || !d) return null
  const corpo =
    d.valor === null
      ? (d.texto ?? d.motivo ?? 'não publicado')
      : `${fmtInteiro(d.valor)} ${unidadeEmPalavras(unidade)}`
  return (
    <div
      className="rounded-md border border-borda-controle bg-superficie px-3 py-2 text-xs text-texto shadow-lg"
      data-testid="dica-mensal"
    >
      {mesDaDica(d.mes)}: {corpo}
    </div>
  )
}

/** Valor escrito sobre o ponto ou a barra; no mês da mudança de critério sai por baixo, longe do rótulo ⚑. */
function RotuloValor(p: {
  x?: number | string | undefined
  y?: number | string | undefined
  width?: number | string | undefined
  height?: number | string | undefined
  value?: unknown
  mes: string
  marcados: ReadonlySet<string>
}) {
  if (typeof p.value !== 'number') return null
  const x = Number(p.x) + Number(p.width ?? 0) / 2
  const y = Number(p.y)
  const abaixo = p.marcados.has(p.mes)
  const dentro = abaixo && Number(p.height ?? 0) >= 18
  return (
    <text
      x={x}
      y={dentro || (abaixo && p.height === undefined) ? y + 14 : y - 6}
      textAnchor="middle"
      fontSize={11}
      fontWeight={600}
      fill={dentro ? 'var(--fundo)' : 'var(--texto)'}
      data-testid="rotulo-valor"
    >
      {fmtInteiro(p.value)}
    </text>
  )
}

function TickMes({
  x,
  y,
  payload,
  semValor,
}: {
  x: string | number
  y: string | number
  payload: { value: unknown }
  semValor: ReadonlyMap<string, string>
}) {
  const mes = String(payload.value)
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="middle" fill="var(--texto-2)" fontSize={12}>
        <tspan x={0} dy={12}>
          {fmtMes(mes)}
        </tspan>
        {semValor.has(mes) && (
          <tspan x={0} dy={14} fontSize={11}>
            {semValor.get(mes)}
          </tspan>
        )}
      </text>
    </g>
  )
}

/**
 * Gráfico mensal pequeno (Resumo): linha para estatística (ponto sem valor = marcador vazado, sem linha ligando os
 * vizinhos) ou barras para contagem (zero na base). Mudança de critério como linha vertical com a data.
 */
export function GraficoMensal({
  dados,
  forma,
  unidade,
  eixoMax,
  marcas,
}: {
  dados: readonly DadoMensal[]
  forma: 'linha' | 'barras'
  unidade: string
  eixoMax?: number
  marcas: readonly MarcaMensal[]
}) {
  const semValor = new Map(
    dados
      .filter((d) => d.valor === null)
      .map((d) => [d.mes, d.janelaIncompleta ? 'janela incompleta' : (d.motivo ?? 'poucos itens')]),
  )
  const marcados = new Set(marcas.map((m) => m.mes))
  const rotulo = (
    <LabelList
      dataKey="valor"
      content={(p) => (
        <RotuloValor {...p} mes={dados[Number(p.index)]?.mes ?? ''} marcados={marcados} />
      )}
    />
  )
  const linhas = dados.map((d) => ({ ...d, vazio: d.valor === null ? 0 : null }))
  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 160 }}>
      <ComposedChart data={linhas} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}>
        <CartesianGrid stroke={EIXO.grade} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="mes"
          stroke={EIXO.stroke}
          interval={0}
          height={semValor.size > 0 ? 44 : 28}
          tick={(p) => <TickMes x={p.x} y={p.y} payload={p.payload} semValor={semValor} />}
        />
        <YAxis
          stroke={EIXO.stroke}
          tick={EIXO.tick}
          width={56}
          domain={[0, eixoMax ?? 'auto']}
          allowDecimals={false}
          label={rotuloEixoY(unidade)}
        />
        <Tooltip
          content={(p) => (
            <DicaMensal active={p.active} label={p.label} dados={dados} unidade={unidade} />
          )}
        />
        {marcas.map((m) => (
          <ReferenceLine
            key={m.id}
            x={m.mes}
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
        {forma === 'barras' ? (
          <Bar dataKey="valor" fill={COR} isAnimationActive={false}>
            {rotulo}
          </Bar>
        ) : (
          <>
            <Line
              dataKey="valor"
              type="linear"
              stroke={COR}
              strokeWidth={2.5}
              dot={{ r: 4, fill: COR }}
              connectNulls={false}
              isAnimationActive={false}
            >
              {rotulo}
            </Line>
            <Line
              dataKey="vazio"
              stroke="none"
              dot={<MarcadorVazado />}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
              legendType="none"
            />
          </>
        )}
      </ComposedChart>
    </ResponsiveContainer>
  )
}
