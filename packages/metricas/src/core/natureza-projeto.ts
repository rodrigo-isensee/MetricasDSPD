import type { FatiaT3, NaturezaProjeto } from '@metricas-dspd/contratos'

/**
 * Pedido 110 (L5, Q-9 do dono, 2026-11-20): a natureza do projeto no E4 vem das fatias do T3 das entregas filhas. Correção em produção e Saúde
 * técnica e de processo = Manter; Produto e Habilitador = Evoluir. Constante única: nenhuma métrica refaz este mapeamento.
 */
export const NATUREZA_DA_FATIA_T3: Readonly<Record<FatiaT3, NaturezaProjeto>> = {
  'Correção em produção': 'Manter',
  'Saúde técnica e de processo': 'Manter',
  Produto: 'Evoluir',
  Habilitador: 'Evoluir',
}
