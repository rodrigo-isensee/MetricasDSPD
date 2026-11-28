import { fmtDiasUteis, fmtNumero } from '@/lib/formatar'

/** Tempo curto pede casa decimal: 0,43 dia não vira 0 nem 1 (W5-12 D8). De 5 dias em diante, ou quando já é inteiro, sem casa. */
export const casasDoTempo = (v: number): number => (v < 5 && !Number.isInteger(v) ? 1 : 0)

const arredonda = (v: number, casas: number): number => Math.round(v * 10 ** casas) / 10 ** casas

/** Positivo abaixo de 0,05 não vira "0": diria que não houve tempo (W5-12 QA A3). */
const minusculo = (v: number): boolean => v > 0 && v < 0.05

/** O número que a tela mostra, com a casa do próprio valor. */
export const valorExibidoTempo = (v: number): number => arredonda(v, casasDoTempo(v))

export const fmtTempo = (v: number): string =>
  minusculo(v) ? 'menos de 0,1' : fmtNumero(v, casasDoTempo(v))
export const fmtDiasTempo = (v: number): string =>
  minusculo(v) ? 'menos de 0,1 dia útil' : fmtDiasUteis(v, casasDoTempo(v))

/** Subtração dos dois números exibidos, cada um com a casa do próprio valor (W5-12 D7). */
function contaO9(clienteP50: number, cicloP50: number) {
  const y = valorExibidoTempo(clienteP50)
  const c = valorExibidoTempo(cicloP50)
  const casas = Math.max(casasDoTempo(clienteP50), casasDoTempo(cicloP50))
  return { y, x: arredonda(y - c, casas), casas }
}

/** O texto do número da distância: a frase e o selo usam este mesmo (W5-12 A1 da segunda volta). */
export function textoDistanciaO9(clienteP50: number, cicloP50: number): string {
  const { x, casas } = contaO9(clienteP50, cicloP50)
  return fmtNumero(x, casas === 1 && !Number.isInteger(x) ? 1 : 0)
}

/**
 * Frase do O9 "X dos Y dias passam antes do compromisso" montada com os números exibidos:
 * X é a diferença entre o pedido (Y) e o compromisso, cada um arredondado pela própria casa.
 */
export function fraseDistanciaO9(clienteP50: number, cicloP50: number): string {
  const { y } = contaO9(clienteP50, cicloP50)
  return `${textoDistanciaO9(clienteP50, cicloP50)} dos ${fmtTempo(y)} dias passam antes do compromisso`
}

/** Distância exibida: a mesma conta da frase. */
export function distanciaExibidaO9(clienteP50: number, cicloP50: number): number {
  return contaO9(clienteP50, cicloP50).x
}

/** O mês ("AAAA-MM") ainda está em andamento quando a data de referência cai nele e não é o último dia (W5-12 D13). */
export function mesEmAndamento(mes: string, referencia: string): boolean {
  if (mes.slice(0, 7) !== referencia.slice(0, 7)) return false
  const [a, m, d] = referencia.split('-').map(Number) as [number, number, number]
  const ultimo = new Date(Date.UTC(a, m, 0)).getUTCDate()
  return d < ultimo
}

export const MARCA_EM_ANDAMENTO = ' (em andamento)'
