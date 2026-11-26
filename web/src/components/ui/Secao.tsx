import { useRef, type ReactNode } from 'react'
import { useGradeSemVazios } from './useGradeSemVazios'

/** Seção de painel: `h2` + pergunta do ritual (3.4) + conteúdo. Cartões dentro dela usam `h3`. */
export function Secao({
  titulo,
  pergunta,
  id,
  children,
}: {
  titulo: string
  pergunta?: string
  id?: string
  children: ReactNode
}) {
  const grade = useRef<HTMLDivElement>(null)
  useGradeSemVazios(grade)
  return (
    <section
      aria-labelledby={id ? `${id}-titulo` : undefined}
      id={id}
      className="flex flex-col gap-3"
    >
      <div>
        <h2
          id={id ? `${id}-titulo` : undefined}
          tabIndex={-1}
          data-cartao-titulo
          className="text-lg font-bold outline-offset-2"
        >
          {titulo}
        </h2>
        {pergunta && <p className="text-sm text-texto-2">{pergunta}</p>}
      </div>
      <div ref={grade} className="grade-sem-vazios grid grid-cols-1 gap-4 lg:grid-cols-12">
        {children}
      </div>
    </section>
  )
}
