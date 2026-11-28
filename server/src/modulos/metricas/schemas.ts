import {
  PERIODOS_PADRAO, PRIORIDADES, TIPO_ID, resultadoO2, versaoCriterioSchema, type FiltrosFluxo,
  type FiltrosSustentacao, type TipoFiltro,
} from '@metricas-dspd/contratos';
import { z } from 'zod';
import { ID_PRODUTO_AGREGADO, ROTULO_PRODUTO_AGREGADO } from '../../plataforma/produto-agregado.js';

/** Listas em CSV (`equipe=a,b`); ausente ou vazia = "Todos". */
const csv = z.string().transform((s) => s.split(',').map((x) => x.trim()).filter((x) => x !== ''));
const lista = <O>(item: z.ZodType<O, string>) => csv.pipe(z.array(item)).optional();
const idSlug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);
/** Teto de setores por consulta da Sustentação (116 B3b, como o do apontamento): 51 dão 400. */
const setoresSust = csv.pipe(z.array(idSlug).max(50)).optional();
const data = z.iso.date();
const NOME_POR_ID = new Map<string, TipoFiltro>([...Object.entries(TIPO_ID).map(([nome, id]) => [id, nome] as const), [ID_PRODUTO_AGREGADO, ROTULO_PRODUTO_AGREGADO]]);

const comumQuery = {
  periodo: z.enum([...PERIODOS_PADRAO, 'custom']).default('12s'),
  de: data.optional(),
  ate: data.optional(),
  dataReferencia: data.optional(),
};

export type ConsultaCalculo<F> = { filtros: F; dataReferencia?: string; page?: number; pageSize?: number };

/** `custom` exige `de` e `ate`; qualquer outro período os proíbe. */
function periodoDe(q: { periodo: string; de?: string | undefined; ate?: string | undefined }, ctx: z.RefinementCtx): FiltrosFluxo['periodo'] {
  if (q.periodo === 'custom') {
    if (q.de === undefined || q.ate === undefined) {
      ctx.addIssue({ code: 'custom', path: ['periodo'], message: 'O período personalizado exige de e ate.' });
      return z.NEVER;
    }
    return { tipo: 'custom', de: q.de, ate: q.ate };
  }
  if (q.de !== undefined || q.ate !== undefined) {
    ctx.addIssue({ code: 'custom', path: ['de'], message: 'de e ate só valem com periodo=custom.' });
    return z.NEVER;
  }
  return { tipo: q.periodo as '4s' | '12s' | '6m' | '12m' };
}

/** Fluxo (BusinessMap). Parâmetro desconhecido (inclusive qualquer filtro de pessoa ou de sustentação) reprova (400). */
export const queryFluxoSchema = z.object({
  equipe: lista(idSlug),
  /** Setores (slug do nome sem sobrenome, `opcoes.setores`; 097, L10b). O setor da Sustentação (equipe do chamado, mapa `setor_equipe`; pedido 116, B3b) é outro conjunto: ver `querySustentacaoSchema`. */
  setor: lista(idSlug),
  /** Id fixo (`melhoria`) ou slug do nome real do tipo do BusinessMap (`item-de-trabalho`; pedido 113, E13.20): id sem tipo na base só não casa com card algum. */
  tipo: lista(idSlug),
  sistema: lista(idSlug),
  ...comumQuery,
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(200).optional(),
}).strict().transform((q, ctx): ConsultaCalculo<FiltrosFluxo> => {
  const periodo = periodoDe(q, ctx);
  const r: ConsultaCalculo<FiltrosFluxo> = {
    filtros: { equipe: q.equipe ?? [], tipo: (q.tipo ?? []).map((id) => NOME_POR_ID.get(id) ?? id), sistema: q.sistema ?? [], setor: q.setor ?? [], periodo },
  };
  if (q.dataReferencia !== undefined) r.dataReferencia = q.dataReferencia;
  if (q.page !== undefined) r.page = q.page;
  if (q.pageSize !== undefined) r.pageSize = q.pageSize;
  return r;
});

/** Sustentação (Acelerato): equipe (slug do nome, ex.: `sssc-totvs`) e prioridade (`P1..P5`, aceita minúscula). */
export const querySustentacaoSchema = z.object({
  equipe: lista(idSlug),
  /** Setores da Sustentação (slug do nome do setor, `opcoes.setores` do Acelerato; pedido 116, B3b): recorte pela equipe atual do chamado, nunca o setor do BusinessMap. */
  setor: setoresSust,
  prioridade: lista(z.string().transform((p) => p.toUpperCase()).pipe(z.enum(PRIORIDADES))),
  ...comumQuery,
}).strict().transform((q, ctx): ConsultaCalculo<FiltrosSustentacao> => {
  const r: ConsultaCalculo<FiltrosSustentacao> = {
    filtros: { equipe: q.equipe ?? [], setor: q.setor ?? [], prioridade: q.prioridade ?? [], periodo: periodoDe(q, ctx) },
  };
  if (q.dataReferencia !== undefined) r.dataReferencia = q.dataReferencia;
  return r;
});

/** Visão geral: sem filtros (padrões de cada painel); só a data de referência. */
export const queryVisaoGeralSchema = z.object({ dataReferencia: data.optional() }).strict()
  .transform((q): ConsultaCalculo<Record<string, never>> => (q.dataReferencia === undefined ? { filtros: {} } : { filtros: {}, dataReferencia: q.dataReferencia }));

/** Tendência mensal do Resumo (TENDENCIA_FLUXO e TENDENCIA_SUST): `dataReferencia` e `equipe` opcional (CSV de slugs; ADR 0019, pedido 097). Sem período, tipo nem prioridade. */
export const queryTendenciaSchema = z.object({ dataReferencia: data.optional(), equipe: lista(idSlug) }).strict()
  .transform((q): ConsultaCalculo<{ equipe: string[] }> => {
    const r: ConsultaCalculo<{ equipe: string[] }> = { filtros: { equipe: q.equipe ?? [] } };
    if (q.dataReferencia !== undefined) r.dataReferencia = q.dataReferencia;
    return r;
  });

/** Tendência mensal do fluxo (TENDENCIA_FLUXO): a da sustentação mais `setor` (CSV de slugs; 097, L10b). Sem período, tipo nem prioridade. */
export const queryTendenciaFluxoSchema = z.object({ dataReferencia: data.optional(), equipe: lista(idSlug), setor: lista(idSlug) }).strict()
  .transform((q): ConsultaCalculo<{ equipe: string[]; setor: string[] }> => {
    const r: ConsultaCalculo<{ equipe: string[]; setor: string[] }> = { filtros: { equipe: q.equipe ?? [], setor: q.setor ?? [] } };
    if (q.dataReferencia !== undefined) r.dataReferencia = q.dataReferencia;
    return r;
  });

/** Tendência mensal da sustentação (TENDENCIA_SUST): `dataReferencia`, `equipe` e `setor` (CSV de slugs; pedido 116, B3b). Sem período nem prioridade. */
export const queryTendenciaSustSchema = z.object({ dataReferencia: data.optional(), equipe: lista(idSlug), setor: setoresSust }).strict()
  .transform((q): ConsultaCalculo<{ equipe: string[]; setor: string[] }> => {
    const r: ConsultaCalculo<{ equipe: string[]; setor: string[] }> = { filtros: { equipe: q.equipe ?? [], setor: q.setor ?? [] } };
    if (q.dataReferencia !== undefined) r.dataReferencia = q.dataReferencia;
    return r;
  });

/** Pesquisa de percepção (PV1): só a data de referência; equipe, prioridade e período não se aplicam. */
export const queryPesquisaSchema = z.object({ dataReferencia: data.optional() }).strict()
  .transform((q): ConsultaCalculo<Record<string, never>> => (q.dataReferencia === undefined ? { filtros: {} } : { filtros: {}, dataReferencia: q.dataReferencia }));

export const paramsIdSchema = z.object({ id: z.string() }).strict();
export const itensMetaSchema = z.object({ page: z.number().int().min(1), pageSize: z.number().int().min(1), total: z.number().int().min(0) }).strict();
/** O2 paginado: o DTO do contrato mais `itensMeta` (docs/api/metricas.md). */
export const resultadoO2PaginadoSchema = resultadoO2.extend({ itensMeta: itensMetaSchema });
export const criteriosRespostaSchema = z.array(versaoCriterioSchema);
