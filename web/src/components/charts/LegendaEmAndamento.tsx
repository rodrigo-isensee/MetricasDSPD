/** Período do ponto em andamento; "período" quando o gráfico não diz qual. */
export type PeriodoEmAndamento = 'mês' | 'semana' | 'dia' | 'período'

export const rotuloEmAndamento = (periodo: PeriodoEmAndamento): string =>
  `${periodo} em andamento (ainda pode mudar)`

/**
 * Item de legenda único para o período em andamento nas linhas (critério 9): ponto vazado com o rótulo em
 * palavras e o período (mês, semana ou dia). A mesma marca e o mesmo texto em todos os gráficos de linha.
 */
export function LegendaEmAndamento({ periodo = 'mês' }: { periodo?: PeriodoEmAndamento }) {
  return (
    <p
      className="mt-1 inline-flex items-center gap-1.5 text-sm text-texto-2"
      data-testid="legenda-em-andamento"
    >
      <svg width={14} height={14} aria-hidden="true" focusable="false">
        <circle
          cx={7}
          cy={7}
          r={4}
          fill="var(--superficie)"
          stroke="var(--texto-2)"
          strokeWidth={2}
        />
      </svg>
      Ponto vazado: {rotuloEmAndamento(periodo)}
    </p>
  )
}
