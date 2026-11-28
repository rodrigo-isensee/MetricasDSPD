import { AVISO_ORDEM_PESSOA } from '../../../components/ui/TabelaDados'
import { useDadosAba } from '../dados'

/** K-856 (P-121-UX1 = a): o filtro "Ordem: por total" reordena as pessoas; enquanto ligado, o mesmo aviso da coluna ordenada. */
export const AVISO_ORDEM_ESCOLHIDA = AVISO_ORDEM_PESSOA

export function AvisoOrdemEscolhida() {
  const { ordem } = useDadosAba()
  if (ordem !== 'total') return null
  return (
    <p className="text-xs text-texto-2" data-testid="aviso-ordem-escolhida">
      {AVISO_ORDEM_ESCOLHIDA}
    </p>
  )
}
