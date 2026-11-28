import type { ResultadoEI } from '@metricas-dspd/contratos'
import { type Granularidade, type MetricaId } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { slug } from '../slug'
import { diaDeIso, diaLocal, horasUteisEntre } from '../core/calendario'
import {
  estatisticaEspera,
  pontoEspera,
  pontoEsperaAmostraPequena,
  type ParVisoes,
} from '../core/espera'
import { JANELA_POR_GRANULARIDADE, janelaMovelDia } from '../core/janela'
import { mesesEntre } from '../core/series'
import {
  baseAmostral,
  criterios,
  du,
  ehDemanda,
  janelaPercentis,
  periodoDe,
  selecionar,
  tiposPresentes,
} from './comum'
import type { ContextoBM, MarcosCard } from './indice'
import { concluidosDeProjeto } from './e1'
import { relogiosDe } from './relogios'

export type NivelBM = 'FL1' | 'FL2' | 'FL3'
const CFG: Record<
  NivelBM,
  { g: Granularidade; id: MetricaId; gran: 'demanda' | 'frente' | 'projeto' }
> = {
  FL1: { g: 'story', id: 'EI_FL1', gran: 'demanda' },
  FL2: { g: 'frente', id: 'EI_FL2', gran: 'frente' },
  FL3: { g: 'projeto', id: 'EI_FL3', gran: 'projeto' },
}

/** Visão do cliente e visão do time do mesmo item (provisório, pergunta 1). Dias úteis. */
function visoes(
  ctx: ContextoBM,
  nivel: NivelBM,
  m: MarcosCard,
): { cliente: number; time: number } | null {
  if (m.entrega === null) return null
  if (nivel === 'FL1') {
    const r = relogiosDe(ctx, m)
    return r ? { cliente: r.cliente, time: r.equipe } : null
  }
  const ini = nivel === 'FL2' ? m.compromisso : m.inicio
  if (ini === null) return null
  return {
    cliente: du(ctx, horasUteisEntre(m.entrada, m.entrega, ctx.cal)),
    time: du(ctx, horasUteisEntre(ini, m.entrega, ctx.cal)),
  }
}

interface ItemEI {
  tipo: MarcosCard['card']['tipo']
  dia: number
  v: ParVisoes
}

/**
 * Espera invisível = (cliente - time) / cliente sobre as MEDIANAS dos mesmos itens e da mesma janela.
 * Segmentação (briefing 4.2): FL1 calcula UMA estatística e UMA série por tipo de demanda, nunca uma
 * mediana que mistura tipos. FL2 e FL3 têm um único segmento (a granularidade já é o segmento).
 * Se o segmento tiver menos de 20 itens, nenhuma das duas visões é publicada.
 */
export function calcularEIBM(ctx: ContextoBM, f: FiltrosFluxo, nivel: NivelBM): ResultadoEI {
  const { g, id, gran } = CFG[nivel]
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f, g)
  const espec = JANELA_POR_GRANULARIDADE[g]
  // K-740 (P-118-C = 1a): no FL3 os projetos são os concluídos do E1 (fonte única, já sem equipe e sem setor); FL1 e FL2 seguem pela seleção do nível.
  // Frente e projeto não têm time (K-671, decisão P-K671-1 = 1a): equipe e setor não atuam no FL2 nem no FL3.
  const cards =
    nivel === 'FL3'
      ? concluidosDeProjeto(ctx, f).map((i) => i.m)
      : selecionar(ctx, f, g, {
          semTipo: true,
          semEquipe: nivel !== 'FL1',
          semSetor: nivel !== 'FL1',
          // K-671 (decisão do dono de 2026-11-28): o sistema não atua no FL2 (frente e projeto não têm sistema mapeado); no FL1 segue.
          semSistema: nivel === 'FL2',
        }).filter((m) => (g === 'story' ? ehDemanda(m) : true))
  const itens: ItemEI[] = []
  for (const m of cards) {
    const v = visoes(ctx, nivel, m)
    if (v)
      itens.push({
        tipo: m.card.tipo,
        dia: diaLocal(m.entrega as number, ctx.cal),
        v,
      })
  }
  const jIni = diaDeIso(janela.inicio)
  const jFim = diaDeIso(janela.fim)
  const meses = mesesEntre(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.hojeDia)

  const montar = (chave: string | null, rotulo: string | null, doSegmento: readonly ItemEI[]) => {
    const naJanela = doSegmento.filter((x) => x.dia >= jIni && x.dia <= jFim)
    return {
      chave,
      rotulo,
      n: naJanela.length,
      estatistica: estatisticaEspera(
        naJanela.map((x) => x.v),
        janela,
      ),
      serie: meses.map((b) => {
        const j = janelaMovelDia(Math.min(b.fimDia, ctx.hojeDia), espec)
        const a = diaDeIso(j.inicio)
        const z = diaDeIso(j.fim)
        const itensDoMes = doSegmento.filter((x) => x.dia >= a && x.dia <= z).map((x) => x.v)
        // De 1 a 19 itens: as medianas saem no irmão `medianasAmostraPequena`, com `n` (decisão 11a, ADR 0039).
        const pequena = pontoEsperaAmostraPequena(itensDoMes)
        return {
          mes: b.chave,
          ...pontoEspera(itensDoMes),
          ...(pequena === undefined ? {} : { medianasAmostraPequena: pequena }),
        }
      }),
    }
  }

  // FL1: tipos de demanda (sem "Bug interno", que não é demanda entregável). FL3: segmento único com todos os
  // projetos (Q-5, pedido 110 L3). FL2: frentes não têm tipo, um único segmento.
  const segmentoPor =
    nivel === 'FL2' ? null : nivel === 'FL3' ? ('todos' as const) : ('tipo' as const)
  const tiposDoNivel = tiposPresentes(cards.map((m) => m.card.tipo)).filter(
    (t) => nivel !== 'FL1' || t !== 'Bug interno',
  )
  const segmentos =
    nivel === 'FL2'
      ? [montar(null, null, itens)]
      : nivel === 'FL3'
        ? [montar('todos', 'Todos os projetos', itens)]
        : tiposDoNivel.map((t) =>
            montar(
              slug(t),
              t,
              itens.filter((x) => x.tipo === t),
            ),
          )
  return {
    base: baseAmostral(
      segmentos.reduce((s, x) => s + x.n, 0),
      nivel === 'FL1' ? 'demandas' : nivel === 'FL2' ? 'frentes' : 'projetos',
      janela,
    ),
    criterios: criterios(id, periodo, janela, ctx),
    nivel,
    fonte: 'BusinessMap',
    granularidade: gran,
    unidade: 'dias-uteis',
    janelaPercentis: janela,
    segmentoPor,
    segmentos,
  }
}
