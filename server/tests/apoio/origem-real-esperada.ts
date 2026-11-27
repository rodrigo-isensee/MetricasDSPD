import type { MetricaId } from '@metricas-dspd/contratos';

/**
 * Lista esperada, escrita à mão, das métricas com origem real (mapa METRICAS_ORIGEM_REAL do contrato). É o único lugar dos testes do server
 * que a repete (K-461): cada lote que muda o mapa edita só aqui. Não derivar do contrato nem de origemDaMetrica, senão o teste compara o código com ele mesmo.
 * O27 entrou no pedido 113 (E18.45): lê o campo Causa Raiz dos bugs do BusinessMap.
 */
export const ORIGEM_REAL_ESPERADA: readonly MetricaId[] = [
  'O1', 'O2', 'O3', 'O4', 'O6', 'O7', 'O9', 'O10', 'O11', 'O13', 'EI_FL1',
  'BLOQUEADOS', 'O5', 'O19',
  'O8', 'O12', 'O14', 'O15', 'O16', 'O17', 'O18', 'O20', 'O21', 'O22', 'O24', 'O25', 'O27', 'PV1',
  'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'EI_SUST',
  'T1', 'T10', 'T2', 'T3', 'T4', 'T6', 'T8', 'T9', 'T11', 'T12', 'T15', 'T7',
  'EI_FL2', 'E5', 'E1', 'E4', 'E6', 'E9', 'EI_FL3',
  'TENDENCIA_FLUXO', 'TENDENCIA_SUST', 'VISAO_GERAL',
] as MetricaId[];

export const ORIGEM_REAL_ESPERADA_SET: ReadonlySet<MetricaId> = new Set(ORIGEM_REAL_ESPERADA);
