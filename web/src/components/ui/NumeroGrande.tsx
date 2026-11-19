import clsx from 'clsx'
import type { ReactNode } from 'react'
import { TermoDica } from './TermoDica'

interface Props {
  /** A cifra: "9", "85%". */
  valor: ReactNode
  /** Rótulo e unidade: "dias úteis". */
  rotulo: ReactNode
  /** Texto completo para leitores de tela (forma expandida, ex.: "P85, 85 de cada 100 itens terminaram em até 9 dias úteis"); a cifra sozinha não basta (8.4). */
  textoCompleto: string
  complemento?: ReactNode
  /** Id do termo em `content/termos.ts`: dica "O que é P85?" ao lado do rótulo (CA-9). */
  termo?: string
  className?: string
  'data-testid'?: string
}

/** Número grande (KPI) sempre com rótulo, unidade e texto completo. */
export function NumeroGrande({
  valor,
  rotulo,
  textoCompleto,
  complemento,
  termo,
  className,
  ...resto
}: Props) {
  return (
    <div
      className={clsx('rounded-md border border-borda bg-superficie-2 p-3', className)}
      {...resto}
    >
      <p className="sr-only">{textoCompleto}</p>
      <p aria-hidden="true" className="text-2xl font-bold tabular-nums text-texto">
        {valor}
      </p>
      <div className="flex items-center gap-1 text-xs text-texto-2">
        <p aria-hidden="true">{rotulo}</p>
        {termo && <TermoDica id={termo} />}
      </div>
      {complemento && <div className="mt-1 text-xs text-texto-2">{complemento}</div>}
    </div>
  )
}
