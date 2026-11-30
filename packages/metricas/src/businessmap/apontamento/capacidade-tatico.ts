/**
 * Capacidade por pessoa e por dia da aba Capacidade (pedido 119, lote L2, decisões P6 a P8 e Q-C do dono), cálculo
 * puro da biblioteca T2.5. Só BusinessMap. Uso restrito à aba Capacidade; nada daqui serve a outra tela.
 *
 * Regras do dia, em segundos inteiros, contra a jornada J (31.680 s, parâmetro da versão de critério):
 * - nominal: J no dia útil em que a pessoa está ativa na lista do RH (vigência); 0 no resto;
 * - extras: o que passar de J no dia útil, mais tudo o que se aponta em feriado ou fim de semana;
 * - ausência: o que faltar para J no dia útil; o dia útil sem apontamento conta J inteiro;
 * - disponível = nominal - ausências; disponibilidade e indisponibilidade em % do nominal.
 * Dia fora da vigência no RH: nominal, extras e ausência 0 (as horas, se houver, ficam só em `apontadas`).
 * O total do time é a soma dos totais das pessoas, com os percentuais refeitos sobre as somas.
 * Cobertura (K-920, decisões 4, complemento e 4b): só dia útil ativo no RH conta, com teto diário de 8 h 48 (padrão da
 * versão datada, parâmetro), de 0 a 100%. Sábado, domingo e feriado: hora inteira como extra e fora da cobertura. Dia
 * fora da lista do RH: apontada sem extra nem cobertura; `apontadasForaDoRh` leva a quantidade ao aviso da tela.
 */
import type { PessoaRef } from '@metricas-dspd/contratos'
import { diaDeIso, ehDiaUtil, isoDeDia, type Calendario } from '../../core/calendario'
import {
  PARAMETROS_CAPACIDADE_APONTAMENTO,
  PARAMETROS_COBERTURA_APONTAMENTO,
} from '../../core/criterios'
import { amostraPequena } from '../../core/estatistica'
import type { DiaRegularidade } from './regularidade'

/** Faixa de datas AAAA-MM-DD em que a pessoa está ativa na lista do RH; `ate: null` = vigência aberta. */
export interface VigenciaRh {
  de: string
  ate: string | null
}

export interface PessoaCapacidadeEntrada {
  pessoaRef: PessoaRef
  /** Dias com apontamento; várias entradas na mesma data somam os segundos. */
  dias: readonly Pick<DiaRegularidade, 'data' | 'segundos'>[]
  vigencias: readonly VigenciaRh[]
}

export interface ParametrosCapacidadeTatico {
  jornadaSegundos: number
  /** Teto diário das apontadas só na cobertura; `null` = sem teto. Padrão: 8 h 48 (decisão 4, versão datada). */
  tetoApontadasPorDiaSegundos: number | null
}

export interface EntradaCapacidadeTatico {
  pessoas: readonly PessoaCapacidadeEntrada[]
  calendario: Calendario
  /** Dias AAAA-MM-DD, inclusive nos dois extremos. */
  periodo: { de: string; ate: string }
  parametros?: Partial<ParametrosCapacidadeTatico>
}

export interface DiaCapacidade {
  data: string
  apontadas: number
  nominal: number
  extras: number
  ausencia: number
  disponivel: number
}

export interface TotaisCapacidade {
  nominal: number
  apontadas: number
  extras: number
  ausencia: number
  disponivel: number
  /** Fórmula da aba (O2): disponível + extras. */
  trabalhadas: number
  /** disponível sobre nominal, em %; `null` com nominal 0. */
  disponibilidadePct: number | null
  indisponibilidadePct: number | null
  /** Decisão 4: apontadas de dia útil ativo (com o teto diário) sobre nominal, em %; `null` com nominal 0. */
  coberturaPct: number | null
  apontadasParaCobertura: number
  /** Decisão 4b: segundos apontados em dia fora da lista do RH (sem extra nem cobertura), para o aviso da tela. */
  apontadasForaDoRh: number
  /** Dias úteis nominais na soma (n da regra de amostra pequena, 1 a 19 sai com o aviso). */
  diasNominais: number
  amostraPequena: boolean
}

export interface CapacidadePessoaDia {
  pessoaRef: PessoaRef
  dias: DiaCapacidade[]
  total: TotaisCapacidade
}

export interface ResultadoCapacidadeTatico {
  porPessoa: CapacidadePessoaDia[]
  time: TotaisCapacidade
}

const vigente = (iso: string, vs: readonly VigenciaRh[]): boolean =>
  vs.some((v) => iso >= v.de && (v.ate === null || iso <= v.ate))

const pct = (parte: number, total: number): number | null =>
  total === 0 ? null : (parte / total) * 100

interface Somas {
  nominal: number
  apontadas: number
  extras: number
  ausencia: number
  apontadasParaCobertura: number
  apontadasForaDoRh: number
  diasNominais: number
}

const totais = (s: Somas): TotaisCapacidade => {
  const disponivel = s.nominal - s.ausencia
  return {
    ...s,
    disponivel,
    trabalhadas: disponivel + s.extras,
    disponibilidadePct: pct(disponivel, s.nominal),
    indisponibilidadePct: pct(s.ausencia, s.nominal),
    coberturaPct: pct(s.apontadasParaCobertura, s.nominal),
    amostraPequena: amostraPequena(s.diasNominais),
  }
}

const somar = (a: Somas, b: Somas): Somas => ({
  nominal: a.nominal + b.nominal,
  apontadas: a.apontadas + b.apontadas,
  extras: a.extras + b.extras,
  ausencia: a.ausencia + b.ausencia,
  apontadasParaCobertura: a.apontadasParaCobertura + b.apontadasParaCobertura,
  apontadasForaDoRh: a.apontadasForaDoRh + b.apontadasForaDoRh,
  diasNominais: a.diasNominais + b.diasNominais,
})

const ZERO: Somas = {
  nominal: 0,
  apontadas: 0,
  extras: 0,
  ausencia: 0,
  apontadasParaCobertura: 0,
  apontadasForaDoRh: 0,
  diasNominais: 0,
}

export function calcularCapacidadeTatico(e: EntradaCapacidadeTatico): ResultadoCapacidadeTatico {
  const jornada = e.parametros?.jornadaSegundos ?? PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos
  const teto =
    e.parametros?.tetoApontadasPorDiaSegundos === undefined
      ? PARAMETROS_COBERTURA_APONTAMENTO.tetoApontadasPorDiaSegundos
      : e.parametros.tetoApontadasPorDiaSegundos
  const ini = diaDeIso(e.periodo.de)
  const fim = diaDeIso(e.periodo.ate)
  const porPessoa: CapacidadePessoaDia[] = []
  let soma = ZERO
  for (const p of e.pessoas) {
    // soma diária, como na regularidade: mais de uma entrada na mesma data soma os segundos
    const porDia = new Map<string, number>()
    for (const d of p.dias) porDia.set(d.data, (porDia.get(d.data) ?? 0) + d.segundos)
    const dias: DiaCapacidade[] = []
    let s = ZERO
    for (let dia = ini; dia <= fim; dia++) {
      const iso = isoDeDia(dia)
      const apontadas = porDia.get(iso) ?? 0
      const util = ehDiaUtil(dia, e.calendario)
      const ativo = vigente(iso, p.vigencias)
      const nominal = ativo && util ? jornada : 0
      const extras = !ativo ? 0 : util ? Math.max(0, apontadas - jornada) : apontadas
      const ausencia = nominal === 0 ? 0 : Math.max(0, jornada - apontadas)
      dias.push({ data: iso, apontadas, nominal, extras, ausencia, disponivel: nominal - ausencia })
      s = somar(s, {
        nominal,
        apontadas,
        extras,
        ausencia,
        apontadasParaCobertura:
          ativo && util ? (teto === null ? apontadas : Math.min(apontadas, teto)) : 0,
        apontadasForaDoRh: ativo ? 0 : apontadas,
        diasNominais: nominal > 0 ? 1 : 0,
      })
    }
    porPessoa.push({ pessoaRef: p.pessoaRef, dias, total: totais(s) })
    soma = somar(soma, s)
  }
  return { porPessoa, time: totais(soma) }
}
