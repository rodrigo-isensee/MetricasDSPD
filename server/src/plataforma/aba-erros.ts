import type { FastifyReply, FastifyRequest } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { tratarErro } from './erros.js';

// Pedido 059 (B-4, CA-AP-6) e 119 (R12-3): tratamento de erro e registro de requisição das abas com pessoa (Apontamento e Capacidade), num lugar só para não divergirem.

/** 400 só com caminho e código do problema: nunca `message` do schema nem o valor recebido (B-4, CA-AP-6). */
export function tratarErroDaAba(erro: Error, req: FastifyRequest, resposta: FastifyReply): FastifyReply {
  if (hasZodFastifySchemaValidationErrors(erro)) {
    const details = erro.validation.map((v) => ({ path: v.instancePath.split('/').filter(Boolean).join('.'), code: v.keyword }));
    return resposta.status(400).send({ error: { code: 'VALIDATION_ERROR', message: 'Parâmetros inválidos.', details } });
  }
  return tratarErro(erro as never, req, resposta);
}

/**
 * Registro de requisição da aba: só `MÉTODO /caminho`, sem a consulta (que traz filtro de pessoa ou de equipe) e sem o `Host` recebido, para nenhum valor enviado
 * (nem o inválido) ir ao log (CA-AP-3, CA-AP-6). O serializador padrão do Fastify loga `url` inteira e `host`.
 */
export const serializadorDaAba = { req: (req: { method?: string; url?: string }): string => `${req.method ?? '?'} ${(req.url ?? '').split('?')[0]!}` };
