import type { ResultadoT5 } from '@metricas-dspd/contratos'
import { ORIGENS_DEMANDA, type Intervalo, type OrigemDemanda } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal } from '../core/calendario'
import { amostraPequena, estatistica, publicavel } from '../core/estatistica'
import { somarMeses, isoDeDia } from '../core/calendario'
import { slug } from '../slug'
import { baseAmostral, criterios, ehDemanda, periodoDe, r2, selecionar } from './comum'
import type { ContextoBM, MarcosCard } from './indice'
import { ordenarNeutro } from '../core/ordenar'

function grupos(xs: readonly MarcosCard[], chave: (m: MarcosCard) => string, janela: Intervalo) {
  const nomes = ordenarNeutro([...new Set(xs.map(chave))], (n) => [n])
  const linhas = nomes.map((nome) => {
    const g = xs.filter((m) => chave(m) === nome)
    const falhas = g.filter((m) => m.card.origem_demanda !== null)
    const est = estatistica(g.length, janela, () => {
      const cont = new Map<OrigemDemanda, number>()
      for (const m of falhas) {
        const o = m.card.origem_demanda as OrigemDemanda
        cont.set(o, (cont.get(o) ?? 0) + 1)
      }
      const origens = [
        {
          origem: 'Demanda de valor' as const,
          n: g.length - falhas.length,
          pct: r2(((g.length - falhas.length) / g.length) * 100),
        },
        ...ORIGENS_DEMANDA.map((o) => ({
          origem: o,
          n: cont.get(o) ?? 0,
          pct: r2(((cont.get(o) ?? 0) / g.length) * 100),
        })),
      ]
      const maior = ordenarNeutro(ORIGENS_DEMANDA, (o) => [-(cont.get(o) ?? 0)])[0]
      return {
        pctFalha: r2((falhas.length / g.length) * 100),
        origens,
        origemMaior: falhas.length > 0 && maior ? maior : null,
      }
    })
    return { id: slug(nome), nome, n: g.length, estatistica: est }
  })
  return ordemNeutra(linhas)
}

/** Ordem neutra (spec L10): por volume decrescente, desempate pelo nome. Nunca pela parcela de falha. */
const ordemNeutra = <T extends { n: number; nome: string }>(xs: readonly T[]): T[] =>
  ordenarNeutro(xs, (x) => [-x.n, x.nome])

/** T5: demanda de falha por sistema e por área. Mostra sistemas e áreas, nunca pessoas ou equipes. */
export function calcularT5(ctx: ContextoBM, f: FiltrosFluxo): ResultadoT5 {
  const periodo = periodoDe(ctx, f)
  const todos = selecionar(ctx, f, 'story', { semSistema: true }).filter(ehDemanda)
  const noPeriodo = (j: Intervalo) =>
    todos.filter((m) => {
      const d = diaLocal(m.entrada, ctx.cal)
      return d >= diaDeIso(j.inicio) && d <= diaDeIso(j.fim)
    })
  const atual = noPeriodo(periodo)
  const porSistema = grupos(atual, (m) => m.card.sistema, periodo)
  const porArea = grupos(atual, (m) => m.card.area_solicitante, periodo)

  const anteriorJ: Intervalo = {
    inicio: isoDeDia(somarMeses(diaDeIso(periodo.inicio), -6)),
    fim: isoDeDia(somarMeses(diaDeIso(periodo.fim), -6)),
  }
  const ant = noPeriodo(anteriorJ)
  // Seleção separada da ordem de exibição: os 2 sistemas com maior parcela de falha, só para a variação. Entram os de amostra pequena
  // (1 a 19 itens, ADR 0039, 11a), que levam o valor nos irmãos `...AmostraPequena`.
  // Todo grupo tem ao menos 1 item (os nomes saem dos próprios itens), então `valor` existe sempre.
  const comPct = porSistema.map((g) => ({
    g,
    pct: (g.estatistica.valor as { pctFalha: number }).pctFalha,
  }))
  const piores = ordenarNeutro(comPct, (x) => [-x.pct, -x.g.n, x.g.nome]).slice(0, 2)
  const variacaoSemestre = piores.map(({ g, pct: atualPct }) => {
    const doAnt = ant.filter((m) => m.card.sistema === g.nome)
    const pctAnt =
      doAnt.length === 0
        ? null
        : r2((doAnt.filter((m) => m.card.origem_demanda !== null).length / doAnt.length) * 100)
    const atualPequena = amostraPequena(g.n)
    const anteriorPequena = amostraPequena(doAnt.length)
    const anteriorPct = publicavel(doAnt.length) ? pctAnt : null
    const ok = anteriorPct !== null && anteriorPct !== 0 && !atualPequena
    // Variação com algum lado de 1 a 19 itens: o irmão leva `n` = o menor dos dois lados; os campos velhos seguem null.
    const nVar = Math.min(g.n, doAnt.length)
    return {
      sistema: g.nome,
      atualPct: atualPequena ? null : atualPct,
      anteriorPct,
      variacaoPct: ok ? r2(((atualPct - anteriorPct) / anteriorPct) * 100) : null,
      ...(atualPequena ? { atualPctAmostraPequena: { n: g.n, valor: atualPct } } : {}),
      ...(anteriorPequena
        ? { anteriorPctAmostraPequena: { n: doAnt.length, valor: pctAnt as number } }
        : {}),
      ...((atualPequena || anteriorPequena) && pctAnt !== null && pctAnt !== 0
        ? {
            variacaoPctAmostraPequena: {
              n: nVar,
              valor: r2(((atualPct - pctAnt) / pctAnt) * 100),
            },
          }
        : {}),
    }
  })
  return {
    base: baseAmostral(atual.length, 'demandas', periodo),
    criterios: criterios('T5', periodo, periodo, ctx),
    porSistema,
    porArea,
    variacaoSemestre,
  }
}
