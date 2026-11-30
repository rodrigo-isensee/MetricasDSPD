import type { ResultadoS1 } from '@metricas-dspd/contratos'
import { fmtNumero } from '@/lib/formatar'

type ClasseS1 = ResultadoS1['prioridades'][number]['restauracao']
type UnidadeExibicao = NonNullable<ClasseS1['exibirEm']>
type Relogio = ClasseS1['unidade']

/** "horas úteis" com até 2 casas e sem zeros sobrando (15 min = "0,25 horas úteis"). Nunca minutos nem horas corridas (J2). */
export function fmtHU(h: number): string {
  return `${fmtNumero(h, 2)} ${h === 1 ? 'hora útil' : 'horas úteis'}`
}

/**
 * Prazo do S1 na unidade em que o PROC o escreve, com o relógio da célula (K-314, Q-099-11).
 * `exibirEm`: `min` (h × 60), `h` ou `dia` (h ÷ `horasPorDiaUtil` do resultado, nunca constante).
 * `relogio`: `util` escreve "útil/úteis"; `corrido` escreve "corrido(a)(s)". Até 2 casas, sem zeros sobrando; singular até 1,0.
 * `exibirEm` nulo (vigência anterior ao K-314): horas com o rótulo do relógio. A unidade nunca é deduzida do valor.
 */
export function fmtPrazo(
  h: number,
  exibirEm: UnidadeExibicao | null,
  relogio: Relogio,
  horasPorDiaUtil: number,
): string {
  const un = exibirEm ?? 'h'
  const v = Math.round((un === 'min' ? h * 60 : un === 'dia' ? h / horasPorDiaUtil : h) * 100) / 100
  const singular = v <= 1
  const util = relogio === 'util'
  const nome = un === 'min' ? 'min' : un === 'h' ? 'h' : singular ? 'dia' : 'dias'
  const feminino = un === 'h'
  const rotulo = util
    ? singular
      ? 'útil'
      : 'úteis'
    : `corrid${feminino ? 'a' : 'o'}${singular ? '' : 's'}`
  return `${fmtNumero(v, 2)} ${nome} ${rotulo}`
}

/**
 * Estatística do S1 (típico, P85, P95, média) numa unidade legível (K-709): o alvo continua na unidade do PROC,
 * mas o valor medido sobe de minutos para horas a partir de 60 min e de horas para dias a partir de 2 dias
 * (dia corrido = 24 h; dia útil = `horasPorDiaUtil`). Só troca a unidade de exibição; o número vem pronto do servidor.
 */
export function fmtPrazoLegivel(
  h: number,
  exibirEm: UnidadeExibicao | null,
  relogio: Relogio,
  horasPorDiaUtil: number,
): string {
  const util = relogio === 'util'
  const horasDoDia = util ? horasPorDiaUtil : 24
  // Sem unidade de exibição (vigência anterior ao K-314) a unidade nunca é deduzida do valor.
  if (exibirEm === null) return fmtPrazo(h, exibirEm, relogio, horasPorDiaUtil)
  if (exibirEm === 'min' && h < 1) return fmtPrazo(h, exibirEm, relogio, horasPorDiaUtil)
  if (h >= 2 * horasDoDia) {
    const d = Math.round((h / horasDoDia) * 100) / 100
    return `${fmtNumero(d, 2)} dias ${util ? 'úteis' : 'corridos'}`
  }
  if (exibirEm === 'min') {
    const v = Math.round(h * 100) / 100
    return `${fmtNumero(v, 2)} h ${util ? (v <= 1 ? 'útil' : 'úteis') : v <= 1 ? 'corrida' : 'corridas'}`
  }
  return fmtPrazo(h, exibirEm, relogio, horasPorDiaUtil)
}

/** Valor na unidade da linha, com 2 casas; positivo que arredonda para zero vira "menos de 0,01 <unidade>". */
export function fmtPrazoNaUnidade(
  h: number,
  un: UnidadeExibicao | null,
  relogio: Relogio,
  horasPorDiaUtil: number,
): string {
  const horasDoDia = relogio === 'util' ? horasPorDiaUtil : 24
  if (un !== null && h > 0) {
    const v = un === 'min' ? h * 60 : un === 'dia' ? h / horasDoDia : h
    if (Math.round(v * 100) / 100 === 0) {
      const rotulo = fmtPrazo(
        un === 'min' ? 1 / 60 : un === 'dia' ? horasDoDia : 1,
        un,
        relogio,
        horasDoDia,
      )
      return `menos de 0,01 ${rotulo.slice(rotulo.indexOf(' ') + 1)}`
    }
  }
  return fmtPrazo(h, un, relogio, horasDoDia)
}

export const minusculo = (p: string) => p.toLowerCase()
