import { corpoMarcacaoExibicaoSchema, marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { LevelWithSilent } from 'pino';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel, PoolLike } from '../../plataforma/db/pool.js';
import { AppError, erroSchema } from '../../plataforma/erros.js';
import { nomesAceitos, origemPermitida } from '../apontamento/hosts.js';
import { criarLimites } from './limite.js';
import { gravarMarcacao, lerMarcacao } from './servico.js';

/** Corpo máximo do `PUT` (S4): 16 KiB, o mesmo limite do `CHECK` da tabela; acima disso, 413. */
export const LIMITE_CORPO_BYTES = 16 * 1024;

/**
 * `escrita` liga o `PUT /exibicao`: o pool da conexão da API (`dspd_api`, com INSERT só de `conteudo` e `revisao_base`; decisão do dono de 10:26, sem papel nem código de
 * edição novos); sem ele a rota não existe (404). `agora` é o relógio do limite de gravações.
 */
export type DepsExibicao = {
  db: Consultavel;
  S?: Esquemas;
  escrita?: { pool: PoolLike };
  agora?: () => Date;
  /** `APONTAMENTO_REDE_LOCAL` e `APONTAMENTO_HOSTS`: nomes aceitos no `Host` e no `Origin` do `PUT` (além do loopback), contra DNS rebinding. */
  redeLocal?: string;
  hosts?: readonly string[];
};

/** Sem parâmetros: qualquer um reprova a validação. */
const semQuerySchema = z.object({}).strict();

/**
 * `GET /exibicao` (pedidos 117 e 122, B3a; ADR 0040): a marcação vigente para todos, sem login (o painel não tem). Sem linha na tabela, `MARCACAO_PADRAO`.
 * `no-cache`: a tela decide pelo valor mais novo e tem cópia local para o prazo dela. `PUT /exibicao` (B3b-2): só com `deps.escrita`, em `rotaEscrita`.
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
  if (deps.escrita !== undefined) await app.register((e) => rotaEscrita(e, deps, deps.escrita as NonNullable<DepsExibicao['escrita']>));
}

/**
 * `PUT /exibicao` (B3b-2; ADR 0040, S3 a S6): corpo `{ revisao, paineis }` com os dois controles (lugar e desabilitar) de uma vez, sem código de edição (decisão do dono de 10:26: tudo fica exposto por enquanto). Contexto próprio
 * para que o parser valha só aqui. Ordem: parser (415, 413) -> limite de gravações (429)
 * -> schema estrito (400) -> transação (409, 200). Sem cookie, sem sessão, sem CORS: nenhuma resposta leva `Access-Control-Allow-*`. Os logs `exibicao.gravada` e
 * `exibicao.recusada` não levam IP nem o conteúdo da marcação; saem pelo logger da aplicação, porque o log de requisição do Fastify traz o endereço do cliente e esta
 * rota o silencia (`logLevel: 'warn'`).
 */
async function rotaEscrita(e: FastifyInstance, deps: DepsExibicao, escrita: NonNullable<DepsExibicao['escrita']>): Promise<void> {
  const agora = deps.agora ?? (() => new Date());
  const limites = criarLimites();
  const log = e.log;
  // Silencia o log de requisição (traz o IP) sem baixar um nível mais restrito que o da aplicação (`silent`, `error`, `fatal` valem como estão).
  const nivelDaRota = (['info', 'debug', 'trace'].includes(log.level) ? 'warn' : log.level) as LevelWithSilent;
  const recusar = (req: FastifyRequest, motivo: 'limite' | 'corpo' | 'revisao' | 'origem'): void => { log.info({ requestId: req.id, motivo }, 'exibicao.recusada'); };
  // Só `application/json` (S3): sem o parser de texto, outro tipo dá 415. O parser de JSON do Fastify recusa `__proto__` e valor mal formado (400).
  e.removeContentTypeParser('text/plain');
  // A3 (S3 do 117): `Host` e `Origin` na lista fechada (a mesma da aba Apontamento), contra DNS rebinding. O valor recebido nunca é devolvido nem logado.
  const aceitos = nomesAceitos(deps.redeLocal, deps.hosts);
  e.addHook('onRequest', (req, resposta, pronto) => {
    if (origemPermitida(req.headers.host, req.headers.origin, aceitos)) return pronto();
    recusar(req, 'origem');
    void resposta.code(421).send({ error: { code: 'ORIGEM_NAO_PERMITIDA', message: 'Origem não permitida.' } });
    return undefined;
  });
  e.addHook('preValidation', (req, _resposta, pronto) => {
    if (limites.gravacoesEsgotadas(agora().getTime())) {
      recusar(req, 'limite');
      pronto(new AppError('LIMITE_EXCEDIDO', 'Limite de gravações por hora atingido. Tente de novo mais tarde.', 429));
      return;
    }
    pronto();
  });
  // Corpo fora do contrato, grande demais ou de tipo errado: erros do Fastify, não do serviço.
  e.addHook('onError', (req, _resposta, erro, pronto) => {
    if (!(erro instanceof AppError)) recusar(req, 'corpo');
    pronto();
  });
  const r = e.withTypeProvider<ZodTypeProvider>();
  r.put('/exibicao', {
    logLevel: nivelDaRota,
    bodyLimit: LIMITE_CORPO_BYTES,
    schema: {
      tags: ['exibicao'], summary: 'Grava a marcação de exibição (lugar e habilitada de cada cartão, para todos)',
      description: `Sem código de edição. Corpo \`{ revisao, paineis }\`; \`revisao\` é a da última leitura (409 se estiver velha).`,
      body: corpoMarcacaoExibicaoSchema,
      response: { 200: marcacaoExibicaoSchema, 400: erroSchema, 409: erroSchema, 413: erroSchema, 415: erroSchema, 421: erroSchema, 429: erroSchema, 500: erroSchema },
    },
  }, async (req, resposta) => {
    const r = await gravarMarcacao(escrita.pool, req.body, deps.S);
    void resposta.header('cache-control', 'no-store');
    if (r.tipo === 'revisao-velha') {
      recusar(req, 'revisao');
      throw new AppError('REVISAO_DESATUALIZADA', 'A marcação mudou desde a sua leitura. Recarregue e grave de novo.', 409);
    }
    if (r.tipo === 'igual') return r.marcacao;
    limites.registrarGravacao(agora().getTime());
    log.info({ requestId: req.id, versaoId: r.marcacao.revisao, revisaoBase: r.revisaoBase, ...r.resumo }, 'exibicao.gravada');
    return r.marcacao;
  });
}
