import ApontamentoPage, { handle as handleDaAba } from '@/features/apontamento/ApontamentoPage'
import { useEquipesDoFluxo } from './useEquipesDoFluxo'

/**
 * Ponte da rota do Apontamento: entrega à aba a lista de equipes do fluxo, para a aba não tocar a fonte de métricas (060, 110 E8 A1).
 */
export const handle = handleDaAba

export default function ApontamentoRota() {
  return <ApontamentoPage equipesDoFluxo={useEquipesDoFluxo()} />
}
