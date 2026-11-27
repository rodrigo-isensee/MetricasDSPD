import type { ReactNode } from 'react'

export type TipoOrdem = 'numero' | 'texto' | 'data'
export type SentidoOrdem = 'asc' | 'desc'
export type ValorOrdem = number | string | null

/** Célula que separa o que aparece ("1,5 h") do valor de ordenação (1.5); `null` vai ao fim (o "—"). */
export class CelulaOrdenavel {
  readonly exibir: ReactNode
  readonly valor: ValorOrdem
  constructor(exibir: ReactNode, valor: ValorOrdem) {
    this.exibir = exibir
    this.valor = valor
  }
}

export const celula = (exibir: ReactNode, valor: ValorOrdem) => new CelulaOrdenavel(exibir, valor)

/** O que a célula desenha: o `exibir` da `celula()` ou o próprio conteúdo. */
export const exibirCelula = (c: ReactNode | CelulaOrdenavel): ReactNode =>
  c instanceof CelulaOrdenavel ? c.exibir : c

/** Valor de ordenação: o da `celula()`; célula primitiva vale por si (número ou texto); o resto não ordena (`null`). */
export function valorDaCelula(c: ReactNode | CelulaOrdenavel): ValorOrdem {
  const v = c instanceof CelulaOrdenavel ? c.valor : c
  return typeof v === 'number' || typeof v === 'string' ? v : null
}

const colador = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })

function comparar(a: ValorOrdem, b: ValorOrdem, tipo: TipoOrdem): number {
  if (tipo === 'texto') return colador.compare(String(a), String(b))
  if (tipo === 'data') return instante(a) - instante(b)
  return Number(a) - Number(b)
}

const instante = (v: ValorOrdem) => (typeof v === 'number' ? v : Date.parse(String(v)))

/** Valor que não se compara (nulo, ou número ou data inválidos): vai ao fim como as amostras pequenas. */
const semValor = (v: ValorOrdem, tipo: TipoOrdem) =>
  v === null ||
  (tipo === 'numero' && (String(v).trim() === '' || Number.isNaN(Number(v)))) ||
  (tipo === 'data' && Number.isNaN(instante(v)))

/**
 * Índices das linhas na ordem pedida. Estável: empate mantém a ordem original. Linhas sem valor e de amostra
 * insuficiente (CA-8) ficam depois das demais nos dois sentidos, na ordem original.
 */
export function ordenarIndices(
  valores: readonly ValorOrdem[],
  tipo: TipoOrdem,
  sentido: SentidoOrdem,
  amostraInsuficiente?: (indice: number) => boolean,
): number[] {
  const fim = (i: number) => semValor(valores[i] ?? null, tipo) || amostraInsuficiente?.(i) === true
  const todos = valores.map((_, i) => i)
  const meio = todos.filter((i) => !fim(i))
  const sinal = sentido === 'asc' ? 1 : -1
  meio.sort(
    (i, j) => sinal * comparar(valores[i] as ValorOrdem, valores[j] as ValorOrdem, tipo) || i - j,
  )
  return [...meio, ...todos.filter(fim)]
}
