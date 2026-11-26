import type { ResultadoO10 } from '@metricas-dspd/contratos'
import { TIPOS_CARD, type TipoCard } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal, fimDoExpediente, isoDeDia } from '../core/calendario'
import { percentisDe, estatistica, publicavel, amostraPequena } from '../core/estatistica'
import { FAIXAS, histogramaEmpilhado } from '../core/histograma'
import { mesesEntre } from '../core/series'
import { baseAmostral, criterios, periodoDe, r2, selecionar } from './comum'
import { amostraBM } from './amostra'
import { arquivadoAte } from './descartado'
import { estadoEm } from './estado'
import type { ContextoBM, MarcosCard } from './indice'

/** Idade (dias corridos) no dia `d` dos itens ainda não iniciados naquele dia. */
function idadesNaoIniciados(ctx: ContextoBM, cards: readonly MarcosCard[], d: number) {
  const t = Math.min(ctx.hoje, fimDoExpediente(d, ctx.cal))
  const out: { idade: number; m: MarcosCard }[] = []
  for (const m of cards) {
    if (m.card.criado_em > t) continue
    if (arquivadoAte(m.card, t)) continue
    if (m.inicio !== null && m.inicio <= t) continue
    if (m.excluido) continue
    if (estadoEm(ctx, m, t).papel === 'entrega') continue
    out.push({ idade: d - diaLocal(m.entrada, ctx.cal), m })
  }
  return out
}

/** Seleção única do O10 (cartão e lista de cards): os cards do recorte e o backlog do time na data de referência. */
export function backlogDoTimeO10(ctx: ContextoBM, f: FiltrosFluxo) {
  const periodo = periodoDe(ctx, f)
  const ref = diaDeIso(periodo.fim)
  const cards = selecionar(ctx, f, 'story', { incluirInativos: true }).filter(
    (m) => !m.card.eh_subtarefa,
  )
  return { periodo, ref, cards, time: idadesNaoIniciados(ctx, cards, ref) }
}

/** O10: envelhecimento do backlog. Visão do time = tudo; visão do cliente = área solicitante externa (P5). */
export function calcularO10(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO10 {
  const { periodo, ref, cards, time } = backlogDoTimeO10(ctx, f)
  const internas = new Set(ctx.idx.base.config.areas_internas)
  const cliente = time.filter((x) => !internas.has(x.m.card.area_solicitante))
  const classes = TIPOS_CARD as readonly string[]

  const histo = (xs: typeof time) =>
    estatistica(xs.length, periodo, () => ({
      faixas: histogramaEmpilhado(
        xs.map((x) => ({ valor: x.idade, classe: x.m.card.tipo })),
        FAIXAS.backlog,
        classes,
      ),
    }))

  const meses = mesesEntre(diaDeIso(periodo.inicio), ref, ctx.hojeDia)
  const evolucao = TIPOS_CARD.filter((tipo: TipoCard) =>
    cards.some((m) => m.card.tipo === tipo),
  ).map((tipo) => {
    const dele = cards.filter((m) => m.card.tipo === tipo)
    return {
      tipo,
      serie: meses.map((b) => {
        const xs = idadesNaoIniciados(ctx, dele, Math.min(b.fimDia, ref))
        const ok = publicavel(xs.length)
        // De 1 a 19 itens o P50 e o P85 saem nos irmãos, com `n` (ADR 0039, L3a); os campos velhos seguem null.
        const pequena = amostraPequena(xs.length)
        const p =
          ok || pequena
            ? percentisDe(
                amostraBM(
                  'story',
                  xs.map((x) => x.idade),
                  periodo,
                ),
              )
            : null
        return {
          mes: b.chave,
          n: xs.length,
          p50: p && ok ? r2(p.p50) : null,
          p85: p && ok ? r2(p.p85) : null,
          ...(p && pequena
            ? {
                p50AmostraPequena: { n: xs.length, valor: r2(p.p50) },
                p85AmostraPequena: { n: xs.length, valor: r2(p.p85) },
              }
            : {}),
        }
      }),
    }
  })

  const acimaTime = time.filter((x) => x.idade > 180).length
  return {
    base: baseAmostral(time.length, 'itens não iniciados', periodo, {
      n: cliente.length,
      unidade: 'na visão do cliente',
    }),
    criterios: criterios('O10', periodo, periodo, ctx),
    referencia: isoDeDia(ref),
    acimaDe180: { time: acimaTime, cliente: cliente.filter((x) => x.idade > 180).length },
    time: { n: time.length, histograma: histo(time) },
    cliente: { n: cliente.length, histograma: histo(cliente) },
    evolucao,
    statusMeta: acimaTime === 0 ? 'dentro' : 'fora',
  }
}
