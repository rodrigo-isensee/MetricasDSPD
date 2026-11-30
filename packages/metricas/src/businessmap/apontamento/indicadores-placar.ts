/**
 * Pedido 119 (L9, volta A4 do review): indicadores por categoria na forma de entrada do Placar (L5), todos lidos do L6, só
 * BusinessMap. Cálculo puro da biblioteca T2.5: a rota da aba não faz conta própria, só chama esta função.
 * O tempo de ciclo entra só pela mediana (P50 da janela móvel de 12 semanas, em dias úteis, aviso abaixo de 20 itens;
 * decisões G6 e G6b do dono), nunca pelo P85. A linha de base de cada indicador é a média dos valores nos meses da base do
 * esforço (a mesma lista de meses do L5).
 */
import type { IndicadorEntrada } from './placar'
import type { IndicadoresCategoria, IndicadoresDaCategoria } from './indicadores-categoria'

interface Definicao {
  id: string
  rotulo: string
  direcao: 'maior-melhor' | 'menor-melhor'
  unidade: IndicadorEntrada['unidade']
  valor: (c: IndicadoresDaCategoria) => number | null
  /** Itens por trás do valor (aviso de amostra pequena, ADR 0039). */
  n?: (c: IndicadoresDaCategoria) => number
  /** Só entra na linha quando o valor atual é maior que zero (o estoque de dívida técnica não é de toda categoria). */
  soComValor?: boolean
}

/** Entregas do período da categoria: soma das semanas do O4. */
export const itensEntregues = (c: IndicadoresDaCategoria): number =>
  c.entregas.semanas.reduce((s, x) => s + x.itens, 0)

const DEFINICOES: readonly Definicao[] = [
  {
    id: 'entregas',
    rotulo: 'Entregas',
    direcao: 'maior-melhor',
    unidade: 'numero',
    valor: itensEntregues,
    n: itensEntregues,
  },
  {
    id: 'prazos-cumpridos',
    rotulo: 'Prazos cumpridos',
    direcao: 'maior-melhor',
    unidade: 'pct',
    valor: (c) =>
      c.prazos.totais.acordos === 0
        ? null
        : ((c.prazos.totais.acordos - c.prazos.totais.vencidos) / c.prazos.totais.acordos) * 100,
    n: (c) => c.prazos.totais.acordos,
  },
  {
    id: 'ciclo-mediana',
    rotulo: 'Tempo de ciclo, mediana (dias úteis)',
    direcao: 'menor-melhor',
    unidade: 'dias',
    valor: (c) => c.ciclo?.p50 ?? null,
    n: (c) => c.n,
  },
  {
    id: 'estoque-divida',
    rotulo: 'Dívida técnica aberta',
    direcao: 'menor-melhor',
    unidade: 'numero',
    valor: (c) => c.estoqueDividaTecnica,
    soComValor: true,
  },
]

const media = (xs: readonly number[]): number | null =>
  xs.length === 0 ? null : xs.reduce((s, x) => s + x, 0) / xs.length

/**
 * Indicadores de cada categoria para o Placar: o valor do mês escolhido e a média dos meses da linha de base, todos vindos do
 * L6. Categoria sem indicador com valor não tem linha (`entregas` sempre tem valor: zero é valor).
 */
export function indicadoresParaPlacar(
  atual: IndicadoresCategoria,
  bases: readonly IndicadoresCategoria[],
  categorias: readonly string[],
): Record<string, IndicadorEntrada[]> {
  const saida: Record<string, IndicadorEntrada[]> = {}
  for (const categoria of categorias) {
    const c = atual.categorias.find((x) => x.categoria === categoria)
    if (c === undefined) continue
    saida[categoria] = DEFINICOES.flatMap((d): IndicadorEntrada[] => {
      const valor = d.valor(c)
      if (valor === null || (d.soComValor === true && valor <= 0)) return []
      const base = media(
        bases.flatMap((b) => {
          const cb = b.categorias.find((x) => x.categoria === categoria)
          const v = cb === undefined ? null : d.valor(cb)
          return v === null ? [] : [v]
        }),
      )
      return [
        {
          id: d.id,
          rotulo: d.rotulo,
          direcao: d.direcao,
          unidade: d.unidade,
          origem: 'businessmap',
          atual: valor,
          base,
          ...(d.n === undefined ? {} : { n: d.n(c) }),
        },
      ]
    })
  }
  return saida
}
