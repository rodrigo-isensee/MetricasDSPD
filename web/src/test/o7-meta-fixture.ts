// K-954: dado de teste do `metaMensal` que o servidor manda. Chama a regra pública (metaMensalDe, do pacote
// de métricas) em vez de copiá-la; só completa o dado mínimo dos testes até o formato da linha por tipo.
import type { ResultadoO7 } from '@metricas-dspd/contratos'
import { metaMensalDe } from '@metricas-dspd/metricas/businessmap'

type MesTipo = { mes: string; emAndamento: boolean; entrada: number; saida: number }
export type TipoComMeses = { tipo: string; meses: MesTipo[] }

type LinhaTipo = ResultadoO7['porTipo'][number]

// Os campos que a regra não lê ficam neutros; a regra só usa tipo, mes, emAndamento, entrada e saida.
function completar({ tipo, meses }: TipoComMeses): LinhaTipo {
  const entrou = meses.reduce((s, m) => s + m.entrada, 0)
  const saiu = meses.reduce((s, m) => s + m.saida, 0)
  let acumulado = 0
  return {
    tipo,
    entrou,
    saiu,
    saldoPeriodo: entrou - saiu,
    saldoAcumulado: entrou - saiu,
    situacao: 'estavel',
    entradaAcimaDaSaidaNoTrimestre: false,
    meses: meses.map((m) => {
      acumulado += m.entrada - m.saida
      return { ...m, saldoAcumulado: acumulado }
    }),
  }
}

export function metaMensalDoDado(porTipo: TipoComMeses[]) {
  return metaMensalDe(porTipo.map(completar))
}
