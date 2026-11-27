import {
  FAIXAS_PRIMEIRO_TOQUE,
  type FiltrosFluxo,
  type ResultadoO22,
} from '@metricas-dspd/contratos'
import { horasUteisEntre } from '../core/calendario'
import { estatistica, percentisDe, publicavel } from '../core/estatistica'
import { histograma, type DefFaixa } from '../core/histograma'
import { amostraBM } from './amostra'
import {
  baseAmostral,
  criterios,
  dentro,
  du,
  ehDemanda,
  janelaPercentis,
  periodoDe,
  r2,
  selecionar,
  tiposDoContexto,
} from './comum'
import type { ExtensaoTambemBM } from './extensao'
import type { ContextoBM } from './indice'

/**
 * Faixas do histograma em MEIOS dias úteis (o histograma da biblioteca conta sobre `floor(valor)`): cada valor entra
 * multiplicado por 2, e a ordem acompanha `FAIXAS_PRIMEIRO_TOQUE` (0–0,5; 0,5–1; 1–2; 2–5; 5–10; 10+).
 */
const FAIXAS_EM_MEIOS_DIAS: readonly DefFaixa[] = [
  { min: 0, max: 0 },
  { min: 1, max: 1 },
  { min: 2, max: 3 },
  { min: 4, max: 9 },
  { min: 10, max: 19 },
  { min: 20, max: null },
]

/**
 * O22: primeiro toque (D-9', CA-43; critério do pedido 105, dono 2026-11-16). Tempo, em dias úteis, da criação do pedido até o primeiro toque
 * (`primeiro_toque_em`): a primeira atualização do card (movimento, edição ou comentário interno) feita por uma conta de pessoa,
 * ESTRITAMENTE depois da criação (instante igual à criação não é toque). Regra automática roda sob conta de pessoa e conta; comentário de
 * fora (e-mail) não conta; o autor e o texto nunca chegam aqui (ADR 0020). Um bloco por tipo de demanda (regra 7): P50/P85/P95 e histograma
 * só com 20 ou mais pedidos tocados do tipo na janela móvel de 12 semanas (o instante do toque define a janela); abaixo disso, "k de n" e
 * histograma nulo. "Sem toque" é retrato de hoje: pedidos abertos cujo primeiro toque ainda não existe, com a idade do mais antigo. Sem a
 * extensão (ou sem o campo do card, que é "sem dado" e não "sem toque"), o card não entra em nenhuma das duas contas: o card não lido,
 * com o autor da primeira atualização ainda não disponível (`autor_pendente`, P2 = A: também o encerrado) ou com leitura incompleta fica
 * AUSENTE de `primeiroToque`, nunca `null`.
 */
export function calcularO22(
  ctx: ContextoBM,
  f: FiltrosFluxo,
  ext?: ExtensaoTambemBM,
): ResultadoO22 {
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f, 'story')
  const toques = ext?.primeiroToque ?? {}
  const demandas = selecionar(ctx, f, 'story').filter(ehDemanda)
  const cards = demandas.filter((m) => toques[m.card.card_id] !== undefined)
  const fora = ext?.toqueForaDoCalculo ?? {}
  const foraDoCalculo = { leituraIncompleta: 0, origemPendente: 0 }
  for (const m of demandas) {
    if (toques[m.card.card_id] !== undefined) continue
    const s = fora[m.card.card_id]
    if (s === 'leitura_incompleta') foraDoCalculo.leituraIncompleta++
    else if (s === 'autor_pendente') foraDoCalculo.origemPendente++
  }
  let total = 0
  const porTipo = tiposDoContexto(ctx).flatMap((tipo) => {
    const doTipo = cards.filter((m) => m.card.tipo === tipo)
    const tocados = doTipo.flatMap((m) => {
      const t = toques[m.card.card_id]
      if (t === null || t === undefined) return []
      if (t <= m.card.criado_em || t > ctx.hoje || !dentro(ctx, t, janela)) return []
      return [r2(du(ctx, horasUteisEntre(m.card.criado_em, t, ctx.cal)))]
    })
    const semToque = doTipo
      .filter(
        (m) =>
          toques[m.card.card_id] === null &&
          m.entrega === null &&
          !m.arquivadoSemDesfecho &&
          m.card.criado_em <= ctx.hoje,
      )
      .map((m) => r2(du(ctx, horasUteisEntre(m.card.criado_em, ctx.hoje, ctx.cal))))
    if (tocados.length === 0 && semToque.length === 0) return []
    total += tocados.length
    const faixas = histograma(
      amostraBM(
        'story',
        tocados.map((v) => v * 2),
        janela,
      ),
      FAIXAS_EM_MEIOS_DIAS,
    )
    return [
      {
        tipo,
        distribuicao: estatistica(tocados.length, janela, () => {
          const p = percentisDe(amostraBM('story', tocados, janela))
          return { p50: r2(p.p50), p85: r2(p.p85), p95: r2(p.p95) }
        }),
        histograma:
          faixas === null || !publicavel(tocados.length)
            ? null
            : faixas.map((x, i) => ({
                faixa: FAIXAS_PRIMEIRO_TOQUE[i] as string,
                itens: x.contagem,
              })),
        semToque: {
          itens: semToque.length,
          maisAntigoDiasUteis:
            semToque.length === 0 ? null : semToque.reduce((a, b) => Math.max(a, b), 0),
        },
      },
    ]
  })
  return {
    base: baseAmostral(total, 'pedidos com primeiro toque', janela),
    criterios: criterios('O22', periodo, janela, ctx),
    segmentoPor: 'tipo',
    porTipo,
    foraDoCalculo,
  }
}
