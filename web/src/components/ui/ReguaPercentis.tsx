import { Link } from 'react-router'
import { REGUA } from '@/components/charts/regua'
import { unidadeEmPalavras } from '@/components/charts/unidades'
import {
  fraseDeCada100,
  rotuloDoNivel,
  type PercentilPublicado,
  type TextoCada100,
} from '@/content/termos-base'
import { fmtNumero, textoJanela } from '@/lib/formatar'

export interface ValorRegua {
  nivel: PercentilPublicado
  /** Valor já calculado pelo servidor. */
  valor: number
}

interface Props {
  valores: readonly ValorRegua[]
  /** "dias úteis", "horas" ("h" vira "horas"). Vazio: `formatar` já escreve a unidade (singular incluso). */
  unidade: string
  formatar?: (v: number) => string
  className?: string
  /** O que se conta e o que aconteceu: "chamados" e "ficaram", por exemplo (padrão: "itens" e "terminaram"). */
  texto?: TextoCada100
  /** Janela do cartão: com ela, o rodapé de `LegendaPercentis` (janela, só entregues, link) sai abaixo da régua (CA-25). */
  janela?: { unidade: 'semanas' | 'meses'; quantidade: number }
}

/**
 * Régua dos níveis de prazo em palavras (critério 8): um item por nível presente, na ordem 50, 85, 95, com a cor fixa
 * do nível, o nome e a frase de "cada 100" com o número. A cor acompanha o texto, nunca o substitui. Nada de
 * cálculo: mostra o que veio.
 */
export function ReguaPercentis({
  valores,
  unidade,
  formatar = (v) => fmtNumero(v, 1),
  className,
  texto,
  janela,
}: Props) {
  const presentes = REGUA.flatMap((d) => {
    const achado = valores.find((v) => v.nivel === d.nivel)
    return achado ? [{ ...d, valor: achado.valor }] : []
  })
  if (presentes.length === 0) return null
  const un = unidadeEmPalavras(unidade)
  return (
    <>
      <ul
        className={`m-0 list-none p-0 text-sm text-texto-2 ${className ?? ''}`}
        data-testid="regua-niveis"
        aria-label="Tempo típico, prazo seguro e limite do normal"
      >
        {presentes.map((d) => {
          const v = d.valor
          return (
            <li key={d.nivel} className="flex items-start gap-2" data-nivel={d.nivel}>
              <svg
                width={22}
                height={12}
                aria-hidden="true"
                focusable="false"
                className="mt-1 shrink-0"
                data-testid="regua-amostra"
              >
                <line
                  x1={1}
                  x2={21}
                  y1={6}
                  y2={6}
                  stroke={d.cor}
                  strokeWidth={2.5}
                  {...(d.traco === 'tracejado'
                    ? { strokeDasharray: '6 3' }
                    : d.traco === 'pontilhado'
                      ? { strokeDasharray: '1.5 3' }
                      : {})}
                />
              </svg>
              <span>
                <strong className="text-texto">{rotuloDoNivel(d.nivel)}:</strong>{' '}
                {fraseDeCada100(d.nivel, un ? `${formatar(v)} ${un}` : formatar(v), texto)}
              </span>
            </li>
          )
        })}
      </ul>
      {janela && (
        <p className="mt-1 text-xs text-texto-2" data-testid="regua-janela">
          {janela.unidade === 'meses' ? 'Últimos' : 'Últimas'} {textoJanela(janela)} · só itens
          entregues ·{' '}
          <Link
            to={'/ajuda#percentis'}
            className="alvo inline-flex items-center text-acento underline"
          >
            O que é percentil?
          </Link>
        </p>
      )}
    </>
  )
}
