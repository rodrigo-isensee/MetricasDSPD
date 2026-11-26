import type { FiltrosFluxo, MotivoBloqueio, ResultadoT12 } from '@metricas-dspd/contratos'
import { taxa } from '../core/estatistica'
import { ordenarNeutro } from '../core/ordenar'
import { baseAmostral, criterios, dentro, ehDemanda, periodoDe, selecionar } from './comum'
import type { ContextoBM, MarcosCard } from './indice'

/**
 * Motivos do bloqueio que contam como "ida e volta" na entrada (D-8 = A). O motivo do briefing ("Falta de informação no chamado") deixou de existir
 * na decisão B do dono (2026-11-16, pedido 105 E7.184) e nenhum dos 11 motivos do BusinessMap é equivalente: decisão do dono Q-4 (2026-11-20), o conjunto segue vazio.
 * Vazio por decisão: o critério (a) não conta nenhum bloqueio (nada é inferido) e só o (b) vale. Os testes do mecanismo (a) passam o motivo de teste por parâmetro.
 */
export const MOTIVOS_IDA_E_VOLTA: ReadonlySet<MotivoBloqueio> = new Set<MotivoBloqueio>()

/**
 * D-8 = A, os dois critérios com OU (o card que tem os dois conta uma vez só):
 * (a) bloqueio com o motivo de ida e volta (hoje indefinido, ver `MOTIVOS_IDA_E_VOLTA`) que começou antes do início (ou o card nunca iniciou);
 * (b) retorno da coluna de papel `compromisso` para qualquer coluna anterior ao compromisso do mesmo quadro (Q-4, 2026-11-20): ordem menor que a menor ordem
 * de coluna de compromisso do quadro. A volta de uma coluna de trabalho para o backlog não conta.
 */
const menorOrdemCompromisso = new WeakMap<ContextoBM['idx'], Map<string, number>>()

/** Menor ordem entre as colunas de papel `compromisso` do quadro (memoizada por índice); `undefined` = quadro sem coluna de compromisso. */
function ordemDoCompromisso(ctx: ContextoBM, quadro: string): number | undefined {
  let mapa = menorOrdemCompromisso.get(ctx.idx)
  if (!mapa) {
    mapa = new Map()
    for (const c of ctx.idx.base.colunas) {
      if (c.papel !== 'compromisso') continue
      const atual = mapa.get(c.quadro_id)
      if (atual === undefined || c.ordem < atual) mapa.set(c.quadro_id, c.ordem)
    }
    menorOrdemCompromisso.set(ctx.idx, mapa)
  }
  return mapa.get(quadro)
}

export function teveIdaEVolta(
  ctx: ContextoBM,
  m: MarcosCard,
  motivos: ReadonlySet<MotivoBloqueio> = MOTIVOS_IDA_E_VOLTA,
): boolean {
  const id = m.card.card_id
  const porBloqueio = (ctx.idx.bloqueiosPorCard.get(id) ?? []).some(
    (b) =>
      b.motivo !== 'não classificado' &&
      motivos.has(b.motivo) &&
      (m.inicio === null || b.inicio < m.inicio),
  )
  if (porBloqueio) return true
  const quadro = m.card.quadro_id
  const limite = ordemDoCompromisso(ctx, quadro)
  return (ctx.idx.transicoesPorCard.get(id) ?? []).some((t) => {
    if (t.coluna_origem === null || limite === undefined) return false
    const destino = ctx.idx.papelDe(quadro, t.coluna_destino)
    return (
      ctx.idx.papelDe(quadro, t.coluna_origem)?.papel === 'compromisso' &&
      destino !== undefined &&
      destino.ordem < limite
    )
  })
}

/**
 * T12: qualidade da entrada por área solicitante. Demandas (story que não é bug interno) criadas no período;
 * por área, k com ida e volta de n demandas, em ordem de volume (neutra, nunca por pior desempenho: CA-11).
 * O percentual só sai com n >= 20 (total e por área; abaixo, "k de n"), pela biblioteca. A linha é a área
 * solicitante (dimensão permitida), nunca a equipe do DSPD nem pessoa.
 */
/** Card sem área solicitante: linha à parte, contada, nunca inferida (Q-4). */
export const AREA_NAO_INFORMADA = 'Área não informada'

/** Nota só quando há demanda sem área: `-todas` se a linha "Área não informada" é a única, `-parte` se há área em outras. */
function notaDeArea(porArea: ReadonlyMap<string, unknown>): Pick<ResultadoT12, 'notas'> {
  if (!porArea.has(AREA_NAO_INFORMADA)) return {}
  return {
    notas: [
      porArea.size === 1
        ? ('t12-area-nao-informada-todas' as const)
        : ('t12-area-nao-informada-parte' as const),
    ],
  }
}

export function calcularT12(
  ctx: ContextoBM,
  f: FiltrosFluxo,
  motivos: ReadonlySet<MotivoBloqueio> = MOTIVOS_IDA_E_VOLTA,
): ResultadoT12 {
  const periodo = periodoDe(ctx, f)
  const itens = selecionar(ctx, f, 'story')
    .filter(ehDemanda)
    .filter((m) => dentro(ctx, m.card.criado_em, periodo))
    .map((m) => ({
      area: m.card.area_solicitante.trim() === '' ? AREA_NAO_INFORMADA : m.card.area_solicitante,
      ida: teveIdaEVolta(ctx, m, motivos),
    }))
  const porArea = new Map<string, { k: number; n: number }>()
  for (const i of itens) {
    const a = porArea.get(i.area) ?? { k: 0, n: 0 }
    a.n++
    if (i.ida) a.k++
    porArea.set(i.area, a)
  }
  // A linha "Área não informada" fica sempre por último (à parte), as demais por volume.
  const areas = ordenarNeutro([...porArea], ([area, v]) => [
    area === AREA_NAO_INFORMADA ? 1 : 0,
    -v.n,
    area,
  ]).map(([area, v]) => ({
    area,
    taxa: taxa(v.k, v.n),
  }))
  return {
    base: baseAmostral(itens.length, 'demandas criadas', periodo),
    criterios: criterios('T12', periodo, periodo, ctx),
    total: taxa(itens.filter((i) => i.ida).length, itens.length),
    areas,
    ...notaDeArea(porArea),
  }
}
