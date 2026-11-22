import { Link } from 'react-router'
import { JANELA_PERCENTIS_PADRAO, MINIMO_AMOSTRA } from '@metricas-dspd/contratos'
import { PERCENTIS_PUBLICADOS, termo } from '@/content/termos'
import { textoJanela } from '@/lib/formatar'

/**
 * "Como ler" dos percentis (CA-2, CA-3): só os presentes no cartão, em texto sempre visível, com a
 * janela e o mínimo vindos dos parâmetros. Percentil fora de 50/85/95 não é renderizado (CA-14).
 */
export function LegendaPercentis({
  percentis,
  janela = JANELA_PERCENTIS_PADRAO,
}: {
  percentis: readonly string[]
  /** Janela do cartão (vem do DTO); sem ela vale a padrão. */
  janela?: { unidade: 'semanas' | 'meses'; quantidade: number }
}) {
  const ids = PERCENTIS_PUBLICADOS.filter((p) => percentis.includes(p))
  if (ids.length === 0) return null
  return (
    <div className="mt-2 text-sm text-texto-2" data-testid="legenda-percentis">
      <ul className="m-0 list-none p-0">
        {ids.map((p) => (
          <li key={p}>
            <strong className="text-texto">{p.toUpperCase()}</strong> <span>{termo(p).curto}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs">
        {janela.unidade === 'meses' ? 'Últimos' : 'Últimas'} {textoJanela(janela)} · só itens
        entregues · mínimo de {MINIMO_AMOSTRA} itens ·{' '}
        <Link
          to={'/ajuda#percentis'}
          className="alvo inline-flex items-center text-acento underline"
        >
          O que é percentil?
        </Link>
      </p>
    </div>
  )
}
