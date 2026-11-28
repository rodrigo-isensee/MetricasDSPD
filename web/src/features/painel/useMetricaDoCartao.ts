import { CATALOGO_CARTOES, type FiltrosDe, type MetricaId } from '@metricas-dspd/contratos'
import { useCartaoVisivel } from '@/components/ui/PreferenciasPainel'
import { useMetrica } from '@/data'

/**
 * `useMetrica` do cartão do painel: métrica desabilitada nas Preferências (oculta, com marcador ou sem) não pede dados
 * ao servidor para o seu cartão (B-122-1). A faixa "Pede atenção", o Resumo e a exportação têm as próprias consultas e
 * seguem como estão (decisão P2 do dono). Fora de um painel com preferências o cartão é sempre visível.
 */
/** Id do cartão que exibe a métrica: o do catálogo de cartões, não o código da métrica (EI_FL1 é o cartão ei-fl1). */
export function cartaoDaMetrica(id: MetricaId): string {
  const cartao = CATALOGO_CARTOES.find((c) => c.metricas.includes(id))
  if (!cartao) throw new Error(`Catálogo inconsistente: a métrica ${id} não tem cartão`)
  return cartao.id
}

export function useMetricaDoCartao<K extends MetricaId>(id: K, filtros: FiltrosDe<K>) {
  const visivel = useCartaoVisivel(cartaoDaMetrica(id))
  return useMetrica(id, filtros, { habilitada: visivel })
}
