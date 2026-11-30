interface Props {
  cx?: number | undefined
  cy?: number | undefined
  cor: string
  /** Período em andamento: ponto vazado (critério 9). */
  vazado?: boolean
  /** Amostra pequena: losango no lugar do círculo (o formato carrega a informação, sem depender de cor). */
  forma?: 'circulo' | 'losango'
}

/** Ponto de uma linha: cheio, ou vazado (fundo da superfície e contorno na cor da série) no período em andamento. */
export function PontoLinha({ cx, cy, cor, vazado = false, forma = 'circulo' }: Props) {
  if (cx === undefined || cy === undefined) return <g />
  if (forma === 'losango') {
    const r = vazado ? 5.5 : 4.5
    return (
      <polygon
        points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
        fill={vazado ? 'var(--superficie)' : cor}
        stroke={cor}
        strokeWidth={vazado ? 2 : 1}
        data-testid={vazado ? 'ponto-amostra-pequena-em-andamento' : 'ponto-amostra-pequena'}
      />
    )
  }
  return (
    <circle
      cx={cx}
      cy={cy}
      r={vazado ? 4 : 3}
      fill={vazado ? 'var(--superficie)' : cor}
      stroke={cor}
      strokeWidth={vazado ? 2 : 1}
      data-testid={vazado ? 'ponto-em-andamento' : 'ponto-cheio'}
    />
  )
}
