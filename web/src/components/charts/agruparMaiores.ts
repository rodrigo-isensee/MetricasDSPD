/**
 * Padrão "10 maiores + Outros" dos gráficos de barras com muitas categorias (pedido 111, G-1 e G-3).
 * Funções puras, sem tela: o componente `Barras` e as telas que precisam dos mesmos números (resumo do
 * apontamento) leem daqui, para o corte nunca divergir entre gráfico, frase e tabela.
 */

/** Quantas categorias o gráfico mostra antes de agrupar o restante em "Outros". */
export const LIMITE_MAIORES = 10

/** Até este número de categorias o gráfico mostra todas, sem barra Outros. */
export const LIMITE_TODAS = 12

/** Altura de cada linha, folga do eixo e limites da altura automática (CA-5, CA-9). */
export const ALTURA_LINHA = 32
export const ALTURA_FOLGA = 56
export const ALTURA_MINIMA = 200
export const ALTURA_MAXIMA_AGRUPADO = 480
export const ALTURA_MAXIMA_FECHADO = 720

/** Altura mínima por linha para o rótulo do eixo ser desenhado sem sobrepor o vizinho (CA-6). */
export const ALTURA_MINIMA_ROTULO = 24

/** Altura do gráfico horizontal: linhas x 32 + 56, entre 200 e o teto (480 agrupado, 720 domínio fechado). */
export const alturaAutomatica = (linhas: number, teto = ALTURA_MAXIMA_AGRUPADO): number =>
  Math.min(teto, Math.max(ALTURA_MINIMA, linhas * ALTURA_LINHA + ALTURA_FOLGA))

/**
 * Altura do gráfico horizontal sem teto: linhas x 32 + 56, no mínimo 200. Acima de `ALTURA_MAXIMA_FECHADO` o
 * `Barras` mostra só esse teto e rola por dentro (CA-9), sem pular rótulo.
 */
export const alturaCompleta = (linhas: number): number =>
  Math.max(ALTURA_MINIMA, linhas * ALTURA_LINHA + ALTURA_FOLGA)

/** Valor decrescente; empate pela ordem alfabética pt-BR. A mesma ordem no gráfico e na tabela (CA-4). */
export function ordenarPorVolume<T>(
  itens: readonly T[],
  volume: (t: T) => number,
  nome: (t: T) => string,
): T[] {
  return [...itens].sort(
    (a, b) => volume(b) - volume(a) || nome(a).localeCompare(nome(b), 'pt-BR', { numeric: true }),
  )
}

export interface MaioresEDemais<T> {
  visiveis: T[]
  demais: T[]
}

/**
 * Corte já ordenado: até 12 itens devolve todos; com 13 ou mais, os 10 primeiros e o restante em `demais`
 * (no mínimo 3, por construção). Não reordena: quem chama ordena antes com `ordenarPorVolume`.
 */
export function cortarMaiores<T>(ordenados: readonly T[]): MaioresEDemais<T> {
  if (ordenados.length <= LIMITE_TODAS) return { visiveis: [...ordenados], demais: [] }
  return { visiveis: ordenados.slice(0, LIMITE_MAIORES), demais: ordenados.slice(LIMITE_MAIORES) }
}

/** Ordena por volume e corta (a forma curta para quem só precisa dos dois grupos). */
export function maioresEDemais<T>(
  itens: readonly T[],
  volume: (t: T) => number,
  nome: (t: T) => string,
): MaioresEDemais<T> {
  return cortarMaiores(ordenarPorVolume(itens, volume, nome))
}
