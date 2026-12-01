import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'
import { rotulosDeProjetos } from './rotuloProjeto'

/**
 * Rótulo de projeto do T7 e do T9 (o mesmo nas duas tabelas): a repetição de título é calculada sobre os projetos
 * dos dois cartões juntos. Lê os mesmos resultados do cache (mesma chave); cartão desligado nas Preferências não
 * pede dados e não entra na conta. O front só lê `setores`, não deduz.
 */
export function useRotuloProjeto(filtros: FiltrosFluxo) {
  const t7 = useMetricaDoCartao('T7', filtros).dados
  const t9 = useMetricaDoCartao('T9', filtros).dados
  return rotulosDeProjetos([...(t7?.porProjeto ?? []), ...(t9?.projetos ?? [])])
}
