import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'

/**
 * Consulta de `GET /api/v2/tatico/capacidade` (119, F-D1). A rota é estrita: só estas chaves. A tela manda um mês e uma equipe
 * (sem período livre); `equipe` ausente é o total do departamento (G3), e `todas` nunca vai na query.
 */
export interface ConsultaCapacidade {
  /** Mês `AAAA-MM` do Placar e do investimento. */
  mes: string
  /** Dia 1 do mês (`AAAA-MM-DD`). */
  de: string
  /** Último dia do mês, ou o fim do histórico no mês corrente (`AAAA-MM-DD`). */
  ate: string
  /** Slug de uma equipe do fluxo; ausente = Todas. */
  equipe?: string | undefined
}

/** Fonte da aba: a rota real, ou o modo mock com a fixture de `packages/mock`. */
export interface FonteCapacidade {
  buscar: (consulta: ConsultaCapacidade, signal?: AbortSignal) => Promise<RespostaCapacidadeV2>
}
