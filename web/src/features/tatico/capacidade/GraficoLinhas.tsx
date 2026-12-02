import { fmtMes, fmtPct } from '@/lib/formatar'
import { EVOLUCAO as T } from './textos'

export interface SerieLinha {
  id: string
  rotulo: string
  cor: string
  /** Um valor por mês de `meses`, na mesma ordem; `null` = sem dado no mês (a linha quebra). */
  valores: (number | null)[]
}

export interface MesLinha {
  mes: string
  parcial: boolean
  /** Descrição da mudança de critério vigente neste mês (T2.6), se houver. */
  criterio?: string | undefined
}

interface Props {
  titulo: string
  tabela: string
  meses: MesLinha[]
  series: SerieLinha[]
  eixo: { min: number; max: number }
  testid: string
}

const L = 640
const A = 220
const ME = 44
const MD = 12
const MT = 12
const MB = 36
const TRACOS = ['', '6 3', '2 3', '10 3 2 3']

/** Gráfico de linhas em SVG (texto de 12 px no mínimo) com a tabela equivalente. Só desenha o que o DTO traz: nenhuma conta. */
export function GraficoLinhas({ titulo, tabela, meses, series, eixo: eixoBase, testid }: Props) {
  const n = meses.length
  // O eixo cresce só quando há valor acima do topo padrão (arredonda para cima, de 20 em 20).
  let maior = eixoBase.max
  for (const s of series) for (const v of s.valores) if (v !== null && v > maior) maior = v
  const eixo = {
    min: eixoBase.min,
    max: maior > eixoBase.max ? Math.ceil(maior / 20) * 20 : eixoBase.max,
  }
  const x = (i: number) => ME + (n <= 1 ? (L - ME - MD) / 2 : (i * (L - ME - MD)) / (n - 1))
  const y = (v: number) => {
    const c = Math.min(eixo.max, Math.max(eixo.min, v))
    return MT + ((eixo.max - c) * (A - MT - MB)) / (eixo.max - eixo.min)
  }
  const ticks = [0, 1, 2, 3, 4].map((i) => eixo.min + ((eixo.max - eixo.min) * i) / 4)
  const caminho = (valores: (number | null)[]) =>
    valores
      .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
      .reduce<string[]>((acc, p, i) => {
        if (p === null) return acc
        const ant = valores[i - 1]
        return [...acc, `${i > 0 && ant !== null && ant !== undefined ? 'L' : 'M'}${p}`]
      }, [])
      .join(' ')
  return (
    <div className="flex flex-col gap-3" data-testid={testid}>
      <h3 className="text-sm font-semibold text-texto">{titulo}</h3>
      <svg
        viewBox={`0 0 ${L} ${A}`}
        role="img"
        aria-label={titulo}
        className="h-auto w-full max-w-3xl"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={ME} x2={L - MD} y1={y(t)} y2={y(t)} stroke="#cbd5e1" strokeWidth={1} />
            <text x={ME - 6} y={y(t) + 4} fontSize={12} textAnchor="end" fill="#475569">
              {fmtPct(t, 0)}
            </text>
          </g>
        ))}
        {meses.map((m, i) => (
          <g key={m.mes}>
            <text x={x(i)} y={A - 8} fontSize={12} textAnchor="middle" fill="#475569">
              {fmtMes(m.mes)}
              {m.parcial ? '*' : ''}
            </text>
            {m.criterio !== undefined && (
              <line
                data-testid="marca-criterio"
                x1={x(i)}
                x2={x(i)}
                y1={MT}
                y2={A - MB}
                stroke="#b45309"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              >
                <title>{T.criterioNoMes(m.criterio)}</title>
              </line>
            )}
          </g>
        ))}
        {series.map((s, k) => (
          <g key={s.id}>
            <path
              d={caminho(s.valores)}
              fill="none"
              stroke={s.cor}
              strokeWidth={2}
              strokeDasharray={TRACOS[k % TRACOS.length]}
            />
            {s.valores.map((v, i) =>
              v === null ? null : (
                <circle key={meses[i]?.mes} cx={x(i)} cy={y(v)} r={3} fill={s.cor} />
              ),
            )}
          </g>
        ))}
      </svg>
      <ul className="flex flex-wrap gap-x-4 text-sm text-texto-2" aria-label="Legenda">
        {series.map((s, k) => (
          <li key={s.id} className="flex items-center gap-1">
            <svg aria-hidden width={28} height={12} viewBox="0 0 28 12" data-testid="amostra-serie">
              <line
                x1={0}
                x2={28}
                y1={6}
                y2={6}
                stroke={s.cor}
                strokeWidth={2}
                strokeDasharray={TRACOS[k % TRACOS.length]}
              />
            </svg>
            {s.rotulo}
          </li>
        ))}
      </ul>
      <details className="text-sm" data-testid="tabela-recolhida">
        <summary className="cursor-pointer font-semibold text-texto-2">{T.verComoTabela}</summary>
        <table className="mt-2 w-full text-sm" aria-label={tabela}>
          <thead>
            <tr>
              <th scope="col" className="text-left font-semibold">
                {T.mes}
              </th>
              {series.map((s) => (
                <th key={s.id} scope="col" className="text-left font-semibold">
                  {s.rotulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {meses.map((m, i) => (
              <tr key={m.mes} data-testid="linha-mes">
                <th scope="row" className="text-left font-normal">
                  {fmtMes(m.mes)}
                  {m.parcial && <span className="block text-xs text-alerta">{T.parcial}</span>}
                  {m.criterio !== undefined && (
                    <span className="block text-xs text-texto-2">
                      {T.criterioNoMes(m.criterio)}
                    </span>
                  )}
                </th>
                {series.map((s) => {
                  const v = s.valores[i]
                  return (
                    <td key={s.id}>{v === null || v === undefined ? T.semDado : fmtPct(v, 1)}</td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
