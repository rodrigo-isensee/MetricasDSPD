import { useNavigate } from 'react-router'
import { SeletorCadencia } from '@/components/ui'
import { ROTA_DA_VISAO_TATICO, ROTULO_VISAO_TATICO, VISOES_TATICO, type VisaoTatico } from './visao'

/** Pré-carga do chunk da aba Capacidade: o seletor a chama na intenção (ponteiro ou foco), antes do clique. */
export const carregarCapacidade = () => import('./capacidade/CapacidadePage')

/**
 * Seletor de visões do Tático, no mesmo padrão do seletor do Operacional (grupo de rádio "Visão"). Cada visão é uma
 * rota: escolher navega, e o shell leva o foco ao título da página nova.
 */
export function SeletorVisaoTatico({ visao }: { visao: VisaoTatico }) {
  const navigate = useNavigate()
  return (
    <div data-testid="seletor-visao-tatico">
      <SeletorCadencia
        rotulo="Visão"
        valor={visao}
        onChange={(v) => void navigate(ROTA_DA_VISAO_TATICO[v])}
        onIntencao={(v) => {
          if (v === 'capacidade') void carregarCapacidade()
        }}
        opcoes={VISOES_TATICO.map((v) => ({ valor: v, rotulo: ROTULO_VISAO_TATICO[v] }))}
      />
    </div>
  )
}
