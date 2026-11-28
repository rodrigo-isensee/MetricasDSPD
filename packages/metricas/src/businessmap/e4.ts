import type { ResultadoE4, FiltrosFluxo, NaturezaProjeto } from '@metricas-dspd/contratos'
import { NATUREZAS_PROJETO } from '@metricas-dspd/contratos'
import { diaDeIso, diaLocal, isoDeDia } from '../core/calendario'
import { NATUREZA_DA_FATIA_T3 } from '../core/natureza-projeto'
import { trimestresEntre } from '../core/series'
import { baseAmostral, criterios, dentro, ehDemanda, periodoDe, r2, selecionar } from './comum'
import type { ContextoBM, MarcosCard } from './indice'
import { concluidosDeProjeto } from './e1'
import { fatiaT3De } from './t3'

/**
 * Fração de cada natureza de um projeto, proporcional às suas entregas filhas concluídas (Q-13 C; natureza de hoje, não a da data de início).
 * Filha = demanda ativa com `projetoId` igual ao projeto e entrega vigente, classificada pela fatia do T3 (`fatiaT3De`, nunca `naturezaDe`, que
 * devolve "Projetos" para toda filha). `null` = nenhuma filha concluída (Q-13b): o projeto fica fora de Evoluir e Manter.
 */
function fracoesDoProjeto(filhas: readonly MarcosCard[]): Record<NaturezaProjeto, number> | null {
  if (filhas.length === 0) return null
  const fr: Record<NaturezaProjeto, number> = { Manter: 0, Evoluir: 0 }
  for (const m of filhas) fr[NATUREZA_DA_FATIA_T3[fatiaT3De(m)]] += 1 / filhas.length
  return fr
}

/**
 * E4: projetos iniciados × concluídos por trimestre, acumulado em aberto e manter × evoluir. A natureza é derivada aqui, pelas fatias do T3 das
 * filhas concluídas (Q-9), sem extensão: vale para a base real. Projeto sem filha concluída vai à contagem à parte (Q-13b).
 */
export function calcularE4(ctx: ContextoBM, f: FiltrosFluxo): ResultadoE4 {
  const periodo = periodoDe(ctx, f)
  const projetos = selecionar(ctx, f, 'projeto', { semEquipe: true, semSetor: true, semTipo: true })
  // K-740 (P-118-C = 1a): um só projeto concluído no Estratégico, o do E1 (entregue e com início); o E4 usa a mesma lista.
  const concluidosDoE1 = concluidosDeProjeto(ctx, f).map((i) => i.m)
  const trimestres = trimestresEntre(diaDeIso(periodo.inicio), diaDeIso(periodo.fim), ctx.hojeDia)
  // As filhas não passam pelos filtros do painel (sistema): o projeto é classificado por todas as suas entregas concluídas.
  const filhasPorProjeto = new Map<string, MarcosCard[]>()
  for (const m of ctx.idx.marcos) {
    if (m.projetoId === null || !m.ativo || m.entrega === null || !ehDemanda(m)) continue
    const lista = filhasPorProjeto.get(m.projetoId)
    if (lista) lista.push(m)
    else filhasPorProjeto.set(m.projetoId, [m])
  }
  const linhas = trimestres.map((b) => {
    const j = { inicio: isoDeDia(b.inicioDia), fim: isoDeDia(b.fimDia) }
    const iniciados = projetos.filter((m) => dentro(ctx, m.inicio, j))
    const fracoes = iniciados.map((m) =>
      fracoesDoProjeto(filhasPorProjeto.get(m.card.card_id) ?? []),
    )
    return {
      trimestre: b.chave,
      emAndamento: b.emAndamento,
      iniciados: iniciados.length,
      concluidos: concluidosDoE1.filter((m) => dentro(ctx, m.entrega, j)).length,
      emAbertoAcumulado: projetos.filter(
        (m) =>
          m.inicio !== null &&
          diaLocal(m.inicio, ctx.cal) <= b.fimDia &&
          (m.entrega === null || diaLocal(m.entrega, ctx.cal) > b.fimDia),
      ).length,
      iniciadosPorNatureza: NATUREZAS_PROJETO.map((natureza) => ({
        natureza,
        n: r2(fracoes.reduce((t, fr) => t + (fr === null ? 0 : fr[natureza]), 0)),
      })),
      iniciadosSemEntregaConcluida: fracoes.filter((fr) => fr === null).length,
    }
  })
  return {
    base: baseAmostral(
      linhas.reduce((t, l) => t + l.iniciados, 0),
      'projetos iniciados',
      periodo,
    ),
    criterios: criterios('E4', periodo, periodo, ctx),
    campoDisponivel: true,
    trimestres: linhas,
  }
}
