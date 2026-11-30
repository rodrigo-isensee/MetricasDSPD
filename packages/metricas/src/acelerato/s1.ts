import type { ResultadoS1 } from '@metricas-dspd/contratos'
import type { Prioridade } from '@metricas-dspd/contratos'
import type { FiltrosSustentacao } from '@metricas-dspd/contratos'
import { resumoComMedia, statusMetaAmostraPequena } from '../core/estatistica'
import { amostraAC } from './amostra'
import {
  baseAmostral,
  criterios,
  janelaPercentis,
  noIntervalo,
  periodoDe,
  prioridadesAlvo,
  r2,
  selecionarAC,
} from './comum'
import type { ContextoAC } from './indice'
import type { AlvoPrioridade, UnidadeExibicao, UnidadePrazo } from './modelo'

/** Campo do índice que cada unidade lê (nomes literais: o teste de calendário segue o código por eles). */
const MEDIDAS = {
  primeiroAtendimento: { corrido: 'primeiroAtendimentoHC', util: 'primeiroAtendimentoHU' },
  restauracao: { corrido: 'restauracaoHC', util: 'restauracaoHU' },
} as const

/**
 * S1: primeiro atendimento (MTTA) e restauração (MTTR) por prioridade, nunca agregado.
 * Cada prazo é medido na unidade do seu alvo (Q-099-11): horas úteis do calendário de expediente ou horas corridas, do mesmo calendário
 * (T2.5). As pendências saem do relógio de resolução, no mesmo relógio da medida; exceções de registro posterior ficam fora. Mediana/P85/P95 com a média ao lado (P6).
 */
export function calcularS1(ctx: ContextoAC, f: FiltrosSustentacao): ResultadoS1 {
  const periodo = periodoDe(ctx, f)
  const janela = janelaPercentis(ctx, f)
  const fechados = selecionarAC(ctx, f).filter(
    (x) => x.fechado && noIntervalo(ctx, x.c.data_finalizado, janela),
  )
  // Pedido 105 (E7.238, decisão B do dono): o S1 mede só a escala P1 a P5 da matriz. Outras escalas (prazos próprios) e chamado sem prioridade
  // (sem prazo) ficam fora da conta e são contados; a contagem não depende do filtro de prioridade e nunca vira estatística.
  const naMatriz = (x: (typeof fechados)[number]) =>
    x.c.prioridade !== undefined && x.c.escala_p !== false
  const apuraveis = fechados.filter((x) => x.apuravel && naMatriz(x))
  const doEscopo = selecionarAC(ctx, f, { semPrioridade: true }).filter(
    (x) => x.fechado && noIntervalo(ctx, x.c.data_finalizado, janela),
  )
  const foraDaMatriz = {
    outrasEscalas: doEscopo.filter((x) => x.c.prioridade !== undefined && x.c.escala_p === false)
      .length,
    semPrazo: doEscopo.filter((x) => x.c.prioridade === undefined).length,
  }
  const alvos = ctx.idx.base.config.alvos

  const classe = (
    p: Prioridade,
    medidas: (typeof MEDIDAS)[keyof typeof MEDIDAS],
    alvoHoras: number,
    unidade: UnidadePrazo,
    exibirEm: UnidadeExibicao | null,
  ) => {
    const medida = medidas[unidade]
    const vals = apuraveis
      .filter((x) => x.c.prioridade === p)
      .map((x) => x[medida])
      .filter((v): v is number => v !== null)
    const est = resumoComMedia(amostraAC(p, vals, janela))
    const p50 = est.status === 'ok' ? est.valor.p50 : null
    return {
      alvoHoras,
      unidade,
      // só repassa a unidade do PROC (K-314): nenhuma conta usa; alvo e estatística seguem em horas
      exibirEm,
      n: vals.length,
      estatistica: est,
      razaoMediana: p50 === null ? null : r2(p50 / alvoHoras),
      razaoP85: est.status === 'ok' ? r2(est.valor.p85 / alvoHoras) : null,
      // De 1 a 19 chamados (ADR 0039, 11a): os campos velhos seguem null e a razão do `valor` sai nos irmãos, com o n da classe.
      ...(est.status === 'insuficiente' && est.valor
        ? {
            razaoMedianaAmostraPequena: { n: est.n, valor: r2(est.valor.p50 / alvoHoras) },
            razaoP85AmostraPequena: { n: est.n, valor: r2(est.valor.p85 / alvoHoras) },
          }
        : {}),
      statusMeta:
        p50 === null
          ? ('sem-referencia' as const)
          : p50 <= alvoHoras
            ? ('dentro' as const)
            : ('fora' as const),
      ...statusMetaAmostraPequena(vals.length, est.valor?.p50, (v) => v <= alvoHoras),
    }
  }
  return {
    base: baseAmostral(apuraveis.length, 'chamados fechados', janela),
    criterios: criterios('S1', periodo, janela, ctx),
    janelaPercentis: janela,
    excecoesForaDaApuracao: fechados.filter((x) => naMatriz(x)).length - apuraveis.length,
    foraDaMatriz,
    horasPorDiaUtil: ctx.cal.horasPorDia,
    prioridades: prioridadesAlvo(f).map((p) => {
      const a = alvos.find((x) => x.prioridade === p) as AlvoPrioridade
      return {
        prioridade: p,
        primeiroAtendimento: classe(
          p,
          MEDIDAS.primeiroAtendimento,
          a.primeiro_atendimento_horas,
          a.unidade_primeiro_atendimento,
          a.exibir_primeiro_atendimento,
        ),
        restauracao: classe(
          p,
          MEDIDAS.restauracao,
          a.restauracao_horas,
          a.unidade_restauracao,
          a.exibir_restauracao,
        ),
      }
    }),
  }
}
