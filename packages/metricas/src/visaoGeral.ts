import { MINIMO_AMOSTRA, motivoSemDadoReal, origemDaMetrica } from '@metricas-dspd/contratos'
import type { Intervalo, MetricaId, ResultadoVisaoGeral } from '@metricas-dspd/contratos'
import type { FiltrosFluxo, FiltrosSustentacao } from '@metricas-dspd/contratos'
import { calcularEIAcelerato, calcularS1, calcularS2, type ContextoAC } from './acelerato'
import {
  calcularBloqueados,
  calcularE1,
  calcularE2,
  calcularE3,
  calcularE4,
  calcularE5,
  calcularE9,
  calcularEIBM,
  calcularO1,
  calcularO10,
  calcularO12,
  calcularO2,
  calcularT2,
  calcularT4,
  calcularT9,
  type ContextoBM,
} from './businessmap'
import { periodoDe } from './businessmap/comum'

type Alerta = ResultadoVisaoGeral['alertas'][number]
type Indicador = ResultadoVisaoGeral['niveis'][number]['indicadores'][number]
type NivelVG = ResultadoVisaoGeral['niveis'][number]

const fluxo = (periodo: FiltrosFluxo['periodo']): FiltrosFluxo => ({
  equipe: [],
  tipo: [],
  sistema: [],
  periodo,
})
const sust: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: '6m' } }

/** L6 (ADR 0039): repassa o veredito de amostra pequena do cartão ao indicador (só presente de 1 a 19). */
const irmao = (v: Indicador['statusMetaAmostraPequena']) =>
  v === undefined ? {} : { statusMetaAmostraPequena: v }

/**
 * Pedido 113, 5a (K-663): para os alertas, a classe de 1 a 19 itens conta no valor e no de (0 fica fora), com o veredito de
 * `statusMetaAmostraPequena`; `pequena` marca que a classe entrou por amostra pequena. Os indicadores seguem a regra de 20.
 */
type CelulaMeta = {
  statusMeta: 'dentro' | 'fora' | 'sem-referencia'
  statusMetaAmostraPequena?: { n: number; valor: 'dentro' | 'fora' } | undefined
}
function paraAlerta(c: CelulaMeta): { conta: boolean; fora: boolean; pequena: boolean } {
  if (c.statusMeta !== 'sem-referencia')
    return { conta: true, fora: c.statusMeta === 'fora', pequena: false }
  const p = c.statusMetaAmostraPequena
  return p === undefined
    ? { conta: false, fora: false, pequena: false }
    : { conta: true, fora: p.valor === 'fora', pequena: true }
}
/** Conta as classes (cada uma com uma ou mais células): entra se alguma célula conta; fora se alguma está fora. */
function contarAlerta(classes: readonly (readonly CelulaMeta[])[]) {
  let de = 0
  let valor = 0
  let pequena = false
  for (const celulas of classes) {
    const r = celulas.map(paraAlerta).filter((x) => x.conta)
    if (r.length === 0) continue
    de += 1
    if (r.some((x) => x.fora)) valor += 1
    if (r.some((x) => x.pequena)) pequena = true
  }
  return { valor, de, pequena }
}
const marcaPequena = (p: boolean) => (p ? { amostraPequena: true as const } : {})

function statusNivel(todos: readonly Indicador[]): NivelVG['status'] {
  // K-734: o indicador só informativo não tem meta e não entra no status do nível.
  const ind = todos.filter((i) => i.informativo !== true)
  if (ind.some((i) => i.status === 'fora')) return 'atencao'
  if (ind.some((i) => i.status === 'dentro')) return 'dentro'
  if (ind.length > 0 && ind.every((i) => i.status === 'insuficiente')) return 'insuficiente'
  return 'sem-meta'
}

/**
 * Visão geral: junta resultados dos dois domínios em BLOCOS SEPARADOS, com os padrões de cada
 * painel. Não faz nenhum cálculo que misture BusinessMap com Acelerato.
 */
export function calcularVisaoGeral(
  bm: ContextoBM,
  ac: ContextoAC,
  soDadoReal = false,
  s1SemEscala?: string,
): ResultadoVisaoGeral {
  // 110 E2.321 (P-110-52): na API real, a parte cujas métricas ainda são mock não é calculada; sai em `semDadoReal` com o motivo, sem número.
  const real = (...ids: MetricaId[]) =>
    !soDadoReal || ids.every((i) => origemDaMetrica(i) === 'real')
  const semDadoReal: NonNullable<ResultadoVisaoGeral['semDadoReal']> = []
  const faltaDado = (
    parte: NonNullable<ResultadoVisaoGeral['semDadoReal']>[number]['parte'],
    id: MetricaId,
  ) => semDadoReal.push({ parte, motivo: motivoSemDadoReal(id) })

  // 110 E2.330 (A1, S1 B do dono): escala_p não projetada = o S1 não sai (nem indicador nem alerta); a parte S1 leva o motivo que o servidor informou.
  const s1Omitido = s1SemEscala !== undefined
  if (s1SemEscala !== undefined) semDadoReal.push({ parte: 'S1', motivo: s1SemEscala })

  const f12s = fluxo({ tipo: '12s' })
  const f12m = fluxo({ tipo: '12m' })
  const alertas: Alerta[] = []
  const add = (a: Alerta) => alertas.push(a)

  /* Operacional */
  const o2 = calcularO2(bm, f12s)
  const o1 = calcularO1(bm, f12s)
  const bl = calcularBloqueados(bm, f12s)
  const o12 = calcularO12(bm, f12s)
  const o10 = calcularO10(bm, f12s)
  if (o2.acimaP95 > 0)
    add({
      nivel: 'operacional',
      metrica: 'O2',
      ancora: 'o2',
      codigo: 'O2_ACIMA_P95',
      valor: o2.acimaP95,
      de: o2.itens.length,
      unidade: o2.base.unidade,
    })
  if (o1.statusMeta === 'fora')
    add({
      nivel: 'operacional',
      metrica: 'O1',
      ancora: 'o1',
      codigo: 'O1_WIP_ACIMA_LIMITE',
      valor: o1.diasDentroDoLimite.k,
      de: o1.diasDentroDoLimite.n,
      unidade: o1.base.unidade,
    })
  if (o10.acimaDe180.time > 0)
    add({
      nivel: 'operacional',
      metrica: 'O10',
      ancora: 'o10',
      codigo: 'O10_BACKLOG_180',
      valor: o10.acimaDe180.time,
      de: o10.time.n,
      unidade: o10.base.unidade,
    })
  if (o12.vencidosCausaInterna !== null && o12.vencidosCausaInterna > 0)
    add({
      nivel: 'operacional',
      metrica: 'O12',
      ancora: 'o12',
      codigo: 'O12_VENCIDOS_INTERNOS',
      valor: o12.vencidosCausaInterna,
      de: null,
      unidade: o12.base.unidade,
    })
  // Sem limite de WIP no recorte (H-12) a taxa não é publicada (n = 0): valor nulo e sem meta.
  const diasNoLimite = o1.diasDentroDoLimite
  // K-686 e A1 do review: o O1 diz por si que não há limite (`semLimite`); a Visão geral só repassa a marca, sem deduzir por outras condições.
  const o1SemLimite = o1.semLimite === true
  const operacional: Indicador[] = [
    {
      metrica: 'O2',
      codigo: 'O2',
      valor: o2.acimaP95,
      de: o2.itens.length,
      base: { n: o2.itens.length, unidade: 'itens abertos' },
      status: o2.statusMeta === 'sem-referencia' ? 'insuficiente' : o2.statusMeta,
      amostra: null,
    },
    {
      metrica: 'O1',
      codigo: 'O1',
      valor: diasNoLimite.status === 'ok' ? diasNoLimite.pct : null,
      de: diasNoLimite.n,
      base: { n: diasNoLimite.n, unidade: 'dias úteis' },
      // O1 sem limite de WIP no recorte ('sem-referencia') sai sem meta, nunca vaza para o enum.
      status: o1.statusMeta === 'sem-referencia' ? 'sem-meta' : o1.statusMeta,
      amostra: null,
      ...irmao(o1.statusMetaAmostraPequena),
      ...(o1SemLimite ? { semLimite: true as const } : {}),
    },
    {
      metrica: 'BLOQUEADOS',
      codigo: 'BLOQUEADOS',
      valor: bl.itens.length,
      de: null,
      base: { n: bl.itens.length, unidade: 'itens bloqueados' },
      status: 'sem-meta',
      amostra: null,
    },
  ]

  /* Tático */
  const t2 = calcularT2(bm, f12s)
  const t4 = calcularT4(bm, f12s)
  const t9 = calcularT9(bm, f12s)
  const t2Ok = t2.classes.filter((c) => c.statusMeta !== 'sem-referencia')
  const t2Fora = t2Ok.filter((c) => c.statusMeta === 'fora').length
  const t4Ok = t4.classes.filter((c) => c.statusMeta !== 'sem-referencia')
  const t4Fora = t4Ok.filter((c) => c.statusMeta === 'fora').length
  const t2Al = contarAlerta(t2.classes.map((c) => [c]))
  const t4Al = contarAlerta(t4.classes.map((c) => [c]))
  if (t2Al.valor > 0)
    add({
      nivel: 'tatico',
      metrica: 'T2',
      ancora: 't2',
      codigo: 'T2_ABAIXO_85',
      valor: t2Al.valor,
      de: t2Al.de,
      ...marcaPequena(t2Al.pequena),
    })
  if (t4Al.valor > 0)
    add({
      nivel: 'tatico',
      metrica: 'T4',
      ancora: 't4',
      codigo: 'T4_RAZAO_FORA',
      valor: t4Al.valor,
      de: t4Al.de,
      ...marcaPequena(t4Al.pequena),
    })
  if (t9.projetosComEscopoCrescido > 0)
    add({
      nivel: 'tatico',
      metrica: 'T9',
      ancora: 't9',
      codigo: 'T9_ESCOPO',
      valor: t9.projetosComEscopoCrescido,
      de: t9.projetos.length,
    })
  const grupoStatus = (ok: number, fora: number): Indicador['status'] =>
    ok === 0 ? 'insuficiente' : fora > 0 ? 'fora' : 'dentro'
  const tatico: Indicador[] = [
    {
      metrica: 'T2',
      codigo: 'T2',
      valor: t2Fora,
      de: t2Ok.length,
      base: { n: t2.base.n, unidade: 'demandas entregues' },
      status: grupoStatus(t2Ok.length, t2Fora),
      amostra: null,
    },
    {
      metrica: 'T4',
      codigo: 'T4',
      valor: t4Fora,
      de: t4Ok.length,
      base: { n: t4.base.n, unidade: 'chegadas e entregas' },
      status: grupoStatus(t4Ok.length, t4Fora),
      amostra: null,
    },
    {
      metrica: 'T9',
      codigo: 'T9',
      valor: t9.projetosComEscopoCrescido,
      de: t9.projetos.length,
      base: { n: t9.projetos.length, unidade: 'projetos em andamento' },
      status: 'sem-meta',
      amostra: null,
    },
  ]

  /* Estratégico */
  const estrategicoReal = real('E2', 'E3')
  const e2 = estrategicoReal ? calcularE2(bm, f12m) : null
  const e3 = estrategicoReal ? calcularE3(bm, f12m) : null
  if (e2 === null || e3 === null) faltaDado('estrategico', 'E2')
  if (e3 !== null && e3.semFicha > 0)
    add({
      nivel: 'estrategico',
      metrica: 'E3',
      ancora: 'e3',
      codigo: 'E3_SEM_RESULTADO',
      valor: e3.semFicha,
      de: e3.comFicha.n,
      unidade: e3.base.unidade,
    })
  if (e2 !== null && e2.statusMeta === 'fora' && e2.evolucaoVinculada.status === 'ok')
    add({
      nivel: 'estrategico',
      metrica: 'E2',
      ancora: 'e2',
      codigo: 'E2_ABAIXO_60',
      valor: e2.evolucaoVinculada.pct,
      de: null,
    })
  const baseE2 = { n: e2?.evolucaoVinculada.n ?? 0, unidade: 'itens de evolução' }
  const comMeta: Indicador[] =
    e2 === null || e3 === null
      ? []
      : [
          {
            metrica: 'E3',
            codigo: 'E3',
            valor: e3.semFicha,
            de: e3.comFicha.n,
            base: { n: e3.comFicha.n, unidade: 'iniciativas' },
            status: e3.statusMeta === 'sem-referencia' ? 'insuficiente' : e3.statusMeta,
            amostra: null,
          },
          {
            metrica: 'E2',
            codigo: 'E2',
            valor: e2.evolucaoVinculada.status === 'ok' ? e2.evolucaoVinculada.pct : null,
            de: e2.evolucaoVinculada.n,
            base: baseE2,
            status: e2.statusMeta === 'sem-referencia' ? 'insuficiente' : e2.statusMeta,
            amostra:
              e2.evolucaoVinculada.status === 'insuficiente'
                ? {
                    n: e2.evolucaoVinculada.n,
                    minimo: MINIMO_AMOSTRA,
                    unidade: baseE2.unidade,
                  }
                : null,
            ...irmao(e2.statusMetaAmostraPequena),
          },
        ]
  // K-734 (decisão do dono de 27/11, a): os quatro com dado real entram só como informação (o número e de quando é), sem meta e sem alerta.
  // Entregas de projeto = E4; portfólio = E9; frentes = E5; tempo de projeto = E1. Tudo pela biblioteca; nenhuma conta nova aqui.
  const informativo = { status: 'sem-meta' as const, informativo: true as const }
  const informativos: Indicador[] = []
  if (real('E4')) {
    const e4 = calcularE4(bm, f12m)
    const concluidos = e4.trimestres.reduce((t, x) => t + x.concluidos, 0)
    informativos.push({
      metrica: 'E4',
      codigo: 'E4',
      valor: concluidos,
      de: null,
      base: { n: concluidos, unidade: 'projetos concluídos' },
      ...informativo,
      amostra: null,
      periodo: e4.base.janela ?? periodoDe(bm, f12m),
    })
  }
  if (real('E9')) {
    const e9 = calcularE9(bm, f12m)
    informativos.push({
      metrica: 'E9',
      codigo: 'E9',
      valor: e9.projetos.length,
      de: null,
      base: { n: e9.projetos.length, unidade: 'projetos aguardando início' },
      ...informativo,
      amostra: null,
      periodo: { inicio: bm.hojeIso, fim: bm.hojeIso },
    })
  }
  if (real('E5')) {
    const e5 = calcularE5(bm, f12m)
    const baseE5 = { n: e5.vazaoSemanal.n, unidade: 'frentes concluídas' }
    // E6.722: a linha é a previsão do portfólio (P85 em semanas, o mesmo número do cartão E5, pela mesma simulação); a vazão é só a entrada.
    const pf = e5.portfolio
    const restantes = pf?.frentesRestantes ?? 0
    const prev = pf?.previsao ?? null
    const p85 = prev !== null && prev.status === 'ok' ? prev.valor.periodos.p85 : null
    const semPrevisao = restantes > 0 && p85 === null
    informativos.push({
      metrica: 'E5',
      codigo: 'E5',
      valor: restantes === 0 ? 0 : p85,
      de: restantes,
      base: baseE5,
      ...informativo,
      amostra: semPrevisao
        ? { n: baseE5.n, minimo: MINIMO_AMOSTRA, unidade: baseE5.unidade }
        : null,
      adicionadasAposInicio: pf?.frentesAdicionadasAposInicio ?? 0,
      periodo: { inicio: e5.janelaPercentis.inicio, fim: e5.janelaPercentis.fim },
    })
  }
  if (real('E1')) {
    const e1 = calcularE1(bm, f12m)
    const seg = e1.segmentos[0]
    if (seg !== undefined) {
      const est = seg.estatistica
      const baseE1 = { n: seg.n, unidade: 'projetos concluídos' }
      informativos.push({
        metrica: 'E1',
        codigo: 'E1',
        valor: est.status === 'ok' ? est.valor.total.p50 : null,
        de: null,
        base: baseE1,
        ...informativo,
        amostra:
          est.status === 'ok'
            ? null
            : { n: est.n, minimo: MINIMO_AMOSTRA, unidade: baseE1.unidade },
        periodo: { inicio: e1.janelaPercentis.inicio, fim: e1.janelaPercentis.fim },
      })
    }
  }
  const estrategico: Indicador[] = [...comMeta, ...informativos]

  /* Sustentação */
  const s2 = calcularS2(ac, sust)
  const s1 = calcularS1(ac, sust)
  const s2Pub = s2.prioridades.filter(
    (p) =>
      p.primeiroAtendimento.statusMeta !== 'sem-referencia' ||
      p.restauracao.statusMeta !== 'sem-referencia',
  )
  const s2Fora = s2Pub.filter(
    (p) => p.primeiroAtendimento.statusMeta === 'fora' || p.restauracao.statusMeta === 'fora',
  ).length
  const s1Pub = s1.prioridades.filter((p) => p.restauracao.statusMeta !== 'sem-referencia')
  const s1Fora = s1Pub.filter((p) => p.restauracao.statusMeta === 'fora').length
  const s2Al = contarAlerta(s2.prioridades.map((p) => [p.primeiroAtendimento, p.restauracao]))
  const s1Al = contarAlerta(s1.prioridades.map((p) => [p.restauracao]))
  if (s2Al.valor > 0)
    add({
      nivel: 'sustentacao',
      metrica: 'S2',
      ancora: 's2',
      codigo: 'S2_ABAIXO_90',
      valor: s2Al.valor,
      de: s2Al.de,
      ...marcaPequena(s2Al.pequena),
    })
  if (!s1Omitido && s1Al.valor > 0)
    add({
      nivel: 'sustentacao',
      metrica: 'S1',
      ancora: 's1',
      codigo: 'S1_MEDIANA_ACIMA_ALVO',
      valor: s1Al.valor,
      de: s1Al.de,
      ...marcaPequena(s1Al.pequena),
    })
  // Sem filtro de prioridade, as cinco prioridades sempre estão presentes.
  const p1 = s2.prioridades.find((p) => p.prioridade === 'P1') as (typeof s2.prioridades)[number]
  const p1Taxa = p1.restauracao.taxa
  const baseS2P1 = { n: p1Taxa.n, unidade: 'chamados P1' }
  const sustentacao: Indicador[] = [
    {
      metrica: 'S2',
      codigo: 'S2',
      valor: s2Fora,
      de: s2Pub.length,
      base: { n: s2.base.n, unidade: 'chamados fechados' },
      status: grupoStatus(s2Pub.length, s2Fora),
      amostra: null,
    },
    ...(s1Omitido
      ? []
      : [
          {
            metrica: 'S1' as const,
            codigo: 'S1' as const,
            valor: s1Fora,
            de: s1Pub.length,
            base: { n: s1.base.n, unidade: 'chamados fechados' },
            status: grupoStatus(s1Pub.length, s1Fora),
            amostra: null,
          },
        ]),
    {
      metrica: 'S2',
      codigo: 'S2_P1',
      valor: p1Taxa.status === 'ok' ? p1Taxa.pct : null,
      de: p1Taxa.n,
      base: baseS2P1,
      status:
        p1.restauracao.statusMeta === 'sem-referencia' ? 'insuficiente' : p1.restauracao.statusMeta,
      amostra:
        p1Taxa.status === 'insuficiente'
          ? { n: p1Taxa.n, minimo: MINIMO_AMOSTRA, unidade: baseS2P1.unidade }
          : null,
      ...irmao(p1.restauracao.statusMetaAmostraPequena),
    },
  ]

  const eiTodas = [
    { nivel: 'FL1' as const, id: 'EI_FL1' as const, calc: () => calcularEIBM(bm, f12s, 'FL1') },
    { nivel: 'FL2' as const, id: 'EI_FL2' as const, calc: () => calcularEIBM(bm, f12s, 'FL2') },
    { nivel: 'FL3' as const, id: 'EI_FL3' as const, calc: () => calcularEIBM(bm, f12m, 'FL3') },
    { nivel: 'SUST' as const, id: 'EI_SUST' as const, calc: () => calcularEIAcelerato(ac, sust) },
  ]
  const ei = eiTodas.flatMap((x) => {
    if (real(x.id)) return [{ nivel: x.nivel, r: x.calc() }]
    faltaDado(x.nivel, x.id)
    return []
  })
  const hoje = bm.hojeIso
  return {
    dataCorte: hoje,
    recortes: {
      fluxo: o1.base.janela as Intervalo,
      estrategico: e2?.base.janela ?? periodoDe(bm, f12m),
      sustentacao: s2.base.janela as Intervalo,
    },
    alertas,
    niveis: [
      {
        nivel: 'operacional',
        fonte: 'BusinessMap',
        status: statusNivel(operacional),
        indicadores: operacional,
      },
      { nivel: 'tatico', fonte: 'BusinessMap', status: statusNivel(tatico), indicadores: tatico },
      ...(estrategico.length === 0
        ? []
        : [
            {
              nivel: 'estrategico' as const,
              fonte: 'BusinessMap' as const,
              status: statusNivel(estrategico),
              indicadores: estrategico,
            },
          ]),
      {
        nivel: 'sustentacao',
        fonte: 'Acelerato',
        status: statusNivel(sustentacao),
        indicadores: sustentacao,
      },
    ],
    ...(semDadoReal.length > 0 ? { semDadoReal } : {}),
    esperaInvisivel: ei.map(({ nivel, r }) => ({
      nivel,
      fonte: r.fonte,
      unidade: r.unidade,
      segmentos: r.segmentos.map((x) => ({
        chave: x.chave,
        rotulo: x.rotulo,
        estatistica: x.estatistica,
      })),
    })),
  }
}
