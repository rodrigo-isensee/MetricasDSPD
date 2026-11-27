import type {
  BaseAmostral,
  Granularidade,
  Intervalo,
  Janela,
  MetricaId,
  TipoCard,
} from '@metricas-dspd/contratos'
import { TIPOS_CARD, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { diasUteis, diaDeIso, diaLocal } from '../core/calendario'
import { criteriosDe } from '../core/criterios'
import { JANELA_POR_GRANULARIDADE, janelaMovel } from '../core/janela'
import { resolverPeriodo } from '../core/series'
import type { ContextoBM, MarcosCard } from './indice'
import type { DimCard } from './modelo'
import { ordenarNeutro } from '../core/ordenar'
import { slug } from '../slug'

export const GRAN_JANELA = {
  story: 'story',
  frente: 'frente',
  projeto: 'projeto',
} as const satisfies Record<Granularidade, Granularidade>

export const periodoDe = (ctx: ContextoBM, f: FiltrosFluxo): Intervalo =>
  resolverPeriodo(f.periodo, ctx.hojeIso)

/** Janela de percentis: termina no fim do período, com a largura da granularidade. */
export const janelaPercentis = (ctx: ContextoBM, f: FiltrosFluxo, g: Granularidade): Janela =>
  janelaMovel(periodoDe(ctx, f).fim, JANELA_POR_GRANULARIDADE[g])

export interface OpcoesSelecao {
  /** Ignora o filtro de tipo (métricas em que ele não atua). */
  semTipo?: boolean
  semEquipe?: boolean
  semSistema?: boolean
  /** Ignora o filtro de setor (097, L10b): projeto e as métricas do FL3 que não se recortam por setor, como a equipe. */
  semSetor?: boolean
  incluirInativos?: boolean
}

/** Setores do filtro (slugs); ausente = lista vazia = "Todos". */
export const setoresDe = (f: FiltrosFluxo): readonly string[] => f.setor ?? []

/** Memória da seleção por contexto: vários cartões do mesmo painel pedem os mesmos filtros. */
const memoSelecao = new WeakMap<ContextoBM, Map<string, readonly MarcosCard[]>>()

/**
 * Cards de uma granularidade que passam pelos filtros e estão ativos (4.2). Memoizada por
 * (contexto, granularidade, filtros, opções): o resultado é compartilhado e não pode ser alterado.
 */
export function selecionar(
  ctx: ContextoBM,
  f: FiltrosFluxo,
  g: Granularidade,
  o: OpcoesSelecao = {},
): readonly MarcosCard[] {
  const eq = o.semEquipe ? [] : f.equipe
  const si = o.semSistema ? [] : f.sistema
  const ti = o.semTipo ? [] : f.tipo
  const st = o.semSetor ? [] : setoresDe(f)
  const chave = `${g}|${o.incluirInativos ? 1 : 0}|${ordenarNeutro(st, (x) => [x]).join(',')}|${ordenarNeutro(eq, (x) => [x]).join(',')}|${ordenarNeutro(si, (x) => [x]).join(',')}|${ordenarNeutro(ti, (x) => [x]).join(',')}`
  let memo = memoSelecao.get(ctx)
  if (!memo) {
    memo = new Map()
    memoSelecao.set(ctx, memo)
  }
  const pronto = memo.get(chave)
  if (pronto) return pronto
  const r = ctx.idx.marcos.filter(
    (m) =>
      m.card.granularidade === g &&
      (o.incluirInativos || m.ativo) &&
      (eq.length === 0 || eq.includes(m.slugEquipe)) &&
      (st.length === 0 || st.includes(m.slugSetor)) &&
      (si.length === 0 || si.includes(m.slugSistema)) &&
      (ti.length === 0 || g !== 'story' || passaTipo(ti, m.card.tipo, m.slugTipo)),
  )
  memo.set(chave, r)
  return r
}

/** O filtro Tipo casa pelo rótulo (fixos e testes) ou pelo id (slug do nome real) que vem da URL (pedido 113, E13.20). */
export const passaTipo = (filtro: readonly string[], tipo: TipoCard, slugDoTipo: string): boolean =>
  filtro.includes(tipo) || filtro.includes(slugDoTipo)

const FIXOS: readonly string[] = TIPOS_CARD

/**
 * Tipos que aparecem (fixos na ordem do contrato, depois os nomes reais do BusinessMap em ordem alfabética neutra). Pedido 113 (E13.20):
 * "Trabalho de produto" deixou de existir; cada tipo sem categoria especial é um tipo próprio. Nunca mistura tipos.
 */
export function tiposPresentes(tipos: Iterable<TipoCard>): TipoCard[] {
  const vistos = new Set(tipos)
  const extras = ordenarNeutro(
    [...vistos].filter((t) => !FIXOS.includes(t)),
    (t) => [t],
  )
  return [...TIPOS_CARD.filter((t) => vistos.has(t)), ...extras]
}

const memoTipos = new WeakMap<ContextoBM, readonly TipoCard[]>()

/** Todos os tipos fixos (como sempre, com zero) mais os nomes reais das stories do contexto. */
export function tiposDoContexto(ctx: ContextoBM): readonly TipoCard[] {
  let r = memoTipos.get(ctx)
  if (r === undefined) {
    const reais = ctx.idx.marcos
      .filter((m) => m.card.granularidade === 'story')
      .map((m) => m.card.tipo)
    r = [...TIPOS_CARD, ...tiposPresentes(reais).filter((t) => !FIXOS.includes(t))]
    memoTipos.set(ctx, r)
  }
  return r
}

/** Demanda entregável ao solicitante: story que não é bug interno (4.2). */
export const ehDemandaCard = (c: Pick<DimCard, 'granularidade' | 'tipo'>): boolean =>
  c.granularidade === 'story' && c.tipo !== 'Bug interno'

export const ehDemanda = (m: MarcosCard): boolean => ehDemandaCard(m.card)

export const dentro = (ctx: ContextoBM, ms: number | null, j: Intervalo): boolean => {
  if (ms === null) return false
  const d = diaLocal(ms, ctx.cal)
  return d >= diaDeIso(j.inicio) && d <= diaDeIso(j.fim)
}
export const du = (ctx: ContextoBM, horas: number): number => diasUteis(horas, ctx.cal)

export const baseAmostral = (
  n: number,
  unidade: string,
  janela: Intervalo | null,
  complemento?: { n: number; unidade: string },
): BaseAmostral => (complemento ? { n, unidade, janela, complemento } : { n, unidade, janela })

export const criterios = (id: MetricaId, serie: Intervalo, janela: Intervalo, ctx: ContextoBM) =>
  criteriosDe(id, serie, janela, ctx.criterios)

/**
 * Regra do T9 (decisão do dono D-T9 "T9 A"): frente adicionada depois do início = frente criada (`criado_em`) depois do início do projeto
 * (`iniciado_em`). Projeto sem início não tem referência: nenhuma frente conta como adicionada. A criada antes e ligada depois conta como
 * original (a base não guarda o instante do vínculo). Fonte única do T9 e do E5.
 */
export const frenteAdicionadaAposInicio = (
  frente: Pick<DimCard, 'criado_em'>,
  inicioProjeto: number | null,
): boolean => inicioProjeto !== null && frente.criado_em > inicioProjeto

/** Cards sem prioridade: ficam fora da separação por nível e são contados à parte (E7.100, P-3), nunca Média por omissão. */
export const semPrioridadeDe = <T extends MarcosCard>(xs: readonly T[]): T[] =>
  xs.filter((m) => m.card.prioridade === null)
export const r2 = (v: number): number => Math.round(v * 100) / 100

/**
 * A coluna é da equipe? Base real: a coluna diz a equipe do workflow dela; base semeada (sem `equipe`): vale o quadro
 * `quadro-<slug>`. Predicado único (O20 e `colunasDaEquipe`).
 */
export const colunaDaEquipe = (
  c: { equipe?: string; quadro_id: string },
  equipe: string,
): boolean =>
  c.equipe === undefined ? c.quadro_id === `quadro-${slug(equipe)}` : c.equipe === equipe

/**
 * Colunas de trabalho e homologação de uma equipe, em ordem. Base real: a coluna diz a equipe do workflow
 * dela; base semeada (sem `equipe`): vale o quadro `quadro-<slug>`.
 */
export function colunasDaEquipe(ctx: ContextoBM, equipe: string) {
  return ordenarNeutro(
    ctx.idx.base.colunas.filter(
      (c) => colunaDaEquipe(c, equipe) && (c.papel === 'trabalho' || c.papel === 'homologacao'),
    ),
    (c) => [c.ordem, c.coluna],
  )
}

/**
 * Equipes (da configuração) que têm coluna em quadro dos setores filtrados: o limite de WIP e o detalhe por coluna seguem as equipes
 * do recorte, não as de toda a base. Sem setor no filtro, todas.
 */
export function equipesDoRecorte(ctx: ContextoBM, f: FiltrosFluxo) {
  const st = setoresDe(f)
  const todas = ctx.idx.base.config.equipes
  if (st.length === 0) return todas
  return todas.filter((e) =>
    colunasDaEquipe(ctx, e.nome).some((c) =>
      st.includes(ctx.idx.setorDoQuadro.get(c.quadro_id) ?? ''),
    ),
  )
}
