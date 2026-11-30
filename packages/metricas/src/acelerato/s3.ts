import type { ResultadoS3 } from '@metricas-dspd/contratos'
import { PRIORIDADES } from '@metricas-dspd/contratos'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal } from '../core/calendario'
import { pctOuNulo, publicavel, taxa } from '../core/estatistica'
import { mesesEntre } from '../core/series'
import {
  baseAmostral,
  criterios,
  noIntervalo,
  pctPequeno,
  periodoDe,
  r2,
  selecionarAC,
} from './comum'
import type { ContextoAC } from './indice'

/** Dia local de abertura dos chamados, só para a tendência mensal: deixa fora o chamado sem agente (K-708, decisão 1a: não muda número publicado). O S3 segue contando todos. */
export function diasDeAbertura(ctx: ContextoAC, f: FiltrosSustentacao): number[] {
  return selecionarAC(ctx, f)
    .filter((x) => x.c.sem_agente !== true)
    .map((x) => diaLocal(x.c.aberto_em, ctx.cal))
}

/** S3: volume mensal por prioridade, absoluto e em proporção. Conta todos os chamados abertos no mês. */
export function calcularS3(ctx: ContextoAC, f: FiltrosSustentacao): ResultadoS3 {
  const periodo = periodoDe(ctx, f)
  const xs = selecionarAC(ctx, f)
  const meses = mesesEntre(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.hojeDia)
  let total = 0
  const linhas = meses.map((b) => {
    const doMes = xs.filter((x) => {
      const d = diaLocal(x.c.aberto_em, ctx.cal)
      return d >= b.inicioDia && d <= b.fimDia
    })
    total += doMes.length
    const por = PRIORIDADES.map((p) => {
      const n = doMes.filter((x) => x.c.prioridade === p).length
      const pct = pctOuNulo(n, doMes.length)
      return {
        prioridade: p,
        n,
        pct: pct === null ? null : r2(pct),
        ...pctPequeno(n, doMes.length, 'pct'),
      }
    })
    const semN = doMes.length - por.reduce((a, l) => a + l.n, 0)
    const semPct = pctOuNulo(semN, doMes.length)
    const p1p2 = doMes.filter((x) => x.c.prioridade === 'P1' || x.c.prioridade === 'P2').length
    return {
      mes: b.chave,
      emAndamento: b.emAndamento,
      total: doMes.length,
      porPrioridade: por,
      /** Chamados do mês sem P1 a P5 (121, P-L6-3): mesma base e regra dos 20 das prioridades. */
      semPrioridade: {
        n: semN,
        pct: semPct === null ? null : r2(semPct),
        ...pctPequeno(semN, doMes.length, 'pct'),
      },
      p1p2Pct: publicavel(doMes.length) ? r2((p1p2 / doMes.length) * 100) : null,
      ...pctPequeno(p1p2, doMes.length, 'p1p2Pct'),
      ajustesManuais: doMes.filter((x) => x.c.prioridade_ajustada_manualmente).length,
    }
  })
  const naJanela = xs.filter((x) => noIntervalo(ctx, x.c.aberto_em, periodo))
  const p1p2Janela = naJanela.filter((x) => x.c.prioridade === 'P1' || x.c.prioridade === 'P2')
  return {
    base: baseAmostral(total, 'chamados abertos', periodo),
    criterios: criterios('S3', periodo, periodo, ctx),
    meses: linhas,
    janela: { total: naJanela.length, p1p2: taxa(p1p2Janela.length, naJanela.length) },
  }
}
