import { corSerie, idPadrao, PADROES_DEFINIDOS, type CorGrafico } from './tema'

const CORES: CorGrafico[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]

/**
 * Definições SVG das duas únicas texturas do sistema, por cor de série: `listras` (em andamento, fora das
 * estatísticas) e `cruzado` (acima do limite). Série comum é sólida; o critério 98 é atendido por legenda,
 * rótulo, dica e tabela (K-605 L5a). Inclua uma vez dentro de cada gráfico Recharts.
 */
export function PadroesSvg({ uid = '' }: { uid?: string }) {
  return (
    <defs>
      {CORES.flatMap((c) =>
        PADROES_DEFINIDOS.map((p) => {
          const cor = corSerie(c)
          return (
            <pattern
              key={idPadrao(p, c, uid)}
              id={idPadrao(p, c, uid)}
              patternUnits="userSpaceOnUse"
              width={8}
              height={8}
            >
              <rect width={8} height={8} fill="var(--superficie)" />
              {p === 'listras' && (
                <path d="M-1 1l2-2M0 8l8-8M7 9l2-2" stroke={cor} strokeWidth={2.5} />
              )}
              {p === 'cruzado' && <path d="M0 0l8 8M8 0l-8 8" stroke={cor} strokeWidth={1.5} />}
            </pattern>
          )
        }),
      )}
    </defs>
  )
}
