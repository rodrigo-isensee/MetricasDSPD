import {
  MINIMO_AMOSTRA,
  PISO_AMOSTRA,
  type Estatistica,
  type Intervalo,
  type Percentis,
  type PctDiasUteis,
  type PercentisComMedia,
  type Taxa,
} from '@metricas-dspd/contratos'
import type { Amostra } from './amostra'
import { media, mediana, ordenar, percentilOrdenado } from './percentil'

export { MINIMO_AMOSTRA, PISO_AMOSTRA }

/** `n` a partir de 20: estatística `ok`, sem aviso. */
export const publicavel = (n: number): boolean => n >= MINIMO_AMOSTRA

/** `n` de `PISO_AMOSTRA` a 19: a estatística é calculada e sai como `insuficiente` com o valor (amostra pequena, ADR 0039). */
export const amostraPequena = (n: number): boolean => n >= PISO_AMOSTRA && n < MINIMO_AMOSTRA

/**
 * Regra do limite (ADR 0039): n >= 20 é `ok`; de `PISO_AMOSTRA` a 19 é `insuficiente` COM `valor` (amostra pequena, a interface
 * mostra o aviso e `n`); com 0 item a função de cálculo nem é chamada e não há `valor`.
 */
export function estatistica<T>(n: number, janela: Intervalo, calcular: () => T): Estatistica<T> {
  if (amostraPequena(n))
    return { status: 'insuficiente', n, minimo: MINIMO_AMOSTRA, valor: calcular(), janela }
  if (!publicavel(n)) return { status: 'insuficiente', n, minimo: MINIMO_AMOSTRA, janela }
  return { status: 'ok', n, valor: calcular(), janela }
}

function calcularPercentis(valores: readonly number[]): Percentis {
  const o = ordenar(valores)
  return {
    p50: percentilOrdenado(o, 0.5),
    p85: percentilOrdenado(o, 0.85),
    p95: percentilOrdenado(o, 0.95),
  }
}

/**
 * P50/P85/P95 sem a regra de mínimo, para uso DENTRO de uma estatística já protegida por
 * `estatistica(n, ...)`. Só aceita `Amostra` (domínio e classe no tipo): valores soltos não entram.
 */
export const percentisDe = (a: Amostra): Percentis => calcularPercentis(a.valores)

/** Mediana de uma amostra de classe única (mesma regra: só dentro de uma estatística protegida). */
export const medianaDe = (a: Amostra): number => mediana(a.valores)

/** P50/P85/P95 de uma amostra de classe única, com a regra de mínimo. */
export function percentis(a: Amostra): Estatistica<Percentis> {
  return estatistica(a.valores.length, a.janela, () => calcularPercentis(a.valores))
}

/** A média só existe junto dos percentis (nunca sozinha). */
export function resumoComMedia(a: Amostra): Estatistica<PercentisComMedia> {
  return estatistica(a.valores.length, a.janela, () => ({
    ...calcularPercentis(a.valores),
    media: media(a.valores),
  }))
}

/**
 * Irmão `statusMetaAmostraPequena` (ADR 0039, L6): com n de `PISO_AMOSTRA` a 19 e o valor calculado, o veredito da mesma regra
 * de 20 em diante (`dentro(valor)`), com o `n`; senão `{}` (n >= 20, n = 0 ou sem valor). O `statusMeta` não muda.
 */
export function statusMetaAmostraPequena(
  n: number,
  valor: number | null | undefined,
  dentro: (v: number) => boolean,
): { statusMetaAmostraPequena?: { n: number; valor: 'dentro' | 'fora' } } {
  if (!amostraPequena(n) || valor === null || valor === undefined) return {}
  return { statusMetaAmostraPequena: { n, valor: dentro(valor) ? 'dentro' : 'fora' } }
}

/** k de n; de 1 a 19 o percentual sai em `insuficiente` (amostra pequena); com n = 0 não há percentual. */
export function taxa(k: number, n: number): Taxa {
  if (amostraPequena(n))
    return { status: 'insuficiente', k, n, minimo: MINIMO_AMOSTRA, pct: (k / n) * 100 }
  if (!publicavel(n)) return { status: 'insuficiente', k, n, minimo: MINIMO_AMOSTRA }
  return { status: 'ok', k, n, pct: (k / n) * 100 }
}

/**
 * Participação em dias úteis (O19-pct = B, 2026-10-16): `diasUteis` da causa sobre `totalDiasUteis`, em dias úteis
 * já arredondados para publicação. O limite de 20 (e o piso) vale sobre o número de `bloqueios` da causa, nunca sobre os dias.
 * Total zero com 20 ou mais bloqueios (todos fora do expediente) publica 0%.
 */
export function pctDiasUteis(
  bloqueios: number,
  diasUteis: number,
  totalDiasUteis: number,
): PctDiasUteis {
  if (amostraPequena(bloqueios))
    return {
      status: 'insuficiente',
      bloqueios,
      diasUteis,
      totalDiasUteis,
      minimo: MINIMO_AMOSTRA,
      pct: totalDiasUteis === 0 ? 0 : (diasUteis / totalDiasUteis) * 100,
    }
  if (!publicavel(bloqueios))
    return { status: 'insuficiente', bloqueios, diasUteis, totalDiasUteis, minimo: MINIMO_AMOSTRA }
  return {
    status: 'ok',
    bloqueios,
    diasUteis,
    totalDiasUteis,
    pct: totalDiasUteis === 0 ? 0 : (diasUteis / totalDiasUteis) * 100,
  }
}

/** Percentual simples ou null abaixo do mínimo. */
export function pctOuNulo(k: number, n: number): number | null {
  return publicavel(n) ? (k / n) * 100 : null
}

export const arredondar = (v: number, casas = 2): number => {
  const f = 10 ** casas
  return Math.round(v * f) / f
}
