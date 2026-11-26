import type { ResultadoO18 } from '@metricas-dspd/contratos'
import type { Estatistica } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal, isoDeDia, MS_DIA, ultimoDiaDoMes } from '../core/calendario'
import { estatistica, taxa } from '../core/estatistica'
import { mesesEntre } from '../core/series'
import { baseAmostral, criterios, dentro, ehDemanda, periodoDe, r2, selecionar } from './comum'
import type { ContextoBM, MarcosCard } from './indice'

/** Janela de atribuição de bug (4.2): bug vinculado até 30 dias após a entrega conta para o mês da entrega. */
export const JANELA_ATRIBUICAO_BUG_DIAS = 30

/**
 * Bug do O18: pelo tipo, sem exigir fase de detecção (essa é do O15). A entrega do bug vem de `origem_bug`, projetada dos vínculos do
 * BusinessMap (pai e filho ou relacionado; pedido 105, decisão do dono O18 = c). Só bug ativo conta: descartado ou excluído fica fora (35b, como no O15).
 */
const ehBugVinculado = (m: MarcosCard): boolean =>
  m.ativo && (m.card.tipo === 'Bug interno' || m.card.tipo === 'Defeito em produção')

/** O18: entregas com e sem bug, densidade geral e entre os afetados. */
export function calcularO18(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO18 {
  const periodo = periodoDe(ctx, f)
  const j = { inicio: periodo.inicio, fim: periodo.fim }
  const entregues = selecionar(ctx, f, 'story', { semTipo: true })
    .filter(ehDemanda)
    .filter((m) => m.entrega !== null && m.card.tipo !== 'Defeito em produção')
  const bugs = ctx.idx.marcos.filter(ehBugVinculado)
  const bugsPorOrigem = new Map<string, MarcosCard[]>()
  for (const b of bugs) {
    const o = b.card.origem_bug
    if (!o) continue
    const lista = bugsPorOrigem.get(o)
    if (lista) lista.push(b)
    else bugsPorOrigem.set(o, [b])
  }
  const vinculados = (m: MarcosCard): number => {
    const lim = (m.entrega as number) + JANELA_ATRIBUICAO_BUG_DIAS * MS_DIA
    return (bugsPorOrigem.get(m.card.card_id) ?? []).filter((b) => b.card.criado_em <= lim).length
  }
  const dens = (n: number, bugsN: number): Estatistica<number> =>
    estatistica(n, j, () => r2(bugsN / Math.max(n, 1)))

  const linhaDe = (xs: readonly MarcosCard[]) => {
    const por = xs.map(vinculados)
    const comBug = por.filter((n) => n > 0).length
    const nb = por.reduce((s, n) => s + n, 0)
    return { entregues: xs.length, comBug, semBug: xs.length - comBug, bugs: nb }
  }
  const meses = mesesEntre(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.hojeDia)
  const linhas = meses.map((b) => {
    const xs = entregues.filter((m) => {
      const d = diaLocal(m.entrega as number, ctx.cal)
      return d >= b.inicioDia && d <= b.fimDia
    })
    const l = linhaDe(xs)
    const fechaEm = ultimoDiaDoMes(b.chave) + JANELA_ATRIBUICAO_BUG_DIAS
    return {
      mes: b.chave,
      emAndamento: b.emAndamento,
      emApuracaoAte: fechaEm > ctx.hojeDia ? isoDeDia(fechaEm) : null,
      ...l,
      taxaLimpa: taxa(l.semBug, l.entregues),
      densidadeGeral: dens(l.entregues, l.bugs),
      densidadeAfetados: densAfetados(l.entregues, l.comBug, l.bugs, j),
    }
  })

  const doPeriodo = entregues.filter((m) => {
    const d = diaLocal(m.entrega as number, ctx.cal)
    return d >= diaDeIso(periodo.inicio) && d <= diaDeIso(periodo.fim)
  })
  const t = linhaDe(doPeriodo)
  const fora = foraDaConta(ctx, f, j, new Set(doPeriodo.map((m) => m.card.card_id)))
  return {
    base: baseAmostral(t.entregues, 'cards entregues', periodo, {
      n: t.bugs,
      unidade: 'bugs vinculados',
    }),
    criterios: criterios('O18', periodo, periodo, ctx),
    meses: linhas,
    totais: {
      entregues: t.entregues,
      comBug: t.comBug,
      bugs: t.bugs,
      ...fora,
      taxaLimpa: taxa(t.semBug, t.entregues),
      densidadeGeral: dens(t.entregues, t.bugs),
      densidadeAfetados: densAfetados(t.entregues, t.comBug, t.bugs, j),
    },
  }
}

/**
 * Bugs ativos criados no período (filtros de equipe, sistema e setor do próprio bug) que o O18 não conta, cada um em uma só classe, na ordem:
 * sem entrega (sem `origem_bug`); entrega não concluída (a origem não é story ativa entregue: não entregue, frente, projeto ou card inativo);
 * entrega fora do recorte (a entrega existe e foi concluída, mas o cartão não a conta: entregue antes do período, ou de outra equipe, sistema
 * ou setor quando há filtro); fora da janela (criado mais de 30 dias depois da entrega). Só exibição (K-623 A-5): não muda a regra nem os totais acima.
 */
function foraDaConta(
  ctx: ContextoBM,
  f: FiltrosFluxo,
  j: { inicio: string; fim: string },
  entregasDoRecorte: ReadonlySet<string>,
): {
  bugsSemEntrega: number
  bugsForaDaJanela: number
  bugsEntregaNaoConcluida: number
  bugsEntregaForaDoRecorte: number
} {
  let foraRecorte = 0
  let semEntrega = 0
  let naoConcluida = 0
  let foraJanela = 0
  const bugsDoPeriodo = selecionar(ctx, f, 'story', { semTipo: true })
    .filter(ehBugVinculado)
    .filter((b) => dentro(ctx, b.card.criado_em, j))
  for (const b of bugsDoPeriodo) {
    const o = b.card.origem_bug
    if (!o) {
      semEntrega++
      continue
    }
    const origem = ctx.idx.marcosPorId.get(o)
    if (
      !origem ||
      !origem.ativo ||
      !ehDemanda(origem) ||
      origem.card.tipo === 'Defeito em produção' ||
      origem.entrega === null
    ) {
      naoConcluida++
      continue
    }
    if (!entregasDoRecorte.has(origem.card.card_id)) {
      foraRecorte++
      continue
    }
    if (b.card.criado_em > origem.entrega + JANELA_ATRIBUICAO_BUG_DIAS * MS_DIA) foraJanela++
  }
  return {
    bugsSemEntrega: semEntrega,
    bugsForaDaJanela: foraJanela,
    bugsEntregaNaoConcluida: naoConcluida,
    bugsEntregaForaDoRecorte: foraRecorte,
  }
}

/** Densidade entre os afetados = bugs / cards com bug; sujeita ao mínimo de 20 cards entregues. */
function densAfetados(
  entregues: number,
  comBug: number,
  bugs: number,
  j: { inicio: string; fim: string },
): Estatistica<number> {
  return estatistica(entregues, j, () => r2(comBug === 0 ? 0 : bugs / comBug))
}
