import { useRef, type ReactNode } from 'react'
import { useGradeSemVazios } from './useGradeSemVazios'

/** Seção de painel: `h2` + pergunta do ritual (3.4) + conteúdo. Cartões dentro dela usam `h3`. */
export function Secao({
  titulo,
  pergunta,
  id,
  resumo,
  paresNoTablet,
  children,
}: {
  titulo: string
  pergunta?: string
  id?: string
  /** Texto curto ao lado do título (ex.: 11 de 12 visíveis), fora do h2 para não entrar no nome da seção. */
  resumo?: string
  /** K-533 F12a: de 768 a 1023 px os cartões ficam em 2 colunas (pares); sem isto, um por linha. */
  paresNoTablet?: boolean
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
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2
            id={id ? `${id}-titulo` : undefined}
            tabIndex={-1}
            data-cartao-titulo
            className="text-lg font-bold outline-offset-2"
          >
            {titulo}
          </h2>
          {resumo && (
            <span className="text-sm text-texto-2" data-testid="resumo-visiveis">
              {resumo}
            </span>
          )}
        </div>
        {pergunta && <p className="text-sm text-texto-2">{pergunta}</p>}
      </div>
      <div
        ref={grade}
        data-testid={id ? `grade-${id}` : undefined}
        className={`grade-sem-vazios grid grid-cols-1 gap-4 ${paresNoTablet ? 'md:grid-cols-2 ' : ''}lg:grid-cols-12`}
      >
        {children}
      </div>
    </section>
  )
}
