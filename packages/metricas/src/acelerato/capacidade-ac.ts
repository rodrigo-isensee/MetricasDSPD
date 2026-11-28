import type { FiltrosSustentacao, ResultadoS1, ResultadoS8 } from '@metricas-dspd/contratos'
import type { ExtensaoAC } from './extensao'
import type { ContextoAC } from './indice'
import { calcularS1 } from './s1'
import { calcularS8 } from './s8'

/**
 * Bloco Acelerato da aba Capacidade (pedido 119, L7, K-903). Sem cálculo próprio: só recorta o que a S1 e a S8 já publicam para o mesmo filtro.
 * - incidentes do mês: incidentes abertos no último mês do período (linha da S8, `abertos` é o campo da S8 para os incidentes abertos no mês);
 * - MTTR: restauração da S1 por prioridade, nunca agregado (Q-F = a);
 * - reincidência: S8 com a cobertura "n de N".
 * Lê só o que o staging com a lista fechada já tem (nenhum campo de pessoa) e não importa nada do outro sistema (fronteira BM x AC).
 */
export interface CapacidadeAC {
  incidentesDoMes: { mes: string; emAndamento: boolean; n: number } | null
  mttr: {
    base: ResultadoS1['base']
    criterios: ResultadoS1['criterios']
    janelaPercentis: ResultadoS1['janelaPercentis']
    prioridades: {
      prioridade: ResultadoS1['prioridades'][number]['prioridade']
      restauracao: ResultadoS1['prioridades'][number]['restauracao']
    }[]
  }
  reincidencia: Pick<
    ResultadoS8,
    | 'base'
    | 'criterios'
    | 'metaMaxPct'
    | 'campoDisponivel'
    | 'cobertura'
    | 'semResposta'
    | 'total'
    | 'statusMeta'
  >
}

export function calcularCapacidadeAC(
  ctx: ContextoAC,
  f: FiltrosSustentacao,
  ext?: ExtensaoAC,
): CapacidadeAC {
  const s1 = calcularS1(ctx, f)
  const s8 = calcularS8(ctx, f, ext)
  const ultimo = s8.meses[s8.meses.length - 1]
  return {
    incidentesDoMes:
      ultimo === undefined
        ? null
        : { mes: ultimo.mes, emAndamento: ultimo.emAndamento, n: ultimo.abertos },
    mttr: {
      base: s1.base,
      criterios: s1.criterios,
      janelaPercentis: s1.janelaPercentis,
      prioridades: s1.prioridades.map((p) => ({
        prioridade: p.prioridade,
        restauracao: p.restauracao,
      })),
    },
    reincidencia: {
      base: s8.base,
      criterios: s8.criterios,
      metaMaxPct: s8.metaMaxPct,
      campoDisponivel: s8.campoDisponivel,
      cobertura: s8.cobertura,
      semResposta: s8.semResposta,
      total: s8.total,
      statusMeta: s8.statusMeta,
    },
  }
}
