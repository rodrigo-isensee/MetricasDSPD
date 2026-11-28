/** Nome da série que reúne os tipos pequenos (UX 113, Q4): só aparece com mais de 6 tipos. */
export const OUTROS_TIPOS = 'Outros tipos'
/** Mais que isto, o gráfico mostra os maiores e "Outros tipos" (critério 3: até 6 séries). */
export const MAX_TIPOS = 6

export interface AgrupamentoTipos {
  /** Chave de série de cada tipo: ele mesmo, ou `OUTROS_TIPOS`. */
  destino: (tipo: string) => string
  /** Tipos reunidos em "Outros tipos", por nome; vazio quando todos cabem. */
  reunidos: string[]
}

/** Com mais de 6 tipos: os 5 de maior volume ficam, o resto vai para "Outros tipos". Empate vai por nome. A soma não muda. */
export function agruparTipos(volumes: ReadonlyMap<string, number>): AgrupamentoTipos {
  if (volumes.size <= MAX_TIPOS) return { destino: (t) => t, reunidos: [] }
  const ordem = [...volumes.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'),
  )
  const ficam = new Set(ordem.slice(0, MAX_TIPOS - 1).map(([t]) => t))
  const reunidos = ordem
    .slice(MAX_TIPOS - 1)
    .map(([t]) => t)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
  return { destino: (t) => (ficam.has(t) ? t : OUTROS_TIPOS), reunidos }
}

/** Frase da dica da barra: quais tipos estão em "Outros tipos". */
export const notaOutrosTipos = (reunidos: readonly string[]): string | undefined =>
  reunidos.length > 0 ? `${OUTROS_TIPOS}: ${reunidos.join(', ')}.` : undefined
