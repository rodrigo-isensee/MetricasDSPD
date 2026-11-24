interface Props {
  cx?: number | undefined
  cy?: number | undefined
  cor: string
  /** Período em andamento: ponto vazado (critério 9). */
  vazado?: boolean
}

/** Ponto de uma linha: cheio, ou vazado (fundo da superfície e contorno na cor da série) no período em andamento. */
export function PontoLinha({ cx, cy, cor, vazado = false }: Props) {
  if (cx === undefined || cy === undefined) return <g />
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
