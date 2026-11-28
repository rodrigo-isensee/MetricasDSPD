import clsx from 'clsx'
import type { ReactNode } from 'react'
import { Icone } from './Icone'

interface Props {
  children: ReactNode
  testid?: string
  className?: string
}

/** Aviso informativo neutro: ícone de informação + texto, nunca só cor (falta de dado não é falha de quem é medido). */
export function AvisoInformativo({ children, testid, className }: Props) {
  return (
    <div
      role="note"
      data-testid={testid}
      className={clsx('flex items-start gap-2 text-sm text-texto-2', className)}
    >
      <Icone nome="info" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  )
}
