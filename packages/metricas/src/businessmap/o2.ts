import type { ResultadoO2 } from '@metricas-dspd/contratos'
import { type Estatistica, type Percentis, type TipoCard } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, horasUteisEntre, fimDoExpediente } from '../core/calendario'
import { LIMITE_PARADO_DIAS_UTEIS } from '../core/criterios'
import { percentis, taxa } from '../core/estatistica'
import { minimo } from '../core/extremos'
import { situacaoDoItem } from './situacao-idade'
import { slug } from '../slug'
import { amostraBM } from './amostra'
import {
  baseAmostral,
  colunasDaEquipe,
  criterios,
  dentro,
  du,
  equipesDoRecorte,
  janelaPercentis,
  periodoDe,
  r2,
  selecionar,
  tiposDoContexto,
} from './comum'
import { estadoEm, idadeHUEm } from './estado'
import type { ContextoBM } from './indice'
import { ordenarNeutro } from '../core/ordenar'

/** O2: idade do trabalho em progresso, comparada aos percentis do próprio tipo. */
export function calcularO2(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO2 {
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f, 'story')
  const t = Math.min(ctx.hoje, fimDoExpediente(diaDeIso(periodo.fim), ctx.cal))
  const cards = selecionar(ctx, f, 'story')

  const referenciaPorTipo = new Map<TipoCard, Estatistica<Percentis>>()
  let concluidos = 0
  for (const tipo of tiposDoContexto(ctx)) {
    const vals = cards
      .filter((m) => m.card.tipo === tipo && m.cicloHU !== null && dentro(ctx, m.entrega, janela))
      .map((m) => du(ctx, m.cicloHU as number))
    concluidos += vals.length
    referenciaPorTipo.set(tipo, percentis(amostraBM('story', vals, janela)))
  }

  const umaEquipe = f.equipe.length === 1
  const aberto = cards.map((m) => ({ m, e: estadoEm(ctx, m, t) })).filter((x) => x.e.emWip)

  let etapas: string[] = ['Fila', 'Execução']
  if (umaEquipe) {
    const eq = equipesDoRecorte(ctx, f).find((e) => slug(e.nome) === f.equipe[0])
    if (eq) {
      etapas = colunasDaEquipe(ctx, eq.nome).map((c) => c.coluna)
    }
  }

  const itens = ordenarNeutro(aberto, ({ m }) => [m.card.card_id]).map(({ m, e }) => {
    const idade = du(ctx, idadeHUEm(ctx, m, t))
    const ref = referenciaPorTipo.get(m.card.tipo) as Estatistica<Percentis>
    const sit = situacaoDoItem(idade, ref)
    const semMover = du(ctx, horasUteisEntre(e.ultimaTransicao as number, t, ctx.cal))
    const motivo = e.bloqueioAberto?.motivo ?? null
    return {
      cardId: m.card.card_id,
      titulo: m.card.titulo,
      tipo: m.card.tipo,
      etapa: umaEquipe ? (e.coluna as string) : e.tipoColuna === 'fila' ? 'Fila' : 'Execução',
      idadeDiasUteis: r2(idade),
      semMoverHaDiasUteis: r2(semMover),
      ...sit,
      bloqueioMotivo: motivo,
    }
  })

  const tipos = tiposDoContexto(ctx)
    .map((tipo) => {
      const dele = itens.filter((i) => i.tipo === tipo)
      const ref = referenciaPorTipo.get(tipo) as Estatistica<Percentis>
      const acimaP95 = dele.filter((i) => i.situacao === 'acima-p95').length
      const acimaP85 = acimaP95 + dele.filter((i) => i.situacao === 'entre-p85-p95').length
      return { tipo, abertos: dele.length, acimaP85, acimaP95, referencia: ref }
    })
    .filter((x) => x.abertos > 0 || x.referencia.n > 0)

  // O23: "mover" é só mudar de coluna; tempo apontado nunca entra (7.1). Compara o valor já arredondado do item.
  const parados = itens.filter((i) => i.semMoverHaDiasUteis > LIMITE_PARADO_DIAS_UTEIS)

  const comAbertos = tipos.filter((x) => x.abertos > 0)
  const sugerido = ordenarNeutro(comAbertos, (x) => [-x.acimaP85, -x.abertos, x.tipo])[0]
  const acimaP95 = itens.filter((i) => i.situacao === 'acima-p95').length
  const algumaRef = tipos.some((x) => x.referencia.status === 'ok' && x.abertos > 0)
  // Sem nenhuma referência de 20 ou mais, o veredito da mesma regra sobre as referências de amostra pequena (n = a menor delas).
  const pequenas = itens.flatMap((i) =>
    i.situacaoAmostraPequena ? [i.situacaoAmostraPequena] : [],
  )
  const statusMetaPequena =
    algumaRef || pequenas.length === 0
      ? undefined
      : {
          n: minimo(pequenas.map((p) => p.n)),
          valor: pequenas.some((p) => p.valor === 'acima-p95')
            ? ('fora' as const)
            : ('dentro' as const),
        }
  return {
    base: baseAmostral(itens.length, 'itens abertos', janela, {
      n: concluidos,
      unidade: 'itens concluídos na janela',
    }),
    criterios: criterios('O2', periodo, janela, ctx),
    janelaPercentis: janela,
    etapas,
    agrupadoPorColuna: umaEquipe,
    tipos,
    tipoSugerido: sugerido ? sugerido.tipo : null,
    itens,
    acimaP95,
    parados: {
      limiteDiasUteis: LIMITE_PARADO_DIAS_UTEIS,
      taxa: taxa(parados.length, itens.length),
      porEtapa: etapas.map((etapa) => ({
        etapa,
        k: parados.filter((i) => i.etapa === etapa).length,
      })),
    },
    statusMeta: !algumaRef ? 'sem-referencia' : acimaP95 === 0 ? 'dentro' : 'fora',
    ...(statusMetaPequena ? { statusMetaAmostraPequena: statusMetaPequena } : {}),
  }
}
