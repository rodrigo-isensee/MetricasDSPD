// K-872 L2: dado de teste do `metaMensal` que o servidor manda (a biblioteca não exporta a função, só o calcularO7).
// Só monta o dado de entrada dos testes a partir dos meses de cada tipo; o cartão não calcula a regra.
type MesTipo = { mes: string; emAndamento: boolean; entrada: number; saida: number }
export type TipoComMeses = { tipo: string; meses: MesTipo[] }

export function metaMensalDoDado(porTipo: TipoComMeses[]) {
  const nomes = [...new Set(porTipo.flatMap((t) => t.meses.map((m) => m.mes)))].sort()
  const meses = nomes.map((mes) => {
    const doMes = porTipo.map((t) => ({ tipo: t.tipo, m: t.meses.find((x) => x.mes === mes) }))
    const emAndamento = doMes.some((x) => x.m?.emAndamento)
    const tiposEmFalta = doMes.filter((x) => x.m && x.m.entrada > x.m.saida).map((x) => x.tipo)
    return {
      mes,
      emAndamento,
      cumprida: emAndamento ? null : tiposEmFalta.length === 0,
      tiposEmFalta: emAndamento ? [] : tiposEmFalta,
    }
  })
  const fechados = meses.filter((m) => !m.emAndamento)
  return {
    mesesFechados: fechados.length,
    mesesCumpridos: fechados.filter((m) => m.cumprida).length,
    tiposEmFaltaNosFechados: [...new Set(fechados.flatMap((m) => m.tiposEmFalta))],
    meses,
  }
}
