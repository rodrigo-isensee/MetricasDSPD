// K-954: dado de teste do `metaMensal` que o servidor manda. Chama a regra pública (metaMensalDe, do pacote
// de métricas) em vez de copiá-la; só adapta o dado mínimo dos testes ao formato da linha por tipo.
import { metaMensalDe } from '@metricas-dspd/metricas/businessmap'

type MesTipo = { mes: string; emAndamento: boolean; entrada: number; saida: number }
export type TipoComMeses = { tipo: string; meses: MesTipo[] }

export function metaMensalDoDado(porTipo: TipoComMeses[]) {
  return metaMensalDe(porTipo as unknown as Parameters<typeof metaMensalDe>[0])
}
