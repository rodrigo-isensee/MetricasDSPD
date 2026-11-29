import { marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { erroSchema } from '../../plataforma/erros.js';
import { lerMarcacao } from './servico.js';

export type DepsExibicao = { db: Consultavel; S?: Esquemas };

/** Sem parâmetros: qualquer um reprova a validação. */
const semQuerySchema = z.object({}).strict();

/**
 * `GET /exibicao` (pedidos 117 e 122, B3a; ADR 0040): a marcação vigente para todos, sem login (o painel não tem). Só leitura: a escrita é do B3b-2.
 * Sem linha na tabela, `MARCACAO_PADRAO`. `no-cache`: a tela decide pelo valor mais novo e tem cópia local para o prazo dela.
 */
export async function rotasExibicao(app: FastifyInstance, deps: DepsExibicao): Promise<void> {
  const r = app.withTypeProvider<ZodTypeProvider>();
  r.get('/exibicao', {
    schema: {
      tags: ['exibicao'], summary: 'Marcação de exibição vigente (lugar e habilitada de cada cartão, para todos)',
      querystring: semQuerySchema,
      response: { 200: marcacaoExibicaoSchema, 400: erroSchema, 500: erroSchema },
    },
  }, async (_req, resposta) => {
    void resposta.header('cache-control', 'no-cache');
    return lerMarcacao(deps.db, deps.S);
  });
}
