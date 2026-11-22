import { Link } from 'react-router'
import { useDataReferencia, useFonte } from '@/data'
import { fmtData } from '@/lib/formatar'

export function Rodape() {
  const data = useDataReferencia()
  const ficticios = useFonte().tipo === 'mock'
  return (
    <footer
      className="mt-8 border-t border-borda bg-superficie px-4 py-4 text-sm text-texto-2"
      data-testid="rodape"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <p>
          {ficticios &&
            'Dados fictícios gerados para validar a experiência. Nenhum número representa a operação real. '}
          {data ? `Dados até ${fmtData(data)}.` : ''}
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <Link to="/ajuda" className="alvo text-acento underline">
            Ajuda
          </Link>
          <Link to="/ajuda#regras" className="alvo text-acento underline">
            Regras de uso
          </Link>
          <Link to="/ajuda#catalogo" className="alvo text-acento underline">
            Catálogo de métricas
          </Link>
        </p>
      </div>
    </footer>
  )
}
