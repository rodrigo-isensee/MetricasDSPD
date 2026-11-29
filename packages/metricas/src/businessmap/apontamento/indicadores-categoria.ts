/**
 * Pedido 119, L6 (K-902): indicadores do BusinessMap por categoria de investimento, só chamando as métricas que já existem (O4, O12) e a
 * função T2.5 de percentis. Só BusinessMap (nunca importa o Acelerato); só story (frente e projeto nunca entram no mesmo histograma);
 * nada de pessoa. A categoria do card vem de quem chama (`categoriaDe`, as regras do L4): este arquivo não decide categoria.
 */
import {
  CATEGORIA_CAPACIDADE,
  type FiltrosFluxo,
  type Intervalo,
  type Percentis,
  type ResultadoO12,
  type ResultadoO4,
} from '@metricas-dspd/contratos'
import { diaDeIso, fimDoExpediente } from '../../core/calendario'
import { amostraPequena, percentis, taxa } from '../../core/estatistica'
import { amostraBM } from '../amostra'
import { arquivadoAte } from '../descartado'
import { calcularE2 } from '../e2'
import { estadoEm } from '../estado'
import { janelaPercentis, periodoDe, selecionar } from '../comum'
import type { ContextoBM } from '../indice'
import type { DimCard } from '../modelo'
import { calcularO12 } from '../o12'
import { entreguesDe } from '../o3'
import { calcularO4 } from '../o4'

/** Categoria de investimento do card (as regras do L4); quem chama injeta, o pacote não lê regra nem arquivo. */
export type CategoriaDeCard = (card: DimCard) => string

export interface IndicadoresDaCategoria {
  categoria: string
  /** Entregas (O4) e prazos cumpridos (O12) da categoria, como as métricas devolvem. */
  entregas: ResultadoO4
  prazos: ResultadoO12
  /** Itens com `cicloHU` entregues na janela de percentis: base do ciclo e da amostra pequena. */
  n: number
  /** De 1 a 19 itens: o valor sai com o aviso e `n` (ADR 0039); nunca publicado como estatística firme. */
  amostraPequena: boolean
  aviso: string | null
  /** Tempo de ciclo em dias úteis, P50/85/95 pela função T2.5 (sem faixa de tamanho, P11); ausente sem item. */
  ciclo: Percentis | null
  /** Cards de Dívida técnica da categoria ainda abertos no fim do período (estoque). */
  estoqueDividaTecnica: number
}

/**
 * Fatia da capacidade entregue em Obrigação legal (E2, pela biblioteca), no período do filtro. Número separado do O12 do
 * Regulatório (decisão do dono, regulatório = b): nunca se junta a ele.
 */
export interface FatiaObrigacaoLegal {
  /** Itens entregues em Obrigação legal e total entregue no período (os `n` do E2). */
  n: number
  total: number
  /** Com 20 ou mais itens no total; abaixo disso `null` (ADR 0039). */
  pct: number | null
  /** De 1 a 19 itens: o valor sai com o aviso e o total, nunca como estatística firme. */
  amostraPequena: boolean
  aviso: string | null
  pctAmostraPequena?: { n: number; valor: number }
}

export interface IndicadoresCategoria {
  janela: Intervalo
  categorias: IndicadoresDaCategoria[]
  /** Regulatório no prazo: acordos da categoria `regulatorio` e quantos não venceram (do O12); `null` sem a categoria na lista. */
  regulatorioNoPrazo: { acordos: number; noPrazo: number } | null
  /** Segundo número do Regulatório (b): fatia da capacidade em Obrigação legal (E2), ao lado e separada do O12. */
  obrigacaoLegal: FatiaObrigacaoLegal
}

export const CATEGORIA_REGULATORIO = CATEGORIA_CAPACIDADE.regulatorio

/**
 * Contexto só com os cards da categoria: as métricas existentes leem por ele sem saber de categoria. Filtra `marcos` e
 * `marcosPorId` juntos (as duas visões dos mesmos cards, K-941). `porId` fica inteiro de propósito: é a dimensão de
 * busca do pai (projeto e frente de um card), e o pai de um card da categoria pode ser de outra; filtrá-lo mudaria o
 * resultado de quem resolve o projeto por ele (E2, T7).
 */
export const doRecorte = (ctx: ContextoBM, cat: string, de: CategoriaDeCard): ContextoBM => {
  const marcos = ctx.idx.marcos.filter((m) => de(m.card) === cat)
  return {
    ...ctx,
    idx: { ...ctx.idx, marcos, marcosPorId: new Map(marcos.map((m) => [m.card.card_id, m])) },
  }
}

export function calcularIndicadoresCategoria(
  ctx: ContextoBM,
  f: FiltrosFluxo,
  categoriaDe: CategoriaDeCard,
  categorias: readonly string[],
): IndicadoresCategoria {
  const janela = janelaPercentis(ctx, f, 'story')
  const ini = diaDeIso(janela.inicio)
  const fim = diaDeIso(janela.fim)
  const ref = Math.min(ctx.hoje, fimDoExpediente(diaDeIso(periodoDe(ctx, f).fim), ctx.cal))
  const lista = categorias.map((categoria): IndicadoresDaCategoria => {
    const c = doRecorte(ctx, categoria, categoriaDe)
    const itens = entreguesDe(c, selecionar(c, f, 'story')).filter(
      (e) => e.dia >= ini && e.dia <= fim,
    )
    const ciclo = percentis(
      amostraBM(
        'story',
        itens.map((e) => e.ciclo),
        janela,
      ),
    )
    const pequena = amostraPequena(itens.length)
    // Estoque (1a): criado até o dia, sem entrega e sem arquivamento até ele. Inclui os inativos (arquivado com motivo
    // depois do fim ainda conta) e lê o estado no instante `ref`, não o de hoje (reaberto depois do fim não conta).
    const abertos = selecionar(c, f, 'story', { semTipo: true, incluirInativos: true }).filter(
      (m) =>
        !m.card.eh_subtarefa &&
        !m.excluido &&
        m.card.tipo === 'Dívida técnica' &&
        m.card.criado_em <= ref &&
        estadoEm(ctx, m, ref).papel !== 'entrega' &&
        !arquivadoAte(m.card, ref),
    )
    return {
      categoria,
      entregas: calcularO4(c, f),
      prazos: calcularO12(c, f),
      n: itens.length,
      amostraPequena: pequena,
      aviso: pequena ? `Amostra pequena: ${itens.length} itens (menos de 20)` : null,
      ciclo: ciclo.valor ?? null,
      estoqueDividaTecnica: abertos.length,
    }
  })
  const e2 = calcularE2(ctx, f)
  const ol = e2.trimestres.reduce(
    (a, t) => ({
      n: a.n + (t.segmentos.find((x) => x.tipo === 'obrigacao-legal')?.n ?? 0),
      total: a.total + t.n,
    }),
    { n: 0, total: 0 },
  )
  const tx = taxa(ol.n, ol.total)
  const pequenaOL = amostraPequena(ol.total)
  const obrigacaoLegal: FatiaObrigacaoLegal = {
    ...ol,
    pct: tx.status === 'ok' ? tx.pct : null,
    amostraPequena: pequenaOL,
    aviso: pequenaOL ? `Amostra pequena: ${ol.total} itens (menos de 20)` : null,
    ...(pequenaOL && tx.pct !== undefined
      ? { pctAmostraPequena: { n: ol.total, valor: tx.pct } }
      : {}),
  }
  const reg = lista.find((i) => i.categoria === CATEGORIA_REGULATORIO)
  return {
    janela,
    categorias: lista,
    obrigacaoLegal,
    regulatorioNoPrazo: reg
      ? {
          acordos: reg.prazos.totais.acordos,
          noPrazo: reg.prazos.totais.acordos - reg.prazos.totais.vencidos,
        }
      : null,
  }
}
