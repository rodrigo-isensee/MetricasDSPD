import {
  CATEGORIA_CAPACIDADE,
  CATEGORIA_SUSTENTACAO,
  type CategoriaCapacidade,
  type IndicadorPlacarAcelerato,
} from '@metricas-dspd/contratos'
import { amostraPequena } from '../core/estatistica'
import type { CapacidadeAC } from './capacidade-ac'

/**
 * Indicadores do Acelerato do Placar da aba Capacidade (pedido 119, L7b, O6). Sem cálculo próprio: só reformata o que
 * `calcularCapacidadeAC` já devolve (a S1 e a S8 do mesmo filtro) na forma do indicador do Placar.
 * - `incidentes-mes`: incidentes abertos no mês, na linha Saúde tecnológica (lida com as horas do BusinessMap na L9b);
 * - `incidentes-contexto`: o mesmo número na linha Sustentação, só como contexto (nunca melhor nem pior);
 * - `mttr-<prioridade>`: mediana da restauração, em horas, um indicador por prioridade, nunca agregado (Q-F = a);
 * - `reincidencia`: percentual da S8, só quando o campo existe na fonte.
 * Sem mês anterior no insumo não há linha de base: `base` é nulo e a situação é `sem-base` (`contexto` no de contexto).
 * De 1 a 19 chamados o valor sai com o aviso e a quantidade (ADR 0039); sem chamado ou sem estatística, sai `semDado`.
 * Nenhum dado de pessoa e nenhum import do BusinessMap (fronteira BM x AC).
 */
const LINHA_SAUDE_TECNOLOGICA = CATEGORIA_CAPACIDADE.saudeTecnologica

type Situacao = 'sem-base' | 'contexto'

interface Medida {
  id: string
  rotulo: string
  unidade: IndicadorPlacarAcelerato['unidade']
  linhaPlacar: CategoriaCapacidade
  situacao: Situacao
}

/** Valor e quantidade de itens que sustentam o indicador; `null` quando não há o que publicar. */
interface Valor {
  atual: number
  n: number
  /** Contagem com fonte: 0 é um número publicável (P10: `semDado` é só de indicador sem fonte; o piso da ADR 0039 é de estatística). */
  contagem?: boolean
}

function indicador(m: Medida, v: Valor | null): IndicadorPlacarAcelerato {
  const { id, rotulo, unidade, linhaPlacar } = m
  if (v === null || (v.n < 1 && v.contagem !== true))
    return {
      id,
      rotulo,
      unidade,
      linhaPlacar,
      origem: 'acelerato',
      semDado: true,
      atual: null,
      base: null,
      situacao: null,
      amostraPequena: false,
      aviso: null,
    }
  const pequena = v.n >= 1 && amostraPequena(v.n)
  return {
    id,
    rotulo,
    unidade,
    linhaPlacar,
    origem: 'acelerato',
    semDado: false,
    atual: v.atual,
    base: null,
    situacao: m.situacao,
    amostraPequena: pequena,
    aviso: pequena ? `Amostra pequena: ${v.n} chamados (menos de 20)` : null,
  }
}

export function indicadoresPlacarAC(cap: CapacidadeAC): IndicadorPlacarAcelerato[] {
  const incidentes: Valor | null =
    cap.incidentesDoMes === null
      ? null
      : { atual: cap.incidentesDoMes.n, n: cap.incidentesDoMes.n, contagem: true }

  const mttr = cap.mttr.prioridades.map((p) => {
    const e = p.restauracao.estatistica
    const valor = e.valor
    const relogio = p.restauracao.unidade === 'util' ? 'horas úteis' : 'horas corridas'
    return indicador(
      {
        id: `mttr-${p.prioridade.toLowerCase()}`,
        rotulo: `MTTR ${p.prioridade} (${relogio})`,
        unidade: 'horas',
        linhaPlacar: CATEGORIA_SUSTENTACAO,
        situacao: 'sem-base',
      },
      valor === undefined ? null : { atual: valor.p50, n: e.n },
    )
  })

  const r = cap.reincidencia
  const taxa = r.total
  const pct = taxa.pct
  const reincidencia: Valor | null =
    !r.campoDisponivel || pct === undefined ? null : { atual: pct, n: taxa.n }

  return [
    indicador(
      {
        id: 'incidentes-mes',
        rotulo: 'Incidentes do mês',
        unidade: 'numero',
        linhaPlacar: LINHA_SAUDE_TECNOLOGICA,
        situacao: 'sem-base',
      },
      incidentes,
    ),
    indicador(
      {
        id: 'incidentes-contexto',
        rotulo: 'Incidentes do mês (contexto)',
        unidade: 'numero',
        linhaPlacar: CATEGORIA_SUSTENTACAO,
        situacao: 'contexto',
      },
      incidentes,
    ),
    ...mttr,
    indicador(
      {
        id: 'reincidencia',
        rotulo: 'Reincidência',
        unidade: 'pct',
        linhaPlacar: CATEGORIA_SUSTENTACAO,
        situacao: 'sem-base',
      },
      reincidencia,
    ),
  ]
}
