import type { ResultadoO7 } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal, isoDeDia, somarMeses } from '../core/calendario'
import { mesesEntre } from '../core/series'
import { baseAmostral, criterios, periodoDe, selecionar, tiposDoContexto } from './comum'
import type { ContextoBM } from './indice'
import { ordenarNeutro } from '../core/ordenar'

/** Tolerância (fração da entrada) abaixo da qual o saldo é considerado estável. Provisória. */
const TOLERANCIA_ESTAVEL = 0.1
const MESES_MINIMOS = 6

type LinhaTipoO7 = ResultadoO7['porTipo'][number]

/**
 * K-872 L1 (regra do K-797): a meta do O7 é mensal. Mês fechado = nenhum tipo em andamento nesse mês; cumprido quando
 * saída >= entrada em todos os tipos (empate cumpre); mês em andamento não é avaliado (`cumprida` nulo). Os meses são a
 * união dos meses dos tipos mostrados, em ordem. Nada é somado sobre o período.
 */
export function metaMensalDe(porTipo: LinhaTipoO7[]): NonNullable<ResultadoO7['metaMensal']> {
  const chaves = ordenarNeutro(
    [...new Set(porTipo.flatMap((t) => t.meses.map((m) => m.mes)))],
    (c) => [c],
  )
  const meses = chaves.map((mes) => {
    const dosTipos = porTipo.map((t) => ({ tipo: t.tipo, m: t.meses.find((x) => x.mes === mes) }))
    const emAndamento = dosTipos.some((x) => x.m?.emAndamento === true)
    const tiposEmFalta = dosTipos.filter((x) => x.m && x.m.entrada > x.m.saida).map((x) => x.tipo)
    return {
      mes,
      emAndamento,
      cumprida: emAndamento ? null : tiposEmFalta.length === 0,
      tiposEmFalta,
    }
  })
  const fechados = meses.filter((m) => !m.emAndamento)
  return {
    mesesFechados: fechados.length,
    mesesCumpridos: fechados.filter((m) => m.cumprida === true).length,
    tiposEmFaltaNosFechados: [...new Set(fechados.flatMap((m) => m.tiposEmFalta))],
    meses,
  }
}

/** O7: entrada x saída por tipo e mês, saldo do período e acumulado. Contagens, sem mínimo de 20. */
export function calcularO7(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO7 {
  const periodoEscolhido = periodoDe(ctx, f)
  // o cartão usa o maior entre o período e 6 meses
  const inicioMin = somarMeses(diaDeIso(periodoEscolhido.fim), -MESES_MINIMOS) + 1
  const inicioDia = Math.min(diaDeIso(periodoEscolhido.inicio), inicioMin)
  const periodo = { inicio: isoDeDia(inicioDia), fim: periodoEscolhido.fim }
  const meses = mesesEntre(inicioDia, diaDeIso(periodo.fim), ctx.hojeDia)
  const cards = selecionar(ctx, f, 'story', { incluirInativos: true }).filter(
    (m) => !m.card.eh_subtarefa && !m.excluido,
  )
  // F4: saldo acumulado = chegadas - saídas dentro do período filtrado (inclui a semana parcial do início, sem dias após o fim).
  const iniDia = diaDeIso(periodoEscolhido.inicio)
  const fimDia = diaDeIso(periodoEscolhido.fim)
  const dentro = (d: number) => d >= iniDia && d <= fimDia
  const ultimos3 = new Set(meses.slice(-3).map((m) => m.chave))

  let entrou = 0
  let saiu = 0
  const porTipoBruto = tiposDoContexto(ctx)
    .map((tipo) => {
      const dele = cards.filter((m) => m.card.tipo === tipo)
      let acum = 0
      let acumTri = 0
      const linhas = meses.map((b) => {
        const entrada = dele.filter((m) => {
          const d = diaLocal(m.entrada, ctx.cal)
          return d >= b.inicioDia && d <= b.fimDia
        }).length
        const saida = dele.filter((m) => {
          if (m.entrega === null) return false
          const d = diaLocal(m.entrega, ctx.cal)
          return d >= b.inicioDia && d <= b.fimDia
        }).length
        acum += entrada - saida
        if (ultimos3.has(b.chave)) acumTri += entrada - saida
        return { mes: b.chave, emAndamento: b.emAndamento, entrada, saida, saldoAcumulado: acum }
      })
      const e = linhas.reduce((s, l) => s + l.entrada, 0)
      const s = linhas.reduce((x, l) => x + l.saida, 0)
      entrou += e
      saiu += s
      const saldo = e - s
      const saldoAcumulado =
        dele.filter((m) => dentro(diaLocal(m.entrada, ctx.cal))).length -
        dele.filter((m) => m.entrega !== null && dentro(diaLocal(m.entrega, ctx.cal))).length
      const situacao: 'cresce' | 'estavel' | 'diminui' =
        saldo > Math.max(1, e * TOLERANCIA_ESTAVEL)
          ? 'cresce'
          : saldo < -Math.max(1, e * TOLERANCIA_ESTAVEL)
            ? 'diminui'
            : 'estavel'
      return {
        tipo,
        entrou: e,
        saiu: s,
        saldoPeriodo: saldo,
        saldoAcumulado,
        situacao,
        // K-768: o sinal vale para todos os meses mostrados (os mesmos de `meses`), igual ao T4.
        entradaAcimaDaSaidaNosMeses: saldo > 0,
        // Obsoleto: só os 3 últimos meses; mantido com o mesmo valor para o front fixado na versão anterior.
        entradaAcimaDaSaidaNoTrimestre: acumTri > 0,
        meses: linhas,
      }
    })
    .filter((t) => t.entrou > 0 || t.saiu > 0)
  const porTipo = ordenarNeutro(porTipoBruto, (t) => [-t.saldoAcumulado, t.tipo])
  const metaMensal = metaMensalDe(porTipo)

  return {
    base: baseAmostral(entrou, 'cards que entraram', periodo, {
      n: saiu,
      unidade: 'cards que saíram',
    }),
    criterios: criterios('O7', periodo, periodo, ctx),
    mesesExibidos: meses.length,
    totais: { entrou, saiu },
    metaMensal,
    porTipo,
  }
}
