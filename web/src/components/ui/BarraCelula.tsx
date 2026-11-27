import type { ReactNode } from 'react'

export interface BarraCelulaProps {
  /** Valor da célula; a barra tem o comprimento proporcional a `valor / maximo`. */
  valor: number
  /** Maior valor da coluna: a barra cheia. */
  maximo: number
  /** O valor escrito: a barra é decoração e nunca substitui o número (CA-12). */
  children: ReactNode
}

/** Célula com barra fina atrás do número. A barra é `aria-hidden`; o valor fica sempre escrito. */
export function BarraCelula({ valor, maximo, children }: BarraCelulaProps) {
  const pct = maximo > 0 ? Math.min(100, Math.max(0, (valor / maximo) * 100)) : 0
  return (
    <span className="inline-flex items-center justify-end gap-2" data-testid="barra-celula">
      <span aria-hidden="true" className="h-1.5 w-12 overflow-hidden rounded-full bg-borda">
        <span className="block h-full bg-acento" style={{ width: `${pct}%` }} />
      </span>
      <span className="min-w-[5ch] text-right">{children}</span>
    </span>
  )
}
