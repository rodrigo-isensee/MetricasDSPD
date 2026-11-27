import type { ResultadoO15 } from '@metricas-dspd/contratos'
import { ETAPAS_DETECCAO, FASE_DA_ETAPA, FASES_DETECCAO } from '@metricas-dspd/contratos'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal } from '../core/calendario'
import { amostraPequena, publicavel, taxa } from '../core/estatistica'
import { mesesEntre } from '../core/series'
import { baseAmostral, criterios, periodoDe, selecionar } from './comum'
import type { ContextoBM, MarcosCard } from './indice'

const GRUPO = {
  Desenvolvimento: 'contido',
  'Revisão de código': 'contido',
  'Teste interno': 'contido',
  'Homologação do negócio': 'negocio',
  Produção: 'producao',
} as const

/** Bug pelo tipo (Bug interno ou Defeito em produção), com ou sem fase de detecção. */
export const ehTipoBug = (m: MarcosCard): boolean =>
  m.card.tipo === 'Bug interno' || m.card.tipo === 'Defeito em produção'

/** Bugs: Bug interno e Defeito em produção com fase de detecção. Não há meta sobre volume. */
export const ehBug = (m: MarcosCard): boolean => ehTipoBug(m) && m.card.fase_deteccao !== null

/** Mínimo de 20 por fase (briefing 7.2): abaixo dele a fase não publica a contagem, só entra no total. */
const contagemDaFase = (n: number): number | null => (publicavel(n) ? n : null)

/**
 * Pedido 113, K-623b: bugs com fase, por etapa. Só há `etapas` quando a projeção já gravou etapa em algum bug com fase (a tabela de etapas
 * foi carregada); sem isso o resultado é o de antes, sem campo novo. Cada linha traz a fase da etapa (`FASE_DA_ETAPA`) e o mesmo mínimo de 20
 * por etapa das fases; de 1 a 19 a contagem sai no irmão (ADR 0039). Bug com fase e sem etapa fica fora das linhas e é contado à parte.
 */
function calcularEtapas(bugs: readonly MarcosCard[]) {
  const comEtapa = bugs.filter((m) => (m.card.etapa_deteccao ?? null) !== null)
  if (comEtapa.length === 0) return {}
  return {
    etapas: ETAPAS_DETECCAO.map((etapa) => {
      const n = comEtapa.filter((m) => m.card.etapa_deteccao === etapa).length
      return {
        etapa,
        fase: FASE_DA_ETAPA[etapa],
        contagem: contagemDaFase(n),
        ...(amostraPequena(n) ? { contagemAmostraPequena: { n, valor: n } } : {}),
      }
    }),
    bugsComFaseSemEtapa: bugs.length - comEtapa.length,
  }
}

/** O15: contenção e escape pela fase de detecção. Filtro de tipo não atua (é sobre bugs). */
export function calcularO15(ctx: ContextoBM, f: FiltrosFluxo): ResultadoO15 {
  const periodo = periodoDe(ctx, f)
  const doPeriodo = selecionar(ctx, f, 'story', { semTipo: true })
    .filter(ehTipoBug)
    .filter((m) => {
      const d = diaLocal(m.card.criado_em, ctx.cal)
      return d >= diaDeIso(periodo.inicio) && d <= diaDeIso(periodo.fim)
    })
  // Só entram os bugs com fase (pai na base, coluna do pai com fase); os demais são contados à parte, nunca somados a uma fase.
  const bugs = doPeriodo.filter(ehBug)
  const cont = (xs: readonly MarcosCard[]) =>
    taxa(
      xs.filter((m) => m.card.fase_deteccao !== null && GRUPO[m.card.fase_deteccao] === 'contido')
        .length,
      xs.length,
    )
  const esc = (xs: readonly MarcosCard[]) =>
    taxa(xs.filter((m) => m.card.fase_deteccao === 'Produção').length, xs.length)
  const meses = mesesEntre(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.hojeDia)
  return {
    base: baseAmostral(bugs.length, 'bugs registrados', periodo),
    criterios: criterios('O15', periodo, periodo, ctx),
    fases: FASES_DETECCAO.map((fase) => {
      const n = bugs.filter((m) => m.card.fase_deteccao === fase).length
      return {
        fase,
        grupo: GRUPO[fase],
        contagem: contagemDaFase(n),
        // De 1 a 19 bugs na fase a contagem sai no irmão, com `n` (ADR 0039, L3a; P-K592-2 = c); `contagem` segue null.
        ...(amostraPequena(n) ? { contagemAmostraPequena: { n, valor: n } } : {}),
      }
    }),
    bugsSemFase: doPeriodo.length - bugs.length,
    ...calcularEtapas(bugs),
    contencao: cont(bugs),
    escape: esc(bugs),
    serieMensal: meses.map((b) => {
      const doMes = bugs.filter((m) => {
        const d = diaLocal(m.card.criado_em, ctx.cal)
        return d >= b.inicioDia && d <= b.fimDia
      })
      return {
        mes: b.chave,
        emAndamento: b.emAndamento,
        n: doMes.length,
        contencao: cont(doMes),
        escape: esc(doMes),
      }
    }),
  }
}
