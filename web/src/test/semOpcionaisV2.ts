import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'

/** Só para teste: tira da resposta v2 os campos opcionais do L8v (o pacote 0.44.0 não traz essa variante para a v2). Muta e devolve o argumento. */
export function semOpcionaisV2(r: RespostaCapacidadeV2): RespostaCapacidadeV2 {
  delete r.cruzamentos
  delete r.businessmap.custo
  delete r.businessmap.investimento.grupos
  delete r.businessmap.investimento.governanca
  for (const p of r.businessmap.investimento.serie) delete p.grupos
  delete r.businessmap.capacidade.base
  delete r.businessmap.capacidade.serie
  return r
}
