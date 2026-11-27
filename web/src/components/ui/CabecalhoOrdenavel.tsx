import type { SentidoOrdem } from './ordenacao'

export interface CabecalhoOrdenavelProps {
  id: string
  titulo: string
  sentido: SentidoOrdem | null
  /** Id da tabela que o botão reordena. */
  controla: string
  aoAcionar: () => void
}

/** Título de coluna ordenável: botão com a forma da ordem (seta e sublinhado, nunca só cor; CA-12). */
export function CabecalhoOrdenavel({
  id,
  titulo,
  sentido,
  controla,
  aoAcionar,
}: CabecalhoOrdenavelProps) {
  return (
    <button
      type="button"
      id={id}
      onClick={aoAcionar}
      aria-label={`Ordenar por ${titulo}`}
      aria-controls={controla}
      className={`alvo inline-flex items-center gap-1 rounded-sm font-semibold ${sentido ? 'underline underline-offset-4' : ''}`}
    >
      {titulo}
      <span aria-hidden="true" className="text-xs">
        {sentido === 'asc' ? '▲' : sentido === 'desc' ? '▼' : '↕'}
      </span>
    </button>
  )
}
