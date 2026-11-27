/**
 * Regularidade do apontamento por pessoa (pedido 113, exceção 2, ADR 0020 R10-9), cálculo puro da biblioteca T2.5.
 * Recebe os dias de UMA pessoa, sem identidade (nem rótulo, nem `pessoaRef`), e devolve por mês a classe de cada dia
 * útil contra a jornada. Sem horas, sem segundos e sem subgrupo na saída; só contagens e porcentagens. Nenhuma ordem,
 * média, faixa nem comparação entre pessoas ou entre meses: isso é uso proibido. Só BusinessMap.
 *
 * Jornada e tolerância são parâmetros da versão de critério `apontamento-regularidade`, nunca constantes aqui.
 */
import {
  PARAMETROS_REGULARIDADE_APONTAMENTO,
  VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE,
} from '../../core/criterios'
import {
  diaDeIso,
  ehDiaUtil,
  isoDeDia,
  mesDeDia,
  primeiroDiaDoMes,
  ultimoDiaDoMes,
  type Calendario,
} from '../../core/calendario'
import { amostraPequena } from '../../core/estatistica'

export type ClasseRegularidade = 'sem' | 'abaixo' | 'completo' | 'acima'
export const CLASSES_REGULARIDADE: readonly ClasseRegularidade[] = [
  'sem',
  'abaixo',
  'completo',
  'acima',
]

export type EstadoMesRegularidade = 'fechado' | 'em-andamento' | 'sem-dado'

/** Um dia da pessoa: `segundos` é a soma do dia; `ausencia` diz que o dia tem qualquer hora de Ausência (49a). */
export interface DiaRegularidade {
  /** AAAA-MM-DD (America/Sao_Paulo). */
  data: string
  segundos: number
  ausencia: boolean
}

export interface ParametrosRegularidade {
  jornadaSegundos: number
  toleranciaSegundos: number
}

export interface EntradaRegularidade {
  /** Dias da pessoa; mais de uma entrada na mesma data somam os segundos e a ausência vale se qualquer uma tiver. */
  dias: readonly DiaRegularidade[]
  calendario: Calendario
  /** Meses AAAA-MM, do primeiro ao último inclusive (o último é o mês em andamento). */
  janela: { de: string; ate: string }
  /** Primeiro dia coberto pela carga do worklog; `null` = sem cobertura (todos os meses saem `sem-dado`). */
  inicioCarga: string | null
  /** Último dia da última coleta concluída; `null` = sem coleta. O mês que a contém fica `em-andamento`. */
  ultimaColetaOk: string | null
  /** Do primeiro ao último apontamento da pessoa (41a); dia útil fora dele sai da conta. `null` = sem recorte. */
  periodoAtivo: { de: string; ate: string } | null
  parametros?: ParametrosRegularidade
}

export interface ClasseDoMes {
  dias: number
  /** Porcentagem dos dias na conta; `null` quando não há dia na conta. */
  pct: number | null
}

export interface RegularidadeMes {
  mes: string
  estado: EstadoMesRegularidade
  /** 1 a 19 dias na conta (11a, ADR 0039): o número sai com o aviso. */
  amostraPequena: boolean
  diasUteisNaConta: number
  sem: ClasseDoMes
  abaixo: ClasseDoMes
  completo: ClasseDoMes
  acima: ClasseDoMes
  /** Um campo só (A2): dia útil com ausência apontada somado ao dia útil fora do período ativo ou da carga. */
  diasForaDaConta: number
  /** Dias de fim de semana ou feriado com apontamento: não entram nas porcentagens (contagem à parte). */
  diasForaDosUteisComApontamento: number
}

/** Classe do dia útil contra a jornada: `completo` é jornada ± tolerância, inclusive (46c). */
export function classeDoDia(segundos: number, p: ParametrosRegularidade): ClasseRegularidade {
  if (segundos <= 0) return 'sem'
  if (segundos < p.jornadaSegundos - p.toleranciaSegundos) return 'abaixo'
  if (segundos <= p.jornadaSegundos + p.toleranciaSegundos) return 'completo'
  return 'acima'
}

/** Período ativo da pessoa: do primeiro ao último dia com apontamento (segundos > 0), ou `null` sem nenhum. */
export function periodoAtivoDe(
  dias: readonly Pick<DiaRegularidade, 'data' | 'segundos'>[],
): { de: string; ate: string } | null {
  const datas = dias.filter((d) => d.segundos > 0).map((d) => d.data)
  if (datas.length === 0) return null
  // datas ISO: a ordem de texto é a cronológica
  return {
    de: datas.reduce((m, d) => (d < m ? d : m)),
    ate: datas.reduce((m, d) => (d > m ? d : m)),
  }
}

const vazio = (): ClasseDoMes => ({ dias: 0, pct: null })

export function regularidadeMensal(e: EntradaRegularidade): RegularidadeMes[] {
  const p = e.parametros ?? {
    jornadaSegundos: PARAMETROS_REGULARIDADE_APONTAMENTO.jornadaSegundos,
    toleranciaSegundos: PARAMETROS_REGULARIDADE_APONTAMENTO.toleranciaSegundos,
  }
  const porDia = new Map<string, { segundos: number; ausencia: boolean }>()
  for (const d of e.dias) {
    const atual = porDia.get(d.data) ?? { segundos: 0, ausencia: false }
    porDia.set(d.data, {
      segundos: atual.segundos + d.segundos,
      ausencia: atual.ausencia || d.ausencia,
    })
  }
  const saida: RegularidadeMes[] = []
  for (let mes = e.janela.de; mes <= e.janela.ate; mes = mesDeDia(ultimoDiaDoMes(mes) + 1)) {
    const ini = primeiroDiaDoMes(mes)
    const fim = ultimoDiaDoMes(mes)
    const semCobertura =
      e.inicioCarga === null ||
      e.ultimaColetaOk === null ||
      isoDeDia(fim) < e.inicioCarga ||
      isoDeDia(ini) > e.ultimaColetaOk
    if (semCobertura) {
      saida.push({
        mes,
        estado: 'sem-dado',
        amostraPequena: false,
        diasUteisNaConta: 0,
        sem: vazio(),
        abaixo: vazio(),
        completo: vazio(),
        acima: vazio(),
        diasForaDaConta: 0,
        diasForaDosUteisComApontamento: 0,
      })
      continue
    }
    const emAndamento = e.ultimaColetaOk !== null && e.ultimaColetaOk < isoDeDia(fim)
    const limite = emAndamento && e.ultimaColetaOk !== null ? diaDeIso(e.ultimaColetaOk) : fim
    const contagem: Record<ClasseRegularidade, number> = {
      sem: 0,
      abaixo: 0,
      completo: 0,
      acima: 0,
    }
    let foraDaConta = 0
    let foraDosUteis = 0
    for (let dia = ini; dia <= limite; dia++) {
      const iso = isoDeDia(dia)
      const d = porDia.get(iso)
      if (!ehDiaUtil(dia, e.calendario)) {
        if (d !== undefined && d.segundos > 0) foraDosUteis++
        continue
      }
      const foraDoAtivo =
        (e.inicioCarga !== null && iso < e.inicioCarga) ||
        (e.periodoAtivo !== null && (iso < e.periodoAtivo.de || iso > e.periodoAtivo.ate))
      if (foraDoAtivo || d?.ausencia === true) {
        foraDaConta++
        continue
      }
      contagem[classeDoDia(d?.segundos ?? 0, p)]++
    }
    const naConta = CLASSES_REGULARIDADE.reduce((s, c) => s + contagem[c], 0)
    const classe = (c: ClasseRegularidade): ClasseDoMes => ({
      dias: contagem[c],
      pct: naConta === 0 ? null : (contagem[c] / naConta) * 100,
    })
    saida.push({
      mes,
      estado: emAndamento ? 'em-andamento' : 'fechado',
      amostraPequena: amostraPequena(naConta),
      diasUteisNaConta: naConta,
      sem: classe('sem'),
      abaixo: classe('abaixo'),
      completo: classe('completo'),
      acima: classe('acima'),
      diasForaDaConta: foraDaConta,
      diasForaDosUteisComApontamento: foraDosUteis,
    })
  }
  return saida
}

/** Versão de critério que o cálculo aplica (id e data), para a rota carimbar a resposta sem constante própria. */
export const VERSAO_REGULARIDADE = VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE
