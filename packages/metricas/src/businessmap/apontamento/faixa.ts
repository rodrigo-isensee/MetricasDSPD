/**
 * Pedido 119, K916-L1 (E1.176): faixa de tamanho pelo Esforço (campo 45, em horas; P-K916-1 = 1a), pela biblioteca T2.5. Só story, só BusinessMap,
 * janela móvel de 12 semanas, nada de pessoa (a entrada não tem pessoa). O Esforço que vale é o do dia da entrega (P-K916-2 = 1a); quem chama o resolve.
 * Faixa com menos de 20 itens não publica número. Critério: `VERSAO_CRITERIO_CAPACIDADE_FAIXA`.
 * K916-L1b (E1.246): custo médio por faixa = horas até a entrega x valor médio da hora, pela `calcularCusto`; mesmo mínimo de 20 itens;
 * critério `VERSAO_CRITERIO_CAPACIDADE_FAIXA_CUSTO`. Nunca por pessoa nem como meta.
 */
import type { Intervalo } from '@metricas-dspd/contratos'
import { amostraBM } from '../amostra'
import { diaDeIso } from '../../core/calendario'
import { MINIMO_AMOSTRA, percentis } from '../../core/estatistica'
import { calcularCusto, type EntregaComHoras } from './custo'

export const FAIXAS = ['PP', 'P', 'M', 'G', 'GG', 'XG'] as const
export type Faixa = (typeof FAIXAS)[number]
export type EscalaEsforco = readonly { faixa: Faixa; ateHoras: number }[]

/** Escala versionada (limite superior de cada faixa, em horas); trocar vira versão nova do critério. */
export const ESCALA_PADRAO_ESFORCO: EscalaEsforco = [
  { faixa: 'PP', ateHoras: 2.2 },
  { faixa: 'P', ateHoras: 4.4 },
  { faixa: 'M', ateHoras: 8.8 },
  { faixa: 'G', ateHoras: 17.6 },
  { faixa: 'GG', ateHoras: 35.2 },
  { faixa: 'XG', ateHoras: 70.4 },
]

export type ResultadoFaixa = Faixa | 'acima-de-xg' | 'sem-esforco'

/** A menor faixa que comporta o valor; vazio, 0, negativo ou inválido = sem esforço; acima do teto de XG = quebrar. */
export function faixaDoEsforco(
  valor: number | null | undefined,
  escala: EscalaEsforco = ESCALA_PADRAO_ESFORCO,
): ResultadoFaixa {
  if (valor === null || valor === undefined || !Number.isFinite(valor) || valor <= 0)
    return 'sem-esforco'
  return escala.find((f) => valor <= f.ateHoras)?.faixa ?? 'acima-de-xg'
}

/** Story entregue; `esforco` é o vigente no dia da entrega (ou o primeiro lido, em card antigo). */
export interface EntregaParaFaixa {
  cardId: number
  tipo: 'story' | 'frente' | 'projeto'
  /** Dia civil da entrega, AAAA-MM-DD. */
  entregueEm: string
  esforco: number | null
  cicloDiasUteis: number
  /** Horas apontadas (em segundos) no card e nas subtarefas até o dia da entrega. */
  segundos: number
}

export interface ResultadoDaFaixa {
  faixa: Faixa
  n: number
  semDado: boolean
  motivo: 'amostra-insuficiente' | null
  /** Só a mediana (G6), pela função T2.5; ausente com menos de 20 itens. */
  cicloMedianaDias: number | null
  /** Custo médio por entrega da faixa, em reais; ausente com menos de 20 itens ou sem valor da hora. */
  custoMedioReais: number | null
  /** Entregas da faixa com as horas, para `calcularCusto`. */
  entregas: EntregaComHoras[]
}

export interface ResultadoPorFaixa {
  janela: Intervalo
  faixas: ResultadoDaFaixa[]
  /** Contados à parte; nunca entram numa faixa. */
  acimaDeXg: number
  semEsforco: number
}

export function calcularPorFaixa(
  entregas: readonly EntregaParaFaixa[],
  janela: Intervalo,
  escala: EscalaEsforco = ESCALA_PADRAO_ESFORCO,
  valorHoraReais: number | null = null,
): ResultadoPorFaixa {
  const ini = diaDeIso(janela.inicio)
  const fim = diaDeIso(janela.fim)
  const dentro = entregas.filter((e) => {
    if (e.tipo !== 'story') return false
    const dia = diaDeIso(e.entregueEm)
    return dia >= ini && dia <= fim
  })
  const por = (f: ResultadoFaixa) => dentro.filter((e) => faixaDoEsforco(e.esforco, escala) === f)
  const faixas = escala.map(({ faixa }): ResultadoDaFaixa => {
    const itens = por(faixa)
    const n = itens.length
    const ciclo =
      n >= MINIMO_AMOSTRA
        ? percentis(
            amostraBM(
              'story',
              itens.map((i) => i.cicloDiasUteis),
              janela,
            ),
          )
        : null
    const ok = ciclo !== null && ciclo.status === 'ok'
    const entregasDaFaixa = itens.map((i) => ({ cardId: i.cardId, segundos: i.segundos }))
    const custo = ok
      ? calcularCusto({ valorHoraReais, entregas: entregasDaFaixa, administrativoSegundos: 0 })
      : null
    return {
      faixa,
      n,
      semDado: !ok,
      motivo: ok ? null : 'amostra-insuficiente',
      cicloMedianaDias: ciclo?.status === 'ok' ? ciclo.valor.p50 : null,
      custoMedioReais: custo?.porEntrega.porEntregaReais ?? null,
      entregas: entregasDaFaixa,
    }
  })
  return {
    janela,
    faixas,
    acimaDeXg: por('acima-de-xg').length,
    semEsforco: por('sem-esforco').length,
  }
}
