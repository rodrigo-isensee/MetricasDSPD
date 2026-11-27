import type { ResultadoO1 } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diasUteisNoIntervalo, fimDoExpediente, isoDeDia } from '../core/calendario'
import { statusMetaAmostraPequena, taxa } from '../core/estatistica'
import { slug } from '../slug'
import {
  baseAmostral,
  colunasDaEquipe,
  criterios,
  equipesDoRecorte,
  periodoDe,
  selecionar,
} from './comum'
import { estadoEm } from './estado'
import { varreduraPorColuna } from './varredura'
import type { ContextoBM } from './indice'

/** Decisão 12a: itens de WIP por pessoa quando o time não tem limite no BusinessMap. */
const LIMITE_POR_PESSOA = 2

/** O1: WIP e aderência ao limite. Fila e bloqueados contam como WIP. */
export function calcularO1(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO1 {
  const periodo = periodoDe(ctx, f)
  const cards = selecionar(ctx, f, 'story', { incluirInativos: true }).filter(
    (m) => !m.card.eh_subtarefa && !m.excluido,
  )
  const equipesSel =
    f.equipe.length === 0
      ? equipesDoRecorte(ctx, f)
      : equipesDoRecorte(ctx, f).filter((e) => f.equipe.includes(slug(e.nome)))
  const cfg = ctx.idx.base.config
  // Decisões 12a e 20a: limite do time = soma dos limit das colunas no BusinessMap; sem limite lá, 2 itens por pessoa (pessoas que lançaram horas nas últimas 4 semanas).
  // O limite de vários times é a soma dos limites de cada um, e só existe quando TODOS os times do recorte têm limite: somar só os que têm limite (ex.: 13 de 48 times)
  // compararia o WIP de todos com o limite de poucos. Faltando um, não há limite (0 = sem limite) e a aderência não é publicada.
  const limiteDoTime = (nome: string): number | null => {
    const bm = cfg.limite_wip_fluxo[nome] ?? 0
    if (bm > 0) return bm
    const pessoas = cfg.pessoas_por_time?.[nome]
    return pessoas !== undefined && pessoas > 0 ? LIMITE_POR_PESSOA * pessoas : null
  }
  let limite: number
  let semLimite: boolean
  if (cfg.limite_wip_por_coluna === true) {
    const limites = equipesSel.map((e) => limiteDoTime(e.nome))
    const completo = limites.length > 0 && limites.every((l) => l !== null)
    limite = completo ? limites.reduce<number>((s, l) => s + l, 0) : 0
    // H-12: 0 = sem limite; o WIP aparece sem aderência.
    semLimite = limite === 0
  } else {
    // Base semeada (sem a marca): a regra de sempre, limite do fluxo por equipe.
    limite = equipesSel.reduce((s, e) => s + (cfg.limite_wip_fluxo[e.nome] ?? 0), 0)
    semLimite = false
  }

  // K-737 e A3 da segurança: time do recorte sem limite no BusinessMap e com menos pessoas que o piso: sem limite calculado, com aviso. Time ausente da contagem
  // (0 pessoas com horas em 28 dias) conta como 0 e recebe o mesmo aviso, para o aviso não separar "0" de "1". Só quando a contagem existe (`pessoas_por_time` definido).
  const piso = cfg.piso_pessoas_por_time
  // K-754 (A2 = a): com a fonte de horas vazia (`horas_sem_fonte`), o time sem limite no BusinessMap é "sem informação", nunca 0 pessoas: sai do aviso de piso e vai para `semFonteHoras`.
  const semLimiteNoBm =
    cfg.limite_wip_por_coluna === true && cfg.pessoas_por_time !== undefined && piso !== undefined
      ? equipesSel.map((e) => e.nome).filter((n) => (cfg.limite_wip_fluxo[n] ?? 0) <= 0)
      : []
  const horasSemFonte = cfg.horas_sem_fonte === true
  const semFonteHoras = horasSemFonte ? semLimiteNoBm : []
  const abaixoDoPiso = horasSemFonte
    ? []
    : semLimiteNoBm.filter((n) => (cfg.pessoas_por_time?.[n] ?? 0) < (piso as number))

  const dias = diasUteisNoIntervalo(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.cal)
  const {
    total: { wip, bloqueados: bloq },
  } = varreduraPorColuna(
    ctx,
    f,
    null,
    dias.map((d) => Math.min(ctx.hoje, fimDoExpediente(d, ctx.cal))),
  )
  const out = dias.map((d, i) => ({
    data: isoDeDia(d),
    wip: wip[i] as number,
    bloqueados: bloq[i] as number,
    limite,
    // H-12: limite 0 = coluna(s) sem limite no quadro; o WIP aparece sem limite e nunca fica "acima".
    acimaDoLimite: !semLimite && (wip[i] as number) > limite,
  }))

  // retrato de hoje (referência = fim do período)
  const tRef = Math.min(ctx.hoje, fimDoExpediente(diaDeIso(periodo.fim), ctx.cal))
  const naRef = cards.map((m) => ({ m, e: estadoEm(ctx, m, tRef) })).filter((x) => x.e.emWip)
  const total = naRef.length
  const bloqueados = naRef.filter((x) => x.e.bloqueioAberto).length

  let porColuna: ResultadoO1['porColuna'] = null
  if (f.equipe.length === 1) {
    const eq = equipesSel[0]
    if (eq) {
      porColuna = colunasDaEquipe(ctx, eq.nome).map((c) => {
        const aqui = naRef.filter((x) => x.e.coluna === c.coluna)
        return {
          coluna: c.coluna,
          tipoColuna: c.tipo_coluna,
          itens: aqui.length,
          bloqueados: aqui.filter((x) => x.e.bloqueioAberto).length,
          limite: c.limite_wip,
        }
      })
    }
  }
  const porTipoColuna = (['fila', 'execucao'] as const).map((tc) => {
    const aqui = naRef.filter((x) => x.e.tipoColuna === tc)
    return {
      tipoColuna: tc,
      itens: aqui.length,
      bloqueados: aqui.filter((x) => x.e.bloqueioAberto).length,
    }
  })

  const dentro = out.filter((s) => !s.acimaDoLimite).length
  // Sem limite configurado não há o que aderir: a taxa não é publicada (n = 0 fica abaixo do mínimo).
  const diasDentroDoLimite = semLimite ? taxa(0, 0) : taxa(dentro, out.length)
  return {
    // Base = dias úteis do período (denominador da taxa); complemento = itens em progresso hoje (spec 4.O1).
    base: baseAmostral(out.length, 'dias úteis', periodo, {
      n: total,
      unidade: 'itens em progresso hoje',
    }),
    criterios: criterios('O1', periodo, periodo, ctx),
    hoje: { total, limite, bloqueados, acimaDoLimite: semLimite ? 0 : Math.max(0, total - limite) },
    porColuna,
    porTipoColuna,
    equipesConsideradas: equipesSel.length,
    serie: out,
    diasDentroDoLimite,
    statusMeta:
      !semLimite && diasDentroDoLimite.status === 'ok'
        ? diasDentroDoLimite.pct >= 90
          ? 'dentro'
          : 'fora'
        : 'sem-referencia',
    ...(semLimite ? { semLimite: true as const } : {}),
    ...(abaixoDoPiso.length > 0
      ? { avisoPisoTime: { piso: piso as number, times: abaixoDoPiso } }
      : {}),
    ...(semFonteHoras.length > 0 ? { semFonteHoras: { times: semFonteHoras } } : {}),
    ...statusMetaAmostraPequena(
      diasDentroDoLimite.n,
      semLimite ? null : diasDentroDoLimite.pct,
      (v) => v >= 90,
    ),
  }
}
