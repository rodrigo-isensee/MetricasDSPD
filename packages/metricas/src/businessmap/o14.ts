import type { ResultadoO14, FiltrosFluxo, TipoCard } from '@metricas-dspd/contratos'
import { ORIGENS_DEMANDA_CAMPO49 } from '@metricas-dspd/contratos'
import type { OrigemDemandaCampo49 } from '@metricas-dspd/contratos'
import {
  baseAmostral,
  criterios,
  dentro,
  ehDemanda,
  periodoDe,
  selecionar,
  tiposPresentes,
} from './comum'
import type { ContextoBM, MarcosCard } from './indice'
import { ordenarNeutro } from '../core/ordenar'
import { amostraPequena, publicavel } from '../core/estatistica'

interface Linha {
  nome: string
  entregues: number
  criados: number
  porTipo: { tipo: TipoCard; entregues: number }[]
}

function agrupar(
  todos: readonly { m: MarcosCard; entregue: boolean; criado: boolean }[],
  chave: (m: MarcosCard) => string,
) {
  // Campo não preenchido (vazio): fica fora do ranking e é contado à parte (aviso de dado faltando), nunca vira um grupo "".
  const itens = todos.filter((i) => chave(i.m) !== '')
  const semCampo = todos.length - itens.length
  // Menos de 20 demandas entregues com o campo: não publica ranking (briefing 7.2), só a contagem do que faltou.
  const nEntregues = itens.filter((i) => i.entregue).length
  // De 1 a 19 o ranking sai no irmão `itensAmostraPequena`, com `n` (ADR 0039, L3a); `itens` segue vazio.
  if (!publicavel(nEntregues)) {
    return amostraPequena(nEntregues)
      ? { itens: [], semCampo, itensAmostraPequena: { n: nEntregues, valor: montar(itens, chave) } }
      : { itens: [], semCampo }
  }
  return { itens: montar(itens, chave), semCampo }
}

/** Uma linha por origem, ordenada (entregues, criados, nome); o campo tem 6 opções: todas cabem (sem "Demais"). */
function montar(
  itens: readonly { m: MarcosCard; entregue: boolean; criado: boolean }[],
  chave: (m: MarcosCard) => string,
): Linha[] {
  const mapa = new Map<string, (typeof itens)[number][]>()
  for (const i of itens) {
    const k = chave(i.m)
    const l = mapa.get(k)
    if (l) l.push(i)
    else mapa.set(k, [i])
  }
  const linha = (nome: string, xs: readonly (typeof itens)[number][]): Linha => ({
    nome,
    entregues: xs.filter((x) => x.entregue).length,
    criados: xs.filter((x) => x.criado).length,
    porTipo: tiposPresentes(xs.map((x) => x.m.card.tipo))
      .map((tipo) => ({
        tipo,
        entregues: xs.filter((x) => x.entregue && x.m.card.tipo === tipo).length,
      }))
      .filter((t) => t.entregues > 0),
  })
  const todas = ordenarNeutro(
    [...mapa].map(([nome, xs]) => linha(nome, xs)),
    (l) => [-l.entregues, -l.criados, l.nome],
  )
  return todas
}

/** Rótulo do domínio por opção do campo 49 (E2.398). */
const ROTULO_ORIGEM = Object.fromEntries(
  ORIGENS_DEMANDA_CAMPO49.map((o) => [o.codigo, o.rotulo]),
) as Record<OrigemDemandaCampo49, string>

/** O14: demandas pela Origem da demanda (campo 49, as 6 opções com o rótulo do domínio; nunca por pessoa). Sem origem informada fica contado à parte (`semCampo`), nunca inferido. */
export function calcularO14(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO14 {
  const periodo = periodoDe(ctx, f)
  const itens = selecionar(ctx, f, 'story', { semTipo: true })
    .filter(ehDemanda)
    .map((m) => ({
      m,
      entregue: dentro(ctx, m.entrega, periodo),
      criado: dentro(ctx, m.card.criado_em, periodo),
    }))
    .filter((i) => i.entregue || i.criado)
  return {
    base: baseAmostral(itens.filter((i) => i.entregue).length, 'demandas entregues', periodo, {
      n: itens.filter((i) => i.criado).length,
      unidade: 'demandas criadas',
    }),
    criterios: criterios('O14', periodo, periodo, ctx),
    porOrigem: agrupar(itens, (m) =>
      m.card.origem_campo49 === null ? '' : ROTULO_ORIGEM[m.card.origem_campo49],
    ),
  }
}
