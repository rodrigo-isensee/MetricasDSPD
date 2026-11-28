import type { ResultadoE1 } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaLocal, horasUteisEntre, isoDeDia, trimestreDeDia } from '../core/calendario'
import {
  amostraPequena,
  medianaDe,
  percentisDe,
  estatistica,
  publicavel,
} from '../core/estatistica'
import { janelaDeslocada } from '../core/janela'
import { ordenarNeutro } from '../core/ordenar'
import { amostraBM } from './amostra'
import {
  baseAmostral,
  criterios,
  dentro,
  du,
  janelaPercentis,
  periodoDe,
  r2,
  selecionar,
} from './comum'
import type { ContextoBM } from './indice'

/** Segmento único (Q-5, plano 110 L3): todos os projetos juntos; Iniciativa × Melhoria não se separa mais. */
export const SEGMENTO_TODOS_PROJETOS = { chave: 'todos', rotulo: 'Todos os projetos' } as const

/** Projeto entregue e com início, sem as horas: seleção única do E1 e do E4 (o E4 não depende de feriado nem de turno). */
export function projetosEntreguesComInicio(ctx: ContextoBM, f: FiltrosFluxo) {
  return selecionar(ctx, f, 'projeto', { semEquipe: true, semSetor: true, semTipo: true }).filter(
    (m) => m.entrega !== null && m.inicio !== null,
  )
}

/** Projeto concluído com os tempos em dias úteis (criação → início = "antes do início"). Fonte única do E1 e da referência do E9. */
export function concluidosDeProjeto(ctx: ContextoBM, f: FiltrosFluxo) {
  return projetosEntreguesComInicio(ctx, f).map((m) => {
    const entrega = m.entrega as number
    const inicio = m.inicio as number
    const total = du(ctx, horasUteisEntre(m.entrada, entrega, ctx.cal))
    const antes = du(ctx, horasUteisEntre(m.entrada, inicio, ctx.cal))
    return { m, entrega, total, antes, exec: Math.max(0, total - antes) }
  })
}

/**
 * E1: lead time de projetos (criação do card aprovado → entrega), antes e depois do início.
 * Um segmento só, com todos os projetos (Q-5): abaixo de 20 concluídos na janela o percentil sai insuficiente; os pontos saem sempre.
 */
export function calcularE1(ctx: ContextoBM, f: FiltrosFluxo): ResultadoE1 {
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f, 'projeto')
  const itens = concluidosDeProjeto(ctx, f)
  const ant = janelaDeslocada(janela, 12)
  const am = (vs: readonly number[]) => amostraBM('projeto', vs, janela)
  const segmentos = [SEGMENTO_TODOS_PROJETOS].map((seg) => {
    const naJanela = itens.filter((i) => dentro(ctx, i.entrega, janela))
    const noPeriodo = itens.filter((i) => dentro(ctx, i.entrega, periodo))
    const antVals = itens.filter((i) => dentro(ctx, i.entrega, ant)).map((i) => i.total)
    const atualMed = publicavel(naJanela.length)
      ? medianaDe(am(naJanela.map((i) => i.total)))
      : null
    const antMed = publicavel(antVals.length) ? medianaDe(am(antVals)) : null
    const ok = atualMed !== null && antMed !== null && antMed !== 0
    // De 1 a 19 projetos numa das janelas: irmãos `...AmostraPequena` com `n` (ADR 0039, decisão 11a); os campos velhos seguem null.
    // Só é chamada sob `amostraPequena` (n >= PISO_AMOSTRA = 1), então `vs` nunca é vazio.
    const medDe = (vs: readonly number[]) => medianaDe(am(vs))
    const atualPeq = amostraPequena(naJanela.length)
    const antPeq = amostraPequena(antVals.length)
    const atualV = atualMed ?? (atualPeq ? medDe(naJanela.map((i) => i.total)) : null)
    const antV = antMed ?? (antPeq ? medDe(antVals) : null)
    const varPeq =
      (atualPeq || antPeq) && atualV !== null && antV !== null && antV !== 0
        ? r2(((atualV - antV) / antV) * 100)
        : null
    return {
      chave: seg.chave,
      rotulo: seg.rotulo,
      n: naJanela.length,
      pontos: ordenarNeutro(
        noPeriodo.map((i) => ({
          cardId: i.m.card.card_id,
          titulo: i.m.card.titulo,
          concluidoEm: isoDeDia(diaLocal(i.entrega, ctx.cal)),
          trimestre: trimestreDeDia(diaLocal(i.entrega, ctx.cal)),
          leadTimeDiasUteis: r2(i.total),
        })),
        (x) => [x.cardId],
      ),
      estatistica: estatistica(naJanela.length, janela, () => {
        const p = percentisDe(am(naJanela.map((i) => i.total)))
        return {
          total: { p50: r2(p.p50), p85: r2(p.p85), p95: r2(p.p95) },
          medianaAntesDoInicio: r2(medianaDe(am(naJanela.map((i) => i.antes)))),
          medianaExecucao: r2(medianaDe(am(naJanela.map((i) => i.exec)))),
          fracaoAntesPct: r2(
            medianaDe(am(naJanela.map((i) => (i.total > 0 ? (i.antes / i.total) * 100 : 0)))),
          ),
        }
      }),
      variacaoMediana: {
        status: ok ? ('ok' as const) : ('indisponivel' as const),
        atual: atualMed === null ? null : r2(atualMed),
        anterior: antMed === null ? null : r2(antMed),
        variacaoPct: ok ? r2(((atualMed - antMed) / antMed) * 100) : null,
        ...(atualPeq && atualV !== null
          ? { atualAmostraPequena: { n: naJanela.length, valor: r2(atualV) } }
          : {}),
        ...(antPeq && antV !== null
          ? { anteriorAmostraPequena: { n: antVals.length, valor: r2(antV) } }
          : {}),
        ...(varPeq !== null
          ? {
              variacaoPctAmostraPequena: {
                n: Math.min(naJanela.length, antVals.length),
                valor: varPeq,
              },
            }
          : {}),
      },
    }
  })
  return {
    base: baseAmostral(
      segmentos.reduce((s, x) => s + x.n, 0),
      'projetos concluídos',
      janela,
    ),
    criterios: criterios('E1', periodo, janela, ctx),
    janelaPercentis: janela,
    segmentoPor: 'todos',
    segmentos,
  }
}
