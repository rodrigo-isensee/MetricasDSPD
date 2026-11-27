import type { FiltrosFluxo, ResultadoE6 } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal, diasUteisNoIntervalo, isoDeDia } from '../core/calendario'
import { estatistica, percentisDe, taxa } from '../core/estatistica'
import { ordenarNeutro } from '../core/ordenar'
import { amostraBM } from './amostra'
import {
  baseAmostral,
  criterios,
  dentro,
  janelaPercentis,
  periodoDe,
  r2,
  selecionar,
} from './comum'
import type { ExtensaoTambemBM } from './extensao'
import type { ContextoBM } from './indice'

/**
 * E6: datas do portfólio. Projetos concluídos no período e a distância, em dias úteis inteiros (calendário da biblioteca), entre a data comprometida
 * e a conclusão, com sinal: negativo = antes, 0 = na data, positivo = atraso. Tolerância zero: entregue até a data comprometida é "na data" (igual a
 * "vencido" no O12; o dia civil decide, não a contagem de dias úteis).
 *
 * Data comprometida (pedido 110, L6; Q-10 refeita de 2026-11-20 10:22 e Q-16 = A): o momento do compromisso é a primeira entrada do card do projeto na
 * coluna de papel `compromisso` (a coluna Comprometido do quadro do Gerente), uma transição real (`MarcosCard.entradaCompromisso`); a data comprometida é o
 * prazo (`data_acordada`) da versão do card vigente nesse instante (a última com `vigente_desde` até ele), nunca o prazo de hoje. SEM fallback: o
 * `comprometido_em` (que cai na primeira coluna de trabalho) não é usado, e nada é inferido. `replanejamentos` = mudanças do prazo entre o compromisso e
 * a conclusão (versões depois da entrada, até o dia da entrega, cujo prazo difere da última data conhecida; o período sem prazo é ignorado: o prazo que some não conta, o que volta com outra data conta 1 e o que volta com a mesma data não conta; K-758, decisão do dono de 2026-11-27, versão de critério `criterio-2026-11-27-e6-replanejamento-ultima-data-conhecida`, que substitui a Q-18 do pedido 111).
 *
 * Três casos sem data, cada um contado à parte e fora de toda conta: o projeto que nunca passou pela coluna (`semEntradaNoCompromisso`), o sem versão
 * naquele instante (compromisso anterior ao início do versionamento) e o sem prazo na versão vigente (os dois últimos em `semData`). Percentual de "na
 * data" só com 20 ou mais projetos; P50/P85 do deslize só com 20 ou mais na janela móvel de 12 semanas (a mesma do E1 e do E9), e a lista de pontos
 * (censo) sai sempre. Sem a extensão, todo concluído que passou pela coluna cai em `semData`.
 */
export function calcularE6(ctx: ContextoBM, f: FiltrosFluxo, ext?: ExtensaoTambemBM): ResultadoE6 {
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f, 'projeto')
  const datas = ext?.datasProjeto ?? {}
  const concluidos = selecionar(ctx, f, 'projeto', {
    semEquipe: true,
    semSetor: true,
    semTipo: true,
  }).filter((m) => m.entrega !== null && dentro(ctx, m.entrega, periodo))
  let semEntradaNoCompromisso = 0
  const comData = concluidos.flatMap((m) => {
    const entrada = m.entradaCompromisso
    if (entrada === null) {
      semEntradaNoCompromisso += 1
      return []
    }
    const versoes = ordenarNeutro(datas[m.card.card_id]?.versoes ?? [], (v) => [v.vigente_desde])
    const vigente = versoes.filter((v) => v.vigente_desde <= entrada).pop()
    if (vigente === undefined || vigente.data_acordada === null) return []
    const entrega = m.entrega as number
    const comprometida = diaDeIso(vigente.data_acordada)
    const conclusao = diaLocal(entrega, ctx.cal)
    const deslize =
      conclusao > comprometida
        ? diasUteisNoIntervalo(comprometida + 1, conclusao, ctx.cal).length
        : conclusao < comprometida
          ? -diasUteisNoIntervalo(conclusao + 1, comprometida, ctx.cal).length
          : 0
    let anterior: string = vigente.data_acordada
    let replanejamentos = 0
    for (const v of versoes) {
      if (v.vigente_desde <= entrada || v.vigente_desde > entrega) continue
      // K-758 (decisão do dono de 2026-11-27, critério `criterio-2026-11-27-e6-replanejamento-ultima-data-conhecida`): compara com a última data
      // conhecida e ignora o período sem prazo; o prazo que some não conta, e o que volta conta 1 só se a data for outra.
      if (v.data_acordada === null) continue
      if (v.data_acordada !== anterior) replanejamentos += 1
      anterior = v.data_acordada
    }
    return [{ m, deslize, naData: conclusao <= comprometida, replanejamentos }]
  })
  const naJanela = comData.filter((p) => dentro(ctx, p.m.entrega, janela))
  return {
    base: baseAmostral(comData.length, 'projetos concluídos com data comprometida', periodo),
    criterios: criterios('E6', periodo, janela, ctx),
    projetos: ordenarNeutro(
      comData.map((p) => ({
        cardId: p.m.card.card_id,
        codigo: p.m.card.card_id,
        titulo: p.m.card.titulo,
        concluidoEm: isoDeDia(diaLocal(p.m.entrega as number, ctx.cal)),
        deslizeDiasUteis: p.deslize,
        replanejamentos: p.replanejamentos,
      })),
      (p) => [p.cardId],
    ),
    semData: concluidos.length - comData.length - semEntradaNoCompromisso,
    semEntradaNoCompromisso,
    naData: taxa(comData.filter((p) => p.naData).length, comData.length),
    deslize: estatistica(naJanela.length, janela, () => {
      const p = percentisDe(
        amostraBM(
          'projeto',
          naJanela.map((x) => x.deslize),
          janela,
        ),
      )
      return { p50: r2(p.p50), p85: r2(p.p85) }
    }),
  }
}
