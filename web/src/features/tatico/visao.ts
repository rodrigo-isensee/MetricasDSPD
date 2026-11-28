/**
 * Visões do Tático (119, F1). O Painel é o padrão e abre em `/tatico`, sem parâmetro novo. A Capacidade tem rota
 * própria e fica fora de `cadencia`, do hash e da exportação do painel, como a aba Apontamento do Operacional.
 */
export const VISOES_TATICO = ['painel', 'capacidade'] as const
export type VisaoTatico = (typeof VISOES_TATICO)[number]

export const ROTULO_VISAO_TATICO: Record<VisaoTatico, string> = {
  painel: 'Painel',
  capacidade: 'Capacidade',
}

export const ROTA_DA_VISAO_TATICO: Record<VisaoTatico, string> = {
  painel: '/tatico',
  capacidade: '/tatico/capacidade',
}
