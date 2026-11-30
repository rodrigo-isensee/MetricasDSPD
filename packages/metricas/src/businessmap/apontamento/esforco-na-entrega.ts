/**
 * Pedido 119, K916-R1a (E1.330; P-K916-2): o Esforço (campo 45) que vale para uma story entregue, escolhido pela biblioteca T2.5 a partir das versões de `dim_card_versao`
 * (o servidor só lê as linhas, como no prazo do E6). Só BusinessMap, sem pessoa; a faixa sai de `faixaDoEsforco`, não daqui.
 * - T0 (`inicioDaLeitura`): o menor `vigente_de` com Esforço não nulo em toda a base, isto é, a primeira coleta que leu o campo. Base sem Esforço: T0 nulo, tudo `sem-esforco`.
 * - Entregue a partir de T0: a versão vigente no fim do dia da entrega (último `vigente_de` até esse instante). Nulo ou sem versão: `sem-esforco`.
 * - Entregue antes de T0: o valor da primeira versão lida (primeiro `vigente_de` a partir de T0). Nulo nessa leitura: `sem-esforco`; valor posterior não conta.
 */
export interface VersaoDoEsforco {
  /** Instante (ms desde 1970) da coleta que viu a versão. */
  vigenteDe: number
  /** Esforço em horas; nulo = sem Esforço lido. */
  esforco: number | null
}

export type OrigemDoEsforco = 'dia-da-entrega' | 'primeiro-lido' | 'sem-esforco'

export interface EsforcoNaEntrega {
  valor: number | null
  origem: OrigemDoEsforco
}

const SEM_ESFORCO: EsforcoNaEntrega = { valor: null, origem: 'sem-esforco' }

/** O menor `vigente_de` com Esforço não nulo entre as versões de toda a base (T0); nulo se nenhuma tem. */
export function inicioDaLeituraDoEsforco(versoes: readonly VersaoDoEsforco[]): number | null {
  let t0: number | null = null
  for (const v of versoes)
    if (v.esforco !== null && (t0 === null || v.vigenteDe < t0)) t0 = v.vigenteDe
  return t0
}

export function esforcoNaEntrega(
  versoes: readonly VersaoDoEsforco[],
  fimDoDiaDaEntrega: number,
  inicioDaLeitura: number | null,
): EsforcoNaEntrega {
  if (inicioDaLeitura === null) return SEM_ESFORCO
  const depoisDeT0 = fimDoDiaDaEntrega >= inicioDaLeitura
  let escolhida: VersaoDoEsforco | null = null
  for (const v of versoes) {
    if (depoisDeT0) {
      // a última versão até o fim do dia da entrega
      if (
        v.vigenteDe <= fimDoDiaDaEntrega &&
        (escolhida === null || v.vigenteDe > escolhida.vigenteDe)
      )
        escolhida = v
    } else if (
      v.vigenteDe >= inicioDaLeitura &&
      (escolhida === null || v.vigenteDe < escolhida.vigenteDe)
    ) {
      // a primeira leitura do card, a partir de T0
      escolhida = v
    }
  }
  if (escolhida === null || escolhida.esforco === null) return SEM_ESFORCO
  return { valor: escolhida.esforco, origem: depoisDeT0 ? 'dia-da-entrega' : 'primeiro-lido' }
}
