import type { Granularidade, TipoCard } from '@metricas-dspd/contratos'
import {
  diaLocal,
  horasUteisEntre,
  instanteDeIso,
  isoDeDia,
  type Calendario,
} from '../core/calendario'
import type { VersaoCriterio } from '../core/criterios'
import { slug } from '../slug'
import { arquivadoSemDesfecho, descartado, entregueAntesDeExcluir } from './descartado'
import type { BaseBM, DimCard, DimColuna, FatoBloqueio, FatoTransicao } from './modelo'
import { ordenarNeutro } from '../core/ordenar'
import { ehColunaDeCompromisso } from './marcos'

export interface Segmento {
  ini: number
  /** null = em andamento. */
  fim: number | null
}

/** Marcos e derivados de um card (briefing 4.1), calculados uma vez a partir das transições. */
export interface MarcosCard {
  card: DimCard
  slugEquipe: string
  slugSistema: string
  /** Slug do tipo do card: o id do tipo com nome real na URL do filtro (pedido 113, E13.20). */
  slugTipo: string
  /** Slug do setor do quadro atual do card; `''` quando o quadro não tem setor (097, L10b). */
  slugSetor: string
  /**
   * Dentro dos cálculos: não excluído, não subtarefa e não descartado (descarte = `motivo_descarte`
   * preenchido, 4.2/4.5). Arquivado NÃO tira o card (7.3): entregue e arquivado é o fim normal.
   */
  ativo: boolean
  /** Descartado nativo (P-1 = A); entregue e depois excluído não é descarte (O25(b) = B). */
  descartado: boolean
  /** Excluído e não entregue antes da exclusão (O25(b) = B): quem foi entregue e depois excluído continua nos cálculos. */
  excluido: boolean
  /**
   * Arquivado sem ter sido entregue e sem `motivo_descarte` (decisão P1): não conta como trabalho
   * aberto, mas continua na base e é contado à parte (higiene, T6.4). Nunca é tratado como descartado.
   */
  arquivadoSemDesfecho: boolean
  entrada: number
  compromisso: number | null
  /**
   * Pedido 110, L6 (Q-10 refeita): instante da primeira transição real para coluna de papel `compromisso` do quadro do card. `null` = nunca passou por ela
   * (sem recurso à primeira coluna de trabalho, que é do `compromisso` acima). Só o E6 lê.
   */
  entradaCompromisso: number | null
  /** Pedido 113, E18.51: primeira saída do backlog (`dim_card.saiu_backlog_em`). Só o O9 e o EI_FL1 leem, pelo relógio Equipe. */
  saidaBacklog: number | null
  inicio: number | null
  /** Entrega vigente: null se o card não está entregue agora (inclui reabertos). */
  entrega: number | null
  segmentos: Segmento[]
  /** Tempo de ciclo em horas úteis (P10: o intervalo entregue não conta). Só se entregue. */
  cicloHU: number | null
  ultimaTransicao: number | null
  colunaAtual: string | null
  papelAtual: DimColuna['papel'] | null
  tipoColunaAtual: 'fila' | 'execucao' | null
  bloqueioAberto: FatoBloqueio | null
  projetoId: string | null
  frenteId: string | null
}

export interface IndiceBM {
  base: BaseBM
  cal: Calendario
  porId: Map<string, DimCard>
  marcos: MarcosCard[]
  marcosPorId: Map<string, MarcosCard>
  transicoesPorCard: Map<string, FatoTransicao[]>
  bloqueiosPorCard: Map<string, FatoBloqueio[]>
  filhos: Map<string, string[]>
  /** Quadro -> slug do setor (só quadros com setor). */
  setorDoQuadro: Map<string, string>
  papelDe: (quadro: string, coluna: string) => DimColuna | undefined
}

export interface ContextoBM {
  idx: IndiceBM
  hoje: number
  hojeDia: number
  hojeIso: string
  cal: Calendario
  criterios: readonly VersaoCriterio[]
  /** Pedido 077: início do histórico carregado (ISO). Ausente = sem limite (mock e testes). Só as tendências leem. */
  historicoDesde?: string
}

const cache = new WeakMap<BaseBM, Map<string, IndiceBM>>()

function construir(base: BaseBM, cal: Calendario): IndiceBM {
  const porId = new Map(base.cards.map((c) => [c.card_id, c]))
  const transicoesPorCard = new Map<string, FatoTransicao[]>()
  for (const t of base.transicoes) {
    const l = transicoesPorCard.get(t.card_id)
    if (l) l.push(t)
    else transicoesPorCard.set(t.card_id, [t])
  }
  for (const [id, l] of transicoesPorCard)
    transicoesPorCard.set(
      id,
      ordenarNeutro(l, (t) => [t.timestamp, t.coluna_destino, t.coluna_origem ?? '']),
    )
  const bloqueiosPorCard = new Map<string, FatoBloqueio[]>()
  for (const b of base.bloqueios) {
    const l = bloqueiosPorCard.get(b.card_id)
    if (l) l.push(b)
    else bloqueiosPorCard.set(b.card_id, [b])
  }
  const filhos = new Map<string, string[]>()
  for (const c of base.cards) {
    if (c.card_pai) {
      const l = filhos.get(c.card_pai)
      if (l) l.push(c.card_id)
      else filhos.set(c.card_pai, [c.card_id])
    }
  }
  const setorDoQuadro = new Map((base.setores ?? []).map((x) => [x.quadro_id, slug(x.nome)]))
  // Dois níveis (quadro, coluna): sem concatenar chave de texto a cada consulta (quente nas varreduras).
  const colMap = new Map<string, Map<string, DimColuna>>()
  for (const c of base.colunas) {
    let doQuadro = colMap.get(c.quadro_id)
    if (!doQuadro) {
      doQuadro = new Map()
      colMap.set(c.quadro_id, doQuadro)
    }
    doQuadro.set(c.coluna, c)
  }
  const papelDe = (q: string, c: string) => colMap.get(q)?.get(c)

  // Projeto (K-731) = card do tipo Projeto no quadro do Gerente: a base só grava `granularidade = 'projeto'` nele; o card de outro tipo
  // fica sem granularidade (fora da amostra de projetos) e a subida só acha projeto se houver um na cadeia de pais.
  const raiz = (c: DimCard, g: Granularidade): string | null => {
    let atual: DimCard | undefined = c
    for (let i = 0; i < 4 && atual; i++) {
      if (atual.granularidade === g) return atual.card_id
      atual = atual.card_pai ? porId.get(atual.card_pai) : undefined
    }
    return null
  }

  const marcos = base.cards.map((card): MarcosCard => {
    const trs = transicoesPorCard.get(card.card_id) ?? []
    const segmentos: Segmento[] = []
    let aberto: Segmento | null = null
    let entregue = false
    // K-679 (P-K679-1 = 1a): instante em que o card entrou na entrega e ficou entregue; só muda se voltou a trabalho e entregou de novo.
    // K-844 (P-K679-1 = a): sair da entrega para coluna de fila (compromisso ou Aguardando revisão) também conta como voltar a trabalho (ramo `else if` abaixo).
    let entrouNaEntregaEm: number | null = null
    let ultima: DimColuna | undefined
    let entradaCompromisso: number | null = null
    for (const t of trs) {
      const def = papelDe(card.quadro_id, t.coluna_destino)
      ultima = def
      if (!def) continue
      if (
        entradaCompromisso === null &&
        ehColunaDeCompromisso({ papel: def.papel, eh_descarte: false })
      )
        entradaCompromisso = t.timestamp
      if (def.papel === 'entrega') {
        if (aberto) {
          aberto.fim = t.timestamp
          segmentos.push(aberto)
          aberto = null
        }
        if (!entregue) entrouNaEntregaEm = t.timestamp
        entregue = true
      } else if (
        def.tipo_coluna === 'execucao' &&
        (def.papel === 'trabalho' || def.papel === 'homologacao')
      ) {
        if (!aberto && (segmentos.length === 0 || entregue))
          aberto = { ini: t.timestamp, fim: null }
        entregue = false
      } else if (!aberto && entregue) {
        // Coluna de fila depois da entrega (K-844): o card deixou de estar entregue; a próxima entrada na entrega é a nova entrega.
        entregue = false
      }
    }
    if (aberto) segmentos.push(aberto)
    const entrega = entregue ? entrouNaEntregaEm : null
    const foiDescartado = descartado(card, entrega)
    // Excluído de verdade: excluído e não entregue antes (O25(b) = B: entregue e depois excluído segue nos cálculos).
    const excluido = card.excluido_em !== null && !entregueAntesDeExcluir(card, entrega)
    const ativo = !excluido && !card.eh_subtarefa && !foiDescartado
    const semDesfecho = arquivadoSemDesfecho(card, entrega)
    const emAndamento = segmentos.length > 0 && segmentos[segmentos.length - 1]?.fim === null
    const cicloHU =
      entrega !== null && !emAndamento
        ? segmentos.reduce((s, g) => s + horasUteisEntre(g.ini, g.fim as number, cal), 0)
        : null
    const blq = bloqueiosPorCard.get(card.card_id)?.find((b) => b.fim === null) ?? null
    return {
      card,
      slugEquipe: slug(card.equipe),
      slugSistema: slug(card.sistema),
      slugTipo: slug(card.tipo),
      slugSetor: setorDoQuadro.get(card.quadro_id) ?? '',
      ativo,
      descartado: foiDescartado,
      excluido,
      arquivadoSemDesfecho: semDesfecho,
      entrada: card.criado_em,
      compromisso: card.comprometido_em,
      entradaCompromisso,
      saidaBacklog: card.saiu_backlog_em,
      inicio: card.iniciado_em,
      entrega,
      segmentos,
      cicloHU,
      ultimaTransicao: trs[trs.length - 1]?.timestamp ?? null,
      colunaAtual: card.coluna_atual,
      papelAtual: ultima?.papel ?? null,
      tipoColunaAtual: ultima?.tipo_coluna ?? null,
      bloqueioAberto: blq,
      projetoId: raiz(card, 'projeto'),
      frenteId: raiz(card, 'frente'),
    }
  })
  return {
    base,
    cal,
    porId,
    marcos,
    marcosPorId: new Map(marcos.map((m) => [m.card.card_id, m])),
    transicoesPorCard,
    bloqueiosPorCard,
    filhos,
    setorDoQuadro,
    papelDe,
  }
}

export function indexarBM(base: BaseBM, cal: Calendario): IndiceBM {
  const chave = `${cal.modo}|${cal.offsetMinutos}|${cal.horasPorDia}|${JSON.stringify(cal.turnos)}|${ordenarNeutro([...cal.feriados], (x) => [x]).join(',')}`
  let m = cache.get(base)
  if (!m) {
    m = new Map()
    cache.set(base, m)
  }
  let idx = m.get(chave)
  if (!idx) {
    idx = construir(base, cal)
    m.set(chave, idx)
  }
  return idx
}

/** `hoje`: instante ISO com fuso (data de corte). Sempre parâmetro, nunca o relógio do sistema. */
export function criarContextoBM(base: BaseBM, hoje: string, cal: Calendario): ContextoBM {
  const ms = instanteDeIso(hoje, cal)
  const dia = diaLocal(ms, cal)
  return {
    idx: indexarBM(base, cal),
    hoje: ms,
    hojeDia: dia,
    hojeIso: isoDeDia(dia),
    cal,
    criterios: base.config.criterios,
  }
}

export const EH_BUG: readonly TipoCard[] = ['Bug interno', 'Defeito em produção']
