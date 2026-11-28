import {
  PRIORIDADES,
  type BaseAmostral,
  type Intervalo,
  type Janela,
  type MetricaId,
  type Prioridade,
} from '@metricas-dspd/contratos'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal } from '../core/calendario'
import { criteriosDe } from '../core/criterios'
import { arredondar, taxa } from '../core/estatistica'
import { JANELA_POR_GRANULARIDADE, janelaMovel } from '../core/janela'
import { resolverPeriodo } from '../core/series'
import type { ChamadoCalc, ContextoAC } from './indice'

export const periodoDe = (ctx: ContextoAC, f: FiltrosSustentacao): Intervalo =>
  resolverPeriodo(f.periodo, ctx.hojeIso)
export const janelaPercentis = (ctx: ContextoAC, f: FiltrosSustentacao): Janela =>
  janelaMovel(periodoDe(ctx, f).fim, JANELA_POR_GRANULARIDADE.chamado)

/** Decisão 7a do dono (pedido 113): todo cálculo do Acelerato conta só a natureza incidente (ADR 0031 §3). Regra num lugar só. */
export const NATUREZA_CONTADA = 'incidente' as const

type OpcoesSelecao = { semPrioridade?: boolean }

function filtrarAC(
  ctx: ContextoAC,
  f: FiltrosSustentacao,
  o: OpcoesSelecao,
  naturezaOk: (x: ChamadoCalc) => boolean,
): ChamadoCalc[] {
  const equipes = f.equipe
  const setores = f.setor ?? []
  return ctx.idx.chamados.filter(
    (x) =>
      naturezaOk(x) &&
      !x.c.excluido &&
      (equipes.length === 0 || equipes.includes(x.equipeId)) &&
      (setores.length === 0 || setores.includes(x.setorId)) &&
      (o.semPrioridade ||
        f.prioridade.length === 0 ||
        (x.c.prioridade !== undefined && f.prioridade.includes(x.c.prioridade))),
  )
}

/** Chamados da população DSPD-SSSC, só de incidente e não excluídos, que passam pelos filtros de equipe e prioridade. */
export function selecionarAC(
  ctx: ContextoAC,
  f: FiltrosSustentacao,
  o: OpcoesSelecao = {},
): ChamadoCalc[] {
  return filtrarAC(ctx, f, o, (x) => x.c.natureza === NATUREZA_CONTADA)
}

/**
 * EXCEÇÃO REGISTRADA à regra 7a (decisão 15b do dono, pedido 113, K-597): só a reclassificação do S7 olha chamados de qualquer natureza, porque
 * o chamado reclassificado ("Reclassificado, não é incidente") deixa de ser incidente por definição. É o único ponto da biblioteca que não aplica
 * `NATUREZA_CONTADA`; as demais métricas, e o ajuste de prioridade do S7, seguem por `selecionarAC`. Mesmos filtros de exclusão, equipe e prioridade.
 */
export function selecionarReclassificacaoS7(
  ctx: ContextoAC,
  f: FiltrosSustentacao,
  o: OpcoesSelecao = {},
): ChamadoCalc[] {
  return filtrarAC(ctx, f, o, () => true)
}

/**
 * K-712 (pedido 118, P-S3-2 = 2a): o sistema marcado "(inativo)" e a versão ativa do mesmo nome são um sistema só;
 * o nome de agrupamento é o texto sem o sufixo "(inativo)" (qualquer caixa) e sem espaços nas pontas.
 * Todo agrupamento por sistema do Acelerato passa por aqui (S12 e O17), antes de contar.
 */
export const sistemaAgrupadoAC = (categoria: string): string =>
  categoria.replace(/\s*\(\s*inativo\s*\)\s*$/i, '').trim()

/** Chamado sem sistema (categoria nula, vazia ou só espaços): nunca vira linha por sistema; é contado à parte (K-460). */
export const semSistemaAC = (categoria: string): boolean => sistemaAgrupadoAC(categoria) === ''

export const noIntervalo = (ctx: ContextoAC, ms: number | null, j: Intervalo): boolean => {
  if (ms === null) return false
  const d = diaLocal(ms, ctx.cal)
  return d >= diaDeIso(j.inicio) && d <= diaDeIso(j.fim)
}

export const baseAmostral = (
  n: number,
  unidade: string,
  janela: Intervalo | null,
  complemento?: { n: number; unidade: string },
): BaseAmostral => (complemento ? { n, unidade, janela, complemento } : { n, unidade, janela })

export const criterios = (id: MetricaId, serie: Intervalo, janela: Intervalo, ctx: ContextoAC) =>
  criteriosDe(id, serie, janela, ctx.criterios)

export const r2 = (v: number): number => arredondar(v)

/**
 * Irmão `<campo>AmostraPequena` de um percentual k de n (ADR 0039, L3c): de 1 a 19 itens, `{ n, valor }` com o percentual da
 * biblioteca (`taxa`); com 0 ou 20 ou mais, vazio (o campo velho segue como está). Para espalhar no objeto: `...pctPequeno(k, n, 'pct')`.
 */
export function pctPequeno<K extends string>(
  k: number,
  n: number,
  chave: K,
): Partial<Record<`${K}AmostraPequena`, { n: number; valor: number }>> {
  const t = taxa(k, n)
  if (t.status !== 'insuficiente' || t.pct === undefined) return {}
  return { [`${chave}AmostraPequena`]: { n, valor: r2(t.pct) } } as Partial<
    Record<`${K}AmostraPequena`, { n: number; valor: number }>
  >
}

export function prioridadesAlvo(f: FiltrosSustentacao): readonly Prioridade[] {
  return f.prioridade.length === 0
    ? PRIORIDADES
    : PRIORIDADES.filter((p) => f.prioridade.includes(p))
}
