import type { CorGrafico } from '@/components/charts/tema'

/** O pedaço do segmento do E2 que o desenho lê: a contagem `n`, nunca o percentual (o gráfico o calcula). */
interface Segmento {
  categoria: string
  tipo: 'objetivo' | 'obrigacao-legal' | 'manutencao' | 'fora-de-objetivo'
  n: number
}
interface Trimestre {
  segmentos: readonly Segmento[]
}

export const OUTROS_OBJETIVOS = 'Outros objetivos'
/** Cores 1 a 5 ficam para objetivos, Obrigação legal e Manutenção; a 6 é do Fora de objetivo e a 7, de Outros. */
const COR_LIVRE = [1, 2, 3, 4, 5] as const

export interface PlanoE2 {
  series: { chave: string; rotulo: string; cor: CorGrafico }[]
  /** Contagem por série em um trimestre; "Outros objetivos" soma só os objetivos agrupados (K-605 L10b, 3.2). */
  valores: (t: Trimestre) => Record<string, number>
  /** Objetivos reunidos em "Outros objetivos", com a soma de itens nos trimestres publicados. */
  agrupados: { nome: string; n: number }[]
}

/**
 * Séries do E2 (teto de 7, sem textura, `docs/ux/121-k605-l9-l10.md` 3.2): Obrigação legal e Manutenção são séries
 * próprias quando têm itens; objetivos ocupam as cores 1 a 5 que sobrarem, pelos de maior soma; o resto soma em
 * "Outros objetivos"; "Fora de objetivo" fica na cor 6. Só soma contagem, nunca percentual.
 */
export function planejarSeriesE2(publicados: readonly Trimestre[]): PlanoE2 {
  const todos = publicados.flatMap((t) => t.segmentos)
  const soma = new Map<string, number>()
  for (const s of todos) soma.set(s.categoria, (soma.get(s.categoria) ?? 0) + s.n)
  const nomesDo = (tipo: Segmento['tipo']) => [
    ...new Set(todos.filter((s) => s.tipo === tipo).map((s) => s.categoria)),
  ]
  const proprias = (['obrigacao-legal', 'manutencao'] as const).flatMap((tipo) =>
    nomesDo(tipo).filter((n) => (soma.get(n) ?? 0) > 0),
  )
  const objetivos = nomesDo('objetivo').sort(
    (a, b) => (soma.get(b) ?? 0) - (soma.get(a) ?? 0) || a.localeCompare(b, 'pt-BR'),
  )
  const livres = Math.max(0, COR_LIVRE.length - proprias.length)
  const fixos = objetivos.slice(0, livres)
  const agrupados = objetivos.slice(livres)
  const coloridos = [...fixos, ...proprias]
  const series: PlanoE2['series'] = [
    ...coloridos.map((n, i) => ({ chave: n, rotulo: n, cor: COR_LIVRE[i] as CorGrafico })),
    ...(agrupados.length > 0
      ? [{ chave: OUTROS_OBJETIVOS, rotulo: OUTROS_OBJETIVOS, cor: 7 as CorGrafico }]
      : []),
    ...nomesDo('fora-de-objetivo').map((n) => ({ chave: n, rotulo: n, cor: 6 as const })),
  ]
  const nAgrupado = new Set(agrupados)
  return {
    series,
    valores: (t) => {
      const v: Record<string, number> = {}
      for (const s of t.segmentos) {
        const chave = nAgrupado.has(s.categoria) ? OUTROS_OBJETIVOS : s.categoria
        v[chave] = (v[chave] ?? 0) + s.n
      }
      return v
    },
    agrupados: agrupados.map((nome) => ({ nome, n: soma.get(nome) ?? 0 })),
  }
}
