import { z } from 'zod'
import {
  EQUIPES_SUSTENTACAO,
  PRIORIDADES,
  TIPOS_FILTRO,
  periodoSchema,
  type Prioridade,
} from './comum'

/** Slug do nome da equipe (`dim_chamado.equipe`), o mesmo formato do fluxo e do apontamento. */
const idEquipeSlug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/)

/**
 * Tipo do filtro: o rótulo fixo de `TIPOS_FILTRO`, o nome real do tipo do BusinessMap (rótulo de `dim_card.tipo`) ou o id (slug) desse nome, que é como
 * chega pela URL (pedido 113, E13.20); o cálculo aceita os dois (`selecionar`).
 */
export const tipoFiltroSchema = z
  .string()
  .min(1)
  .max(80)
  .refine((t) => t !== 'Iniciativa', 'Iniciativa é tipo de projeto, só no FL3')
export type TipoFiltro = z.infer<typeof tipoFiltroSchema>

/** Ids dos tipos fixos na URL e nas opções de filtro (spec de UX 2.5). Tipo com nome real não está aqui: o id dele é o slug que o servidor devolve em `opcoes.tipos` (K-636, A4 do review do 113); `idDoTipo` não calcula slug e devolve o próprio rótulo. */
export const TIPO_ID: Record<(typeof TIPOS_FILTRO)[number], string> = {
  Incidente: 'incidente',
  Requisição: 'requisicao',
  Melhoria: 'melhoria',
  'Bug interno': 'bug-interno',
  'Defeito em produção': 'defeito-producao',
  'Dívida técnica': 'divida-tecnica',
  Habilitador: 'habilitador',
}

/** Id do tipo na URL: o fixo de `TIPO_ID`; tipo com nome real cai no próprio rótulo (o cálculo aceita rótulo ou slug). */
export function idDoTipo(tipo: string): string {
  return (TIPO_ID as Record<string, string | undefined>)[tipo] ?? tipo
}

/** Id (URL, opções de filtro) -> rótulo do contrato: o único mapa inverso de `TIPO_ID`. */
export const TIPO_POR_ID: ReadonlyMap<string, TipoFiltro> = new Map(
  (Object.keys(TIPO_ID) as (keyof typeof TIPO_ID)[]).map((t) => [TIPO_ID[t], t]),
)

/**
 * Filtros do fluxo (BusinessMap). Lista vazia = "Todos" (padrão). Equipe e sistema são ids
 * (slugs) vindos de `OpcoesFiltro`. Várias equipes = resultado consolidado, nunca comparação.
 */
export const filtrosFluxoSchema = z.object({
  equipe: z.array(z.string()),
  tipo: z.array(tipoFiltroSchema),
  sistema: z.array(z.string()),
  /**
   * Setores (slug do nome sem sobrenome, `OpcoesFiltroFluxo.setores`; 097, L10b): recorte pelo quadro atual do card. Ausente ou vazio =
   * "Todos". Só do BusinessMap; nunca bloco, série ou ordenação por setor.
   */
  setor: z.array(z.string()).optional(),
  periodo: periodoSchema,
})
export type FiltrosFluxo = z.infer<typeof filtrosFluxoSchema>

/** Filtros da sustentação (Acelerato). Tipo distinto do fluxo de propósito. Sem filtro por agente. */
export const filtrosSustentacaoSchema = z.object({
  /** Slugs do nome da equipe (`dim_chamado.equipe`); só slug (os ids antigos saíram, K-287). */
  equipe: z.array(idEquipeSlug),
  /**
   * Setores (slug do nome do setor, `OpcoesFiltroSustentacao.setores`; K-664 B3a): recorte pela equipe atual do chamado, em interseção com `equipe`.
   * Ausente ou vazio = "Todos". Só do Acelerato; nunca bloco, série ou ordenação por setor.
   */
  setor: z.array(z.string()).optional(),
  prioridade: z.array(z.enum(PRIORIDADES)),
  periodo: periodoSchema,
})
export type FiltrosSustentacao = z.infer<typeof filtrosSustentacaoSchema>

export const PERIODOS_PADRAO = ['4s', '12s', '6m', '12m'] as const
export type PeriodoPadrao = (typeof PERIODOS_PADRAO)[number]

export interface OpcaoFiltro {
  id: string
  nome: string
}

export interface OpcoesFiltroFluxo {
  dominio: 'businessmap'
  equipes: OpcaoFiltro[]
  tipos: OpcaoFiltro[]
  sistemas: OpcaoFiltro[]
  /** Setores (id = slug do nome sem sobrenome), ordem alfabética; vazio até o dono mapear os quadros (097, L10a). */
  setores?: OpcaoFiltro[] | undefined
  /** Datas limite para o período personalizado (AAAA-MM-DD). */
  historico: { inicio: string; fim: string }
}

/** K-215: listas vigentes do recorte da Sustentação (`ref_dominio`), só rótulos, literais como estão no Acelerato. */
export interface RecorteSustentacao {
  organizacoes: string[]
  tipos: string[]
  equipes: string[]
}

export interface OpcoesFiltroSustentacao {
  dominio: 'acelerato'
  /** `setorId` (116, B2) = id da opção de `setores`; ausente quando a equipe não tem setor. */
  equipes: (OpcaoFiltro & { setorId?: string | undefined })[]
  prioridades: OpcaoFiltro[]
  /** 116 (B2): setores das equipes presentes, ordem alfabética; ausente sem nenhum mapa. */
  setores?: OpcaoFiltro[] | undefined
  /** K-215: ausente quando alguma das três listas está vazia (a tela mantém o texto de hoje). Nunca traz chave numérica. */
  recorte?: RecorteSustentacao | undefined
  historico: { inicio: string; fim: string }
}

export type OpcoesFiltro = OpcoesFiltroFluxo | OpcoesFiltroSustentacao

export type { Prioridade }
export { EQUIPES_SUSTENTACAO }
