import type { z } from 'zod'
import type { FonteMetrica, MetricaId } from './comum'
import type { FiltrosFluxo, FiltrosSustentacao } from './filtros'
import type * as s from './schemas'
import type {
  ResultadoO19,
  ResultadoT10,
  ResultadoT11,
  ResultadoT12,
  ResultadoE7,
  ResultadoE9,
  ResultadoO25,
  ResultadoO20,
  ResultadoO21,
  ResultadoO24,
  ResultadoO22,
  ResultadoO26,
  ResultadoT13,
  ResultadoT14,
  ResultadoE6,
  ResultadoE8,
} from './tambem'

export type ResultadoO1 = z.infer<typeof s.resultadoO1>
export type ResultadoBloqueados = z.infer<typeof s.resultadoBloqueados>
export type ResultadoO2 = z.infer<typeof s.resultadoO2>
export type ResultadoO3 = z.infer<typeof s.resultadoO3>
export type FaixaDias = z.infer<typeof s.faixaDiasSchema>
export type ResultadoO4 = z.infer<typeof s.resultadoO4>
export type ResultadoO7 = z.infer<typeof s.resultadoO7>
export type ResultadoO9 = z.infer<typeof s.resultadoO9>
export type ResultadoO10 = z.infer<typeof s.resultadoO10>
export type ResultadoO12 = z.infer<typeof s.resultadoO12>
export type ResultadoO15 = z.infer<typeof s.resultadoO15>
export type ResultadoO18 = z.infer<typeof s.resultadoO18>
export type ResultadoT1 = z.infer<typeof s.resultadoT1>
export type ResultadoT2 = z.infer<typeof s.resultadoT2>
export type ResultadoT3 = z.infer<typeof s.resultadoT3>
export type ResultadoT4 = z.infer<typeof s.resultadoT4>
export type ResultadoT5 = z.infer<typeof s.resultadoT5>
export type ResultadoT7 = z.infer<typeof s.resultadoT7>
export type ResultadoT9 = z.infer<typeof s.resultadoT9>
export type ResultadoE1 = z.infer<typeof s.resultadoE1>
export type ResultadoE2 = z.infer<typeof s.resultadoE2>
export type ResultadoE3 = z.infer<typeof s.resultadoE3>
export type ResultadoS1 = z.infer<typeof s.resultadoS1>
export type ResultadoS2 = z.infer<typeof s.resultadoS2>
export type ResultadoS3 = z.infer<typeof s.resultadoS3>
export type ResultadoS4 = z.infer<typeof s.resultadoS4>
export type ResultadoS5 = z.infer<typeof s.resultadoS5>
export type ResultadoS6 = z.infer<typeof s.resultadoS6>
export type ResultadoS7 = z.infer<typeof s.resultadoS7>
export type ResultadoO5 = z.infer<typeof s.resultadoO5>
export type ResultadoO6 = z.infer<typeof s.resultadoO6>
export type ResultadoO8 = z.infer<typeof s.resultadoO8>
export type ResultadoO11 = z.infer<typeof s.resultadoO11>
export type ResultadoO13 = z.infer<typeof s.resultadoO13>
export type ResultadoO14 = z.infer<typeof s.resultadoO14>
export type ResultadoO16 = z.infer<typeof s.resultadoO16>
export type ResultadoO27 = z.infer<typeof s.resultadoO27>
export type ResultadoO17 = z.infer<typeof s.resultadoO17>
export type ResultadoT6 = z.infer<typeof s.resultadoT6>
export type ResultadoT8 = z.infer<typeof s.resultadoT8>
export type ResultadoT15 = z.infer<typeof s.resultadoT15>
export type ResultadoE4 = z.infer<typeof s.resultadoE4>
export type ResultadoE5 = z.infer<typeof s.resultadoE5>
export type ResultadoS8 = z.infer<typeof s.resultadoS8>
export type ResultadoS9 = z.infer<typeof s.resultadoS9>
export type ResultadoS10 = z.infer<typeof s.resultadoS10>
export type ResultadoS11 = z.infer<typeof s.resultadoS11>
export type ResultadoS12 = z.infer<typeof s.resultadoS12>
export type ResultadoPV1 = z.infer<typeof s.resultadoPV1>
export type BlocoPesquisaConsolidado = z.infer<typeof s.blocoPesquisaConsolidado>
export type ResultadoEI = z.infer<typeof s.resultadoEI>
export type ResultadoVisaoGeral = z.infer<typeof s.resultadoVisaoGeral>
export type ResultadoTendenciaFluxo = z.infer<typeof s.resultadoTendenciaFluxo>
export type ResultadoTendenciaSust = z.infer<typeof s.resultadoTendenciaSust>
export type AlertaCodigo = z.infer<typeof s.alertaCodigo>

interface Par<F, R> {
  filtros: F
  resultado: R
}
/**
 * Filtros das tendências: a data de referência e a `equipe` (ids/slugs da fonte da métrica), ambas opcionais (ADR 0019, pedido 097). Sem `equipe` = todas.
 * `setor` (slugs, L10b) só vale na TENDENCIA_FLUXO; a TENDENCIA_SUST (Acelerato) o ignora e a rota a recusa.
 */
export type FiltrosTendencia = { dataReferencia?: string; equipe?: string[]; setor?: string[] }
type Fluxo<R> = Par<FiltrosFluxo, R>
type Sust<R> = Par<FiltrosSustentacao, R>

/** Mapa MetricaId -> { filtros, resultado }. O TypeScript impede pedir S* com filtros de fluxo. */
export interface ContratoMetricas {
  O1: Fluxo<ResultadoO1>
  O2: Fluxo<ResultadoO2>
  BLOQUEADOS: Fluxo<ResultadoBloqueados>
  O3: Fluxo<ResultadoO3>
  O4: Fluxo<ResultadoO4>
  O7: Fluxo<ResultadoO7>
  O9: Fluxo<ResultadoO9>
  O10: Fluxo<ResultadoO10>
  O12: Fluxo<ResultadoO12>
  O15: Fluxo<ResultadoO15>
  O18: Fluxo<ResultadoO18>
  O5: Fluxo<ResultadoO5>
  O6: Fluxo<ResultadoO6>
  O8: Fluxo<ResultadoO8>
  O11: Fluxo<ResultadoO11>
  O13: Fluxo<ResultadoO13>
  O14: Fluxo<ResultadoO14>
  O16: Fluxo<ResultadoO16>
  O17: Sust<ResultadoO17>
  O19: Fluxo<ResultadoO19>
  O20: Fluxo<ResultadoO20>
  O21: Fluxo<ResultadoO21>
  O24: Fluxo<ResultadoO24>
  O22: Fluxo<ResultadoO22>
  O25: Fluxo<ResultadoO25>
  O26: Fluxo<ResultadoO26>
  O27: Fluxo<ResultadoO27>
  T1: Fluxo<ResultadoT1>
  T2: Fluxo<ResultadoT2>
  T3: Fluxo<ResultadoT3>
  T4: Fluxo<ResultadoT4>
  T5: Fluxo<ResultadoT5>
  T7: Fluxo<ResultadoT7>
  T9: Fluxo<ResultadoT9>
  T6: Fluxo<ResultadoT6>
  T8: Fluxo<ResultadoT8>
  T15: Fluxo<ResultadoT15>
  T10: Fluxo<ResultadoT10>
  T11: Fluxo<ResultadoT11>
  T12: Fluxo<ResultadoT12>
  T13: Fluxo<ResultadoT13>
  T14: Fluxo<ResultadoT14>
  E1: Fluxo<ResultadoE1>
  E2: Fluxo<ResultadoE2>
  E3: Fluxo<ResultadoE3>
  E4: Fluxo<ResultadoE4>
  E5: Fluxo<ResultadoE5>
  E6: Fluxo<ResultadoE6>
  E7: Fluxo<ResultadoE7>
  E8: Fluxo<ResultadoE8>
  E9: Fluxo<ResultadoE9>
  S1: Sust<ResultadoS1>
  S2: Sust<ResultadoS2>
  S3: Sust<ResultadoS3>
  S4: Sust<ResultadoS4>
  S5: Sust<ResultadoS5>
  S6: Sust<ResultadoS6>
  S7: Sust<ResultadoS7>
  S8: Sust<ResultadoS8>
  S9: Sust<ResultadoS9>
  S10: Sust<ResultadoS10>
  S11: Sust<ResultadoS11>
  S12: Sust<ResultadoS12>
  /** Pesquisa de percepção: só aceita `dataReferencia`; equipe, prioridade e período não se aplicam. */
  PV1: Par<Record<string, never>, ResultadoPV1>
  EI_FL1: Fluxo<ResultadoEI>
  EI_FL2: Fluxo<ResultadoEI>
  EI_FL3: Fluxo<ResultadoEI>
  EI_SUST: Sust<ResultadoEI>
  /** Sem filtros: sempre os padrões de cada painel (spec 3.1). */
  VISAO_GERAL: Par<Record<string, never>, ResultadoVisaoGeral>
  /** BusinessMap: janela fixa de 12 semanas; só `dataReferencia` e `equipe` (equipes do BusinessMap). */
  TENDENCIA_FLUXO: Par<FiltrosTendencia, ResultadoTendenciaFluxo>
  /** Acelerato: janela fixa de 12 semanas, todas as prioridades; só `dataReferencia` e `equipe` (equipes do Acelerato). */
  TENDENCIA_SUST: Par<FiltrosTendencia, ResultadoTendenciaSust>
}

export type FiltrosDe<K extends MetricaId> = ContratoMetricas[K]['filtros']
export type ResultadoDe<K extends MetricaId> = ContratoMetricas[K]['resultado']

/** Métricas de sustentação (Acelerato) usam FiltrosSustentacao. */
export const METRICAS_SUSTENTACAO: readonly MetricaId[] = [
  'S1',
  'S2',
  'S3',
  'S4',
  'S5',
  'S6',
  'S7',
  'S8',
  'S9',
  'S10',
  'S11',
  'S12',
  'O17',
  'EI_SUST',
  'TENDENCIA_SUST',
]

/** Métricas de tendência mensal: uma fonte cada, sem período nem tipo/prioridade (só `dataReferencia` e `equipe` opcional). Um id novo sem filtro entra aqui. */
export const METRICAS_TENDENCIA: readonly MetricaId[] = ['TENDENCIA_FLUXO', 'TENDENCIA_SUST']

/** Métricas cuja fonte é a pesquisa de percepção (nem BusinessMap, nem Acelerato). Não entram em `METRICAS_SUSTENTACAO`. */
export const METRICAS_PESQUISA: readonly MetricaId[] = ['PV1']

/**
 * Fonte de dados de uma métrica: ponto único que substitui o teste binário "é sustentação? senão é fluxo".
 * A Visão geral lê as duas fontes de fluxo/sustentação (`ambos`); a pesquisa nunca entra nessa composição.
 */
export function fonteDaMetrica(id: MetricaId): FonteMetrica | 'ambos' {
  if (id === 'VISAO_GERAL') return 'ambos'
  if (METRICAS_PESQUISA.includes(id)) return 'pesquisa'
  return METRICAS_SUSTENTACAO.includes(id) ? 'acelerato' : 'businessmap'
}

/**
 * Quais filtros do fluxo atuam em cada métrica (tabela 2.2 da spec de UX).
 * Usado pelo rodapé do cartão: "Filtros aplicados" / "Não afetado por".
 */
export type FiltroFluxoChave = 'equipe' | 'tipo' | 'sistema' | 'periodo'
export const APLICABILIDADE_FLUXO: Partial<Record<MetricaId, readonly FiltroFluxoChave[]>> = {
  O1: ['equipe', 'tipo', 'sistema', 'periodo'],
  O2: ['equipe', 'tipo', 'sistema', 'periodo'],
  BLOQUEADOS: ['equipe', 'tipo', 'sistema', 'periodo'],
  O3: ['equipe', 'tipo', 'sistema', 'periodo'],
  O4: ['equipe', 'tipo', 'sistema', 'periodo'],
  O7: ['equipe', 'tipo', 'sistema', 'periodo'],
  O9: ['equipe', 'tipo', 'sistema', 'periodo'],
  O10: ['equipe', 'tipo', 'sistema', 'periodo'],
  O12: ['equipe', 'sistema', 'periodo'],
  O15: ['equipe', 'sistema', 'periodo'],
  O18: ['equipe', 'sistema', 'periodo'],
  T1: ['equipe', 'tipo', 'sistema', 'periodo'],
  T2: ['equipe', 'tipo', 'sistema', 'periodo'],
  T3: ['equipe', 'sistema', 'periodo'],
  T4: ['equipe', 'tipo', 'sistema', 'periodo'],
  T5: ['equipe', 'tipo', 'periodo'],
  // T7 e T9 (frente e projeto não têm time nem sistema mapeado; K-671, decisões do dono P-K671-1 = 1a e de 2026-11-28): equipe, setor e sistema não atuam, e o cartão avisa "Não afetado por".
  T7: ['periodo'],
  T9: ['periodo'],
  E1: ['sistema', 'periodo'],
  E2: ['sistema', 'periodo'],
  E3: ['sistema', 'periodo'],
  O5: ['equipe', 'tipo', 'sistema', 'periodo'],
  O6: ['equipe', 'tipo', 'sistema', 'periodo'],
  O8: ['equipe', 'tipo', 'sistema', 'periodo'],
  O11: ['equipe', 'tipo', 'sistema', 'periodo'],
  O13: ['equipe', 'sistema', 'periodo'],
  O14: ['equipe', 'sistema', 'periodo'],
  O16: ['equipe', 'sistema', 'periodo'],
  O19: ['equipe', 'tipo', 'sistema', 'periodo'],
  O20: ['equipe', 'tipo', 'sistema', 'periodo'],
  O21: ['equipe', 'tipo', 'sistema', 'periodo'],
  O24: ['equipe', 'tipo', 'sistema', 'periodo'],
  O22: ['equipe', 'tipo', 'sistema', 'periodo'],
  O25: ['equipe', 'tipo', 'sistema', 'periodo'],
  O26: ['equipe', 'tipo', 'sistema', 'periodo'],
  // O27: bugs do BusinessMap; o tipo é a coluna do cartão (Bug interno | Defeito em produção), então o filtro de tipo não atua (como no O15).
  O27: ['equipe', 'sistema', 'periodo'],
  T6: ['equipe', 'sistema', 'periodo'],
  T8: ['equipe', 'sistema', 'periodo'],
  // T15 (E7.504): o recorte é o filtro de equipe (mais de um time ou nenhum: as sprints se somam); a mesma janela do T8.
  T15: ['equipe', 'sistema', 'periodo'],
  T10: ['equipe', 'tipo', 'sistema', 'periodo'],
  // T11: janela fixa de 24 meses mais o corrente; o período é aceito e ignorado (CA-12, "Não afetado por: Período"), como no E9.
  T11: ['equipe', 'tipo', 'sistema', 'periodo'],
  T12: ['equipe', 'tipo', 'sistema', 'periodo'],
  T13: ['equipe', 'tipo', 'sistema', 'periodo'],
  // T14: a equipe só diz qual é "meu time" e não recorta a população (recortar apagaria os outros times); tipo não se aplica.
  T14: ['equipe', 'sistema', 'periodo'],
  E4: ['sistema', 'periodo'],
  E5: ['sistema', 'periodo'],
  E6: ['sistema', 'periodo'],
  E7: ['sistema', 'periodo'],
  // E8: janela fixa de 12 meses até a data de corte sobre o agregado por sistema (D-3); nenhum filtro atua (filtrar por sistema apontaria a pessoa). O período é aceito e ignorado.
  E8: [],
  // E9 é retrato do dia: só o sistema atua; o período é aceito e ignorado ("Não afetado por: Período").
  E9: ['sistema'],
  // EI-FL1: o tipo é a dimensão (abas, um por vez), não filtro. EI-FL2 não usa tipo (tipos são de story). EI-FL3 é de segmento único (todos os projetos juntos, decisão do dono Q-5), sem abas por tipo.
  EI_FL1: ['equipe', 'sistema', 'periodo'],
  // EI-FL2 (frentes): sistema não atua, como no T7 (K-671, decisão do dono de 2026-11-28); o aviso fica pronto para quando o sistema for mapeado.
  EI_FL2: ['periodo'],
  EI_FL3: ['sistema', 'periodo'],
}
