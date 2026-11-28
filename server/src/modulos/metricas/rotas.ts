import { createHash } from 'node:crypto';
import { LISTAS_CARDS, METRICA_IDS, METRICAS_TENDENCIA, SCHEMAS_LISTA_CARDS, fonteDaMetrica, semDadoRealSchema, type FiltrosFluxo, type ListaCardsId, type MetricaId, type ResultadoO2 } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z, type ZodType } from 'zod';
import { AppError, erroSchema } from '../../plataforma/erros.js';
import {
  paramsIdSchema, queryFluxoSchema, queryPesquisaSchema, queryTendenciaFluxoSchema, queryTendenciaSchema, queryTendenciaSustSchema, querySustentacaoSchema, queryVisaoGeralSchema, resultadoO2PaginadoSchema,
  type ConsultaCalculo,
} from './schemas.js';
import type { FiltrosMetrica, ServicoMetricas } from './servico.js';

export type DepsRotasMetricas = { servico: ServicoMetricas; agora: () => Date };

const CACHE = 'private, max-age=60';
export const PAGINA_PADRAO = 50;
export const PAGINA_MAXIMA = 200;

const QUERY_POR_FONTE = { ambos: queryVisaoGeralSchema, pesquisa: queryPesquisaSchema, acelerato: querySustentacaoSchema, businessmap: queryFluxoSchema } as const;
/** As tendências têm fonte própria (uma por métrica) e só aceitam `dataReferencia` e `equipe`; as duas de fonte própria (fluxo, 097 L10b; sustentação, 116 B3b) aceitam também `setor`. */
const queryDe = (id: MetricaId): ZodType => (id === 'TENDENCIA_FLUXO' ? queryTendenciaFluxoSchema : id === 'TENDENCIA_SUST' ? queryTendenciaSustSchema : METRICAS_TENDENCIA.includes(id) ? queryTendenciaSchema : QUERY_POR_FONTE[fonteDaMetrica(id)]);

/** Filtros que a rota monta para uma consulta sem parâmetros (usados no aquecimento: mesma chave de cache da consulta real). */
export const filtrosPadraoDe = (id: MetricaId): FiltrosMetrica => (queryDe(id).parse({}) as ConsultaCalculo<FiltrosMetrica>).filtros;

/** Itens do O2 ordenados por idade decrescente (desempate `cardId`); `tipos`, referências e contagens ficam do conjunto completo. */
export function paginarO2(r: ResultadoO2, page = 1, pageSize?: number): ResultadoO2 & { itensMeta: { page: number; pageSize: number; total: number } } {
  const tamanho = pageSize ?? (page === 1 ? PAGINA_MAXIMA : PAGINA_PADRAO);
  const ordenados = [...r.itens].sort((a, b) => b.idadeDiasUteis - a.idadeDiasUteis || (a.cardId < b.cardId ? -1 : a.cardId > b.cardId ? 1 : 0));
  return { ...r, itens: ordenados.slice((page - 1) * tamanho, page * tamanho), itensMeta: { page, pageSize: tamanho, total: ordenados.length } };
}

/** Recorte de uma página da lista de cards (a ordem vem da biblioteca, estável); `total` é o da lista inteira. */
export function paginarLista(id: ListaCardsId, itens: readonly unknown[], dataReferencia: string, page: number, pageSize: number) {
  return { metrica: id, dataReferencia, itens: itens.slice((page - 1) * pageSize, page * pageSize), itensMeta: { page, pageSize, total: itens.length } };
}

/**
 * `GET /api/v1/metricas/:id`: uma rota por métrica (o schema de entrada é do domínio da métrica: fluxo, sustentação ou visão
 * geral; o de saída é o DTO do contrato). Id desconhecido cai na rota genérica (404 METRICA_NAO_ENCONTRADA).
 */
export async function rotasMetricas(app: FastifyInstance, deps: DepsRotasMetricas): Promise<void> {
  // K-620: lista de cards por trás do O10 (visão do time) e do O12 (vencidos), sob demanda. Registrada em laço sobre `LISTAS_CARDS`, antes da genérica `/metricas/:id`.
  // Entrada = a do cartão (mesmos filtros, estrita: parâmetro desconhecido é 400). Fora do cache de resultados; ETag pela chave do cálculo mais a página.
  for (const id of LISTAS_CARDS) {
    app.get(`/metricas/${id}/cards`, {
      schema: {
        tags: ['metricas'], summary: `Cards por trás do ${id}`, querystring: queryFluxoSchema,
        response: { 200: z.union([SCHEMAS_LISTA_CARDS[id], semDadoRealSchema]), 400: erroSchema, 422: erroSchema, 500: erroSchema, 503: erroSchema },
      },
    }, async (req: FastifyRequest, resposta: FastifyReply) => {
      const q = req.query as ConsultaCalculo<FiltrosFluxo>;
      const c = await deps.servico.listarCards(id, q.filtros, q.dataReferencia === undefined ? {} : { dataReferencia: q.dataReferencia }, deps.agora());
      const page = q.page ?? 1;
      const pageSize = q.pageSize ?? PAGINA_PADRAO;
      const etag = `W/"${createHash('sha1').update(`${c.chave}|${page}|${pageSize}`).digest('hex').slice(0, 20)}"`;
      void resposta.header('cache-control', CACHE).header('etag', etag).header('x-data-referencia', c.dataReferencia)
        .header('x-versao-criterio', c.versaoCriterio);
      if (c.semDadoReal) void resposta.header('x-estado-dado', 'sem-dado-real');
      if (req.headers['if-none-match'] === etag) return resposta.code(304).send();
      if (c.semDadoReal) return c.resultado;
      return paginarLista(id, c.itens, c.dataReferencia, page, pageSize);
    });
  }
  for (const id of METRICA_IDS) {
    // Pedido 060 (P3): a métrica fora do mapa real responde 200 com o corpo "sem dado real" (motivo, sem número); o schema de saída aceita os dois.
    const resultado: ZodType = id === 'O2' ? resultadoO2PaginadoSchema : SCHEMAS_RESULTADO[id];
    const saida: ZodType = z.union([resultado, semDadoRealSchema]);
    app.get(`/metricas/${id}`, {
      schema: {
        tags: ['metricas'], summary: `Métrica ${id}`, querystring: queryDe(id),
        response: { 200: saida, 400: erroSchema, 422: erroSchema, 500: erroSchema, 503: erroSchema },
      },
    }, async (req: FastifyRequest, resposta: FastifyReply) => {
      const q = req.query as ConsultaCalculo<FiltrosMetrica>;
      const c = await deps.servico.calcular(id, q.filtros, q.dataReferencia === undefined ? {} : { dataReferencia: q.dataReferencia }, deps.agora());
      const pagina = id === 'O2' && c.semDadoReal !== true ? { page: q.page ?? 1, pageSize: q.pageSize } : null;
      const etag = `W/"${createHash('sha1').update(`${c.chave}|${JSON.stringify(pagina)}`).digest('hex').slice(0, 20)}"`;
      void resposta.header('cache-control', CACHE).header('etag', etag).header('x-data-referencia', c.dataReferencia)
        .header('x-versao-criterio', c.versaoCriterio);
      if (c.semDadoReal === true) void resposta.header('x-estado-dado', 'sem-dado-real');
      if (req.headers['if-none-match'] === etag) return resposta.code(304).send();
      return pagina === null ? c.resultado : paginarO2(c.resultado as ResultadoO2, pagina.page, pagina.pageSize);
    });
  }
  app.get('/metricas/:id', { schema: { tags: ['metricas'], summary: 'Métrica inexistente (404)', params: paramsIdSchema, response: { 404: erroSchema } } }, () => {
    throw new AppError('METRICA_NAO_ENCONTRADA', 'Métrica não encontrada.', 404);
  });
}
