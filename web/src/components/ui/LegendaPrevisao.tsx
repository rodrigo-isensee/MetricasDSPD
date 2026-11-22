import { Link } from 'react-router'
import { ancoraTermo, termo } from '@/content/termos'

/**
 * "Como a previsão é feita" (CA-12): Monte Carlo e P50/P85/P95 em termos de simulações, sempre visível.
 * Os textos vêm da fonte única. O número de repetições fica fora (decisão aberta P-2 da spec).
 */
export function LegendaPrevisao() {
  return (
    <div className="text-sm text-texto-2" data-testid="legenda-previsao">
      <p className="font-semibold text-texto">Como a previsão é feita</p>
      <p>{termo('monte-carlo').curto}</p>
      <p>{termo('previsao').curto}</p>
      <p className="mt-1 text-xs">
        Vale se o escopo não crescer ·{' '}
        <Link
          to={ancoraTermo('monte-carlo')}
          className="alvo inline-flex items-center text-acento underline"
        >
          O que é Monte Carlo?
        </Link>
      </p>
    </div>
  )
}
