import type { AmostraPequena, Estatistica, Intervalo } from '@metricas-dspd/contratos'
import { amostraPequena, estatistica, publicavel } from './estatistica'
import { mediana } from './percentil'

/** Visão do cliente e do time do MESMO item (mesma unidade). */
export interface ParVisoes {
  cliente: number
  time: number
}

export interface MedianasEspera {
  cliente: number
  time: number
  indicePct: number
  acimaDe50: boolean
}

export interface PontoEspera {
  n: number
  cliente: number | null
  time: number | null
  indicePct: number | null
}

const r2 = (v: number): number => Math.round(v * 100) / 100

/** Espera invisível = (cliente - time) / cliente, em %, sobre as medianas dos mesmos itens. */
export const indiceEspera = (cliente: number, time: number): number =>
  cliente > 0 ? ((cliente - time) / cliente) * 100 : 0

function medianas(itens: readonly ParVisoes[]): MedianasEspera {
  const c = mediana(itens.map((x) => x.cliente))
  const t = mediana(itens.map((x) => x.time))
  const i = indiceEspera(c, t)
  return { cliente: r2(c), time: r2(t), indicePct: r2(i), acimaDe50: i > 50 }
}

/**
 * Estatística de UM segmento (um tipo de demanda, uma prioridade, ou o próprio nível quando a
 * granularidade já é o segmento). De 1 a 19 itens sai `insuficiente` com o valor (amostra pequena, ADR 0039); com 0, sem valor.
 */
export function estatisticaEspera(
  itens: readonly ParVisoes[],
  janela: Intervalo,
): Estatistica<MedianasEspera> {
  return estatistica(itens.length, janela, () => medianas(itens))
}

/** Ponto mensal da série: com menos de 20 itens na janela do mês, as medianas ficam nulas. */
export function pontoEspera(itens: readonly ParVisoes[]): PontoEspera {
  if (!publicavel(itens.length))
    return { n: itens.length, cliente: null, time: null, indicePct: null }
  const m = medianas(itens)
  return { n: itens.length, cliente: m.cliente, time: m.time, indicePct: m.indicePct }
}

/**
 * Irmão do ponto mensal para 1 a 19 itens (ADR 0039; o campo de corte próprio `cliente`/`time`/`indicePct` segue nulo):
 * `n` e as medianas calculadas. Ausente com 0 item e com 20 ou mais.
 */
export function pontoEsperaAmostraPequena(
  itens: readonly ParVisoes[],
): AmostraPequenaEspera | undefined {
  if (!amostraPequena(itens.length)) return undefined
  const m = medianas(itens)
  return { n: itens.length, valor: { cliente: m.cliente, time: m.time, indicePct: m.indicePct } }
}

export type AmostraPequenaEspera = AmostraPequena<{
  cliente: number
  time: number
  indicePct: number
}>

/**
 * Trio do EI-SUST por chamado (K-705, critério `118:EI_SUST-tres-partes`): fila inicial, espera fora do time e tempo do time, mais o
 * `cliente` (a vida do chamado sem as finais). Por chamado, `filaInicial + espera + time = cliente`; as MEDIANAS das partes são
 * independentes e não somam a mediana do cliente (P-705-6). Só Acelerato.
 */
export interface ParVisoesSust extends ParVisoes {
  filaInicial: number
  espera: number
}

export interface MedianasEsperaSust extends MedianasEspera {
  filaInicial: number
  espera: number
}

export interface PontoEsperaSust extends PontoEspera {
  filaInicial: number | null
  espera: number | null
}

export type AmostraPequenaEsperaSust = AmostraPequena<{
  cliente: number
  time: number
  indicePct: number
  filaInicial: number
  espera: number
}>

function medianasSust(itens: readonly ParVisoesSust[]): MedianasEsperaSust {
  return {
    ...medianas(itens),
    filaInicial: r2(mediana(itens.map((x) => x.filaInicial))),
    espera: r2(mediana(itens.map((x) => x.espera))),
  }
}

/** Irmã de `estatisticaEspera` para trios: mesma mediana e mesma regra de publicação (20; de 1 a 19 `insuficiente` com valor). */
export function estatisticaEsperaSust(
  itens: readonly ParVisoesSust[],
  janela: Intervalo,
): Estatistica<MedianasEsperaSust> {
  return estatistica(itens.length, janela, () => medianasSust(itens))
}

/** Irmã de `pontoEspera` para trios: com menos de 20 itens, todas as medianas ficam nulas. */
export function pontoEsperaSust(itens: readonly ParVisoesSust[]): PontoEsperaSust {
  if (!publicavel(itens.length))
    return {
      n: itens.length,
      cliente: null,
      time: null,
      indicePct: null,
      filaInicial: null,
      espera: null,
    }
  const m = medianasSust(itens)
  return {
    n: itens.length,
    cliente: m.cliente,
    time: m.time,
    indicePct: m.indicePct,
    filaInicial: m.filaInicial,
    espera: m.espera,
  }
}

/** Irmã de `pontoEsperaAmostraPequena` para trios (ADR 0039): ausente com 0 item e com 20 ou mais. */
export function pontoEsperaSustAmostraPequena(
  itens: readonly ParVisoesSust[],
): AmostraPequenaEsperaSust | undefined {
  if (!amostraPequena(itens.length)) return undefined
  const m = medianasSust(itens)
  return {
    n: itens.length,
    valor: {
      cliente: m.cliente,
      time: m.time,
      indicePct: m.indicePct,
      filaInicial: m.filaInicial,
      espera: m.espera,
    },
  }
}
