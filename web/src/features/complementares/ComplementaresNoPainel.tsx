import { cartoesDoPainel, type PainelComCartoes } from '@metricas-dspd/contratos'
import type { ComponentProps } from 'react'
import { SecaoPainel } from '@/features/preferencias'

type PropsSecao = ComponentProps<typeof SecaoPainel>
interface Props {
  painel: PainelComCartoes
  registro: NonNullable<PropsSecao['registro']>
  filtros: NonNullable<PropsSecao['filtros']>
}

/**
 * Bloco "no painel" das complementares (F7a do 122, P4 = 4a): as complementares que o lugar efetivo pôs no painel
 * aparecem aqui, montadas pelo registro e consultando na carga. Sem nenhuma no painel (o padrão do catálogo), não
 * desenha nada.
 */
export function ComplementaresNoPainel({ painel, registro, filtros }: Props) {
  const ids = cartoesDoPainel(painel)
    .filter((c) => c.grupo === 'complementar')
    .map((c) => c.id)
  return (
    <SecaoPainel
      cartoes={ids}
      id="complementares-no-painel"
      titulo="Métricas extras no painel"
      painel={painel}
      registro={registro}
      filtros={filtros}
    />
  )
}
