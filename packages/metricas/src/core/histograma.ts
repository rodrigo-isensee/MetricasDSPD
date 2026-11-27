import type { FaixaDias, FaixaHistograma } from '@metricas-dspd/contratos'
import type { Amostra } from './amostra'
import { PISO_AMOSTRA } from './estatistica'
import { percentil } from './percentil'

export interface DefFaixa {
  min: number
  /** null = aberta ("+N"). */
  max: number | null
}

const rotulo = (f: DefFaixa): string =>
  f.max === null ? `+${f.min - 1}` : f.min === f.max ? `${f.min}` : `${f.min}-${f.max}`

/** Faixas inteiras e inclusivas, aplicadas sobre floor(valor). PROVISÓRIAS (P14, pergunta 13). */
export const FAIXAS = {
  rapida: [
    { min: 0, max: 1 },
    { min: 2, max: 3 },
    { min: 4, max: 5 },
    { min: 6, max: 10 },
    { min: 11, max: 20 },
    { min: 21, max: null },
  ],
  lenta: [
    { min: 0, max: 5 },
    { min: 6, max: 10 },
    { min: 11, max: 20 },
    { min: 21, max: 40 },
    { min: 41, max: 80 },
    { min: 81, max: null },
  ],
  frente: [
    { min: 0, max: 10 },
    { min: 11, max: 20 },
    { min: 21, max: 40 },
    { min: 41, max: 80 },
    { min: 81, max: 160 },
    { min: 161, max: null },
  ],
  projeto: [
    { min: 0, max: 40 },
    { min: 41, max: 80 },
    { min: 81, max: 120 },
    { min: 121, max: 180 },
    { min: 181, max: 260 },
    { min: 261, max: null },
  ],
  /** Horas úteis na fila de atribuição (S10), sobre floor(horas). */
  atribuicao: [
    { min: 0, max: 0 },
    { min: 1, max: 1 },
    { min: 2, max: 3 },
    { min: 4, max: 7 },
    { min: 8, max: 15 },
    { min: 16, max: null },
  ],
  /** Idade de backlog em dias corridos (faixas longas permitidas só aqui). */
  backlog: [
    { min: 0, max: 30 },
    { min: 31, max: 60 },
    { min: 61, max: 90 },
    { min: 91, max: 180 },
    { min: 181, max: 365 },
    { min: 366, max: null },
  ],
} as const satisfies Record<string, readonly DefFaixa[]>

export type PresetFaixas = keyof typeof FAIXAS

/** Rótulo da faixa de backlog (dias corridos) em que a idade cai: o mesmo que o histograma do O10 publica. */
export function rotuloFaixaBacklog(idadeDiasCorridos: number): string {
  return rotulo(FAIXAS.backlog[indiceFaixa(idadeDiasCorridos, FAIXAS.backlog)] as DefFaixa)
}

export function indiceFaixa(valor: number, faixas: readonly DefFaixa[]): number {
  const v = Math.floor(valor)
  for (let i = 0; i < faixas.length; i++) {
    const f = faixas[i] as DefFaixa
    if (v >= f.min && (f.max === null || v <= f.max)) return i
  }
  return faixas.length - 1
}

export function contarFaixas(
  valores: readonly number[],
  faixas: readonly DefFaixa[],
): FaixaHistograma[] {
  const cont = faixas.map(() => 0)
  for (const v of valores) {
    const i = indiceFaixa(v, faixas)
    cont[i] = (cont[i] as number) + 1
  }
  return faixas.map((f, i) => ({
    rotulo: rotulo(f),
    min: f.min,
    max: f.max,
    contagem: cont[i] as number,
  }))
}

/**
 * Histograma de uma única amostra (logo, de uma única classe e granularidade). Devolve as faixas a partir de 1 item
 * (decisão 11a, ADR 0039); quem chama separa a amostra pequena (1 a 19, `amostraPequena`: o valor sai no irmão
 * `<campo>AmostraPequena` ou na estatística `insuficiente` com `valor`, sempre com `n`) do publicável (20 ou mais).
 * Null só com 0 item.
 */
export function histograma(a: Amostra, faixas: readonly DefFaixa[]): FaixaHistograma[] | null {
  if (a.valores.length < PISO_AMOSTRA) return null
  return contarFaixas(a.valores, faixas)
}

/**
 * Contagem empilhada por uma classe auxiliar (ex.: tipo no O10). Uma série de valores por classe.
 *
 * SÓ PARA CONTAGEM DE RETRATO (itens abertos hoje, como o backlog do O10): não é distribuição de
 * tempo concluído e por isso NÃO aplica a regra de 20 itens (a contagem de um censo é publicável
 * com qualquer n). Para distribuição de tempo concluído use `histograma`, que devolve null abaixo
 * de 20. As classes empilhadas devem ser tipos de demanda da MESMA granularidade (story, frente e
 * projeto nunca no mesmo histograma).
 */
export function histogramaEmpilhado(
  itens: readonly { valor: number; classe: string }[],
  faixas: readonly DefFaixa[],
  classes: readonly string[],
): FaixaHistograma[] {
  const m = faixas.map(() => new Map<string, number>())
  for (const it of itens) {
    const mm = m[indiceFaixa(it.valor, faixas)] as Map<string, number>
    mm.set(it.classe, (mm.get(it.classe) ?? 0) + 1)
  }
  return faixas.map((f, i) => {
    const mm = m[i] as Map<string, number>
    const empilhado = classes
      .map((classe) => ({ classe, contagem: mm.get(classe) ?? 0 }))
      .filter((x) => x.contagem > 0)
    return {
      rotulo: rotulo(f),
      min: f.min,
      max: f.max,
      contagem: empilhado.reduce((s, x) => s + x.contagem, 0),
      empilhado,
    }
  })
}

/** Larguras candidatas (dias úteis) das faixas do O3; a menor que deixa o P85 numa faixa fechada vence. */
const LARGURAS_CICLO = [3, 5, 10, 20, 50] as const
/** Largura final, usada quando nenhuma das candidatas deixa o P85 numa faixa fechada. */
const LARGURA_CICLO_MAXIMA = 100
/** Faixas fechadas do O3 antes da aberta: no máximo 8 + 1 = 9 barras (teto 10). */
const FECHADAS_CICLO = 8

/**
 * Faixas de dias úteis do tempo de ciclo (O3) de UMA classe (tipo): largura fixa, 8 faixas fechadas e a última
 * aberta ("24+" com largura 3). Só conta; nenhum percentil muda. Devolve as faixas a partir de 1 item (decisão 11a);
 * quem chama separa a amostra pequena (1 a 19, `amostraPequena`) do publicável (20 ou mais). Null só com 0 item.
 * A largura sai do P85 da própria amostra, para que o "prazo seguro" caia numa faixa fechada quando couber.
 */
export function faixasDiasCiclo(a: Amostra): FaixaDias[] | null {
  if (a.valores.length < PISO_AMOSTRA) return null
  const p85 = percentil(a.valores, 0.85)
  const largura = LARGURAS_CICLO.find((w) => p85 < FECHADAS_CICLO * w) ?? LARGURA_CICLO_MAXIMA
  const defs: DefFaixa[] = []
  for (let i = 0; i < FECHADAS_CICLO; i++)
    defs.push({ min: i * largura, max: (i + 1) * largura - 1 })
  defs.push({ min: FECHADAS_CICLO * largura, max: null })
  return contarFaixas(a.valores, defs).map((f) => ({
    // largura mínima 3 (LARGURAS_CICLO): faixa fechada nunca tem min === max
    rotulo: f.max === null ? `${f.min}+` : `${f.min}-${f.max}`,
    de: f.min,
    ate: f.max,
    contagem: f.contagem,
  }))
}

/**
 * Rótulo da faixa (entre as `faixas` do O3 já calculadas) em que cai um valor em dias úteis: o mesmo `indiceFaixa`
 * (floor) que contou os itens, para o front não repetir arredondamento.
 */
export function rotuloDaFaixaDias(valor: number, faixas: readonly FaixaDias[]): string {
  const defs: DefFaixa[] = faixas.map((f) => ({ min: f.de, max: f.ate }))
  // `as FaixaDias`: `indiceFaixa` devolve sempre um índice dentro de `defs`, e `faixas` vem de `faixasDiasCiclo`, que entrega 9 faixas ou
  // `null` (nunca vazia). Com `faixas` vazio isto daria `undefined.rotulo`; quem chama não passa `null`.
  return (faixas[indiceFaixa(valor, defs)] as FaixaDias).rotulo
}
