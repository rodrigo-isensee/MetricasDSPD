import type { ReactNode } from 'react'

/**
 * Região com rolagem horizontal: rótulo, foco por teclado e sombra de borda quando há mais conteúdo.
 * `relative` é necessário: o texto `sr-only` (absolute) dentro da tabela só é recortado pelo overflow
 * se a região for seu bloco contêiner; sem isso ele alarga a página (MC-001).
 * `vertical`: tabela longa, com altura máxima e rolagem interna (cabeçalho fixo na tabela; K-625).
 */
export function RegiaoRolavel({
  rotulo,
  testid,
  vertical = false,
  children,
}: {
  rotulo: string
  testid?: string | undefined
  vertical?: boolean
  children: ReactNode
}) {
  return (
    <div
      role="region"
      aria-label={`${rotulo}, role para os lados${vertical ? ' e para baixo' : ''}`}
      tabIndex={0}
      className={`rolagem-sombra relative isolate max-w-full overflow-x-auto rounded-md border border-borda${vertical ? ' max-h-[min(28rem,70vh)] overflow-y-auto' : ''}`}
      data-testid={testid}
      data-vertical={vertical || undefined}
    >
      {children}
    </div>
  )
}
