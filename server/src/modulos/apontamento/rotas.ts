import { consultaApontamentoSchema, consultaRegularidadeSchema, respostaApontamentoSchema, respostaRegularidadeSchema } from '@metricas-dspd/contratos';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { AppError, erroSchema, tratarErro } from '../../plataforma/erros.js';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { nomesAceitos, origemPermitida } from './hosts.js';
import { clienteNaRedeInterna, type RedeDaAba } from './rede.js';
import { montarRegularidade } from './regularidade.js';
import { montarApontamento } from './servico.js';

// Pedido 059 (K-193), ADR 0020 revisão 4, R4-5: rota única `GET /api/apontamento` (docs/api/apontamento.md). Consulta estrita (chave desconhecida = 400),
// `Cache-Control: no-store` em toda resposta do módulo, `Host`/`Origin` fora da lista fechada = 421 sem corpo e sem eco, nenhum log de corpo nem de
// resposta, CORS fechado (nenhum cabeçalho `Access-Control-*`). Sem autenticação até o login pelo AD (decisão do dono).

export type DepsApontamento = {
  /** Pool do papel `dspd_api_apontamento` (ou dublê de teste); aberto só neste módulo (`abrirPoolApontamento`). */
  db: Consultavel;
  S?: Esquemas;
  agora: () => Date;
  /** `APONTAMENTO_NOMES` ligado: o rótulo da pessoa é o nome real; desligado, "Pessoa n" (padrão). */
  nomesReais: boolean;
  /** `REGULARIDADE_APONTAMENTO` (R10-8, lido na partida): desligado (padrão), `GET /api/apontamento/regularidade` responde 404 sem corpo. */
  regularidade?: boolean;
  /** `APONTAMENTO_REDE_LOCAL`: único endereço privado aceito além do loopback no `Host` e no `Origin`. */
  redeLocal?: string;
  /** `APONTAMENTO_HOSTS`: nomes DNS oficiais do ambiente, aceitos no `Host` e no `Origin` (comparação exata). */
  hosts?: readonly string[];
  /** `APONTAMENTO_REDE_INTERNA` e `APONTAMENTO_PROXIES` (P-110-36): se presente, o nome real só sai para cliente da rede interna, conferido por pedido. */
  rede?: RedeDaAba;
};

/** Mesmo schema do contrato, mais a recusa de valor repetido nas listas (`pessoa=p1,p1`, CA-AP-6). */
const consultaDaRota = consultaApontamentoSchema.superRefine((c, ctx) => {
  for (const campo of ['pessoa', 'projeto', 'tipo', 'equipe', 'setor', 'subtarefa', 'subgrupo', 'qualidade'] as const) {
    const itens = c[campo] as string[] | undefined;
    if (itens !== undefined && new Set(itens).size !== itens.length) ctx.addIssue({ code: 'custom', path: [campo], message: 'repetido' });
  }
});

/** 400 só com caminho e código do problema: nunca `message` do schema nem o valor recebido (B-4, CA-AP-6). */
function tratarErroDaAba(erro: Error, req: FastifyRequest, resposta: FastifyReply): FastifyReply {
  if (hasZodFastifySchemaValidationErrors(erro)) {
    const details = erro.validation.map((v) => ({ path: v.instancePath.split('/').filter(Boolean).join('.'), code: v.keyword }));
    return resposta.status(400).send({ error: { code: 'VALIDATION_ERROR', message: 'Parâmetros inválidos.', details } });
  }
  return tratarErro(erro as never, req, resposta);
}

/**
 * Registro de requisição da aba: só `MÉTODO /caminho`, sem a consulta (que traz filtro de pessoa) e sem o `Host` recebido, para nenhum valor enviado
 * (nem o inválido) ir ao log (CA-AP-3, CA-AP-6). O serializador padrão do Fastify loga `url` inteira e `host`.
 */
export const serializadorDaAba = { req: (req: { method?: string; url?: string }): string => `${req.method ?? '?'} ${(req.url ?? '').split('?')[0]!}` };

export async function rotasApontamento(app: FastifyInstance, deps: DepsApontamento): Promise<void> {
  const aceitos = nomesAceitos(deps.redeLocal, deps.hosts);
  /**
   * P-110-36: lê o socket cru (independente de `trustProxy`); qualquer dúvida oculta o nome. Nenhum endereço vai ao log.
   * K-449 (A2): rede indefinida só libera o nome sem `hosts` (máquina do dono, loopback/LAN); com hosts e sem rede, o nome some (falha fechada).
   * Vale igual para a aba e para a regularidade (R10-3: conferência do nome por rede, R8-2).
   */
  const nomesDaRequisicao = (req: FastifyRequest): boolean => {
    const semHosts = deps.hosts === undefined || deps.hosts.length === 0;
    const nomesReais = deps.nomesReais && (deps.rede === undefined ? semHosts : clienteNaRedeInterna(req.raw.socket.remoteAddress, req.headers['x-forwarded-for'], deps.rede));
    if (deps.nomesReais && !nomesReais) req.log.info({ codigo: 'nome-oculto-fora-da-rede' }, 'nome da pessoa ocultado: cliente fora da rede interna');
    return nomesReais;
  };
  await app.register(async (i) => {
    i.setErrorHandler(tratarErroDaAba);
    // Nada de cache em resposta alguma da aba (CA-AP-7), nem a 421, a 400 ou a 500.
    i.addHook('onSend', (_req, reply, _payload, pronto) => {
      void reply.header('cache-control', 'no-store');
      pronto();
    });
    // R4-5: valida antes de qualquer outra coisa, com o interruptor de nome ligado ou desligado. O valor recebido nunca é devolvido nem logado.
    i.addHook('onRequest', (req, reply, pronto) => {
      if (origemPermitida(req.headers.host, req.headers.origin, aceitos)) return pronto();
      req.log.warn({ codigo: 'host-ou-origin-fora-da-lista' }, 'requisição recusada com 421');
      void reply.code(421).send();
      return undefined;
    });
    i.withTypeProvider<ZodTypeProvider>().get('/api/apontamento', {
      schema: {
        tags: ['apontamento'], summary: 'Aba Apontamento: horas apontadas no BusinessMap (capacidade, utilização e distribuição do tempo do time)',
        querystring: consultaDaRota, response: { 200: respostaApontamentoSchema, 400: erroSchema, 500: erroSchema },
      },
    }, async (req) => {
      try {
        const nomesReais = nomesDaRequisicao(req);
        return await montarApontamento({ db: deps.db, S: deps.S ?? esquemasDoAmbiente(), agora: deps.agora, nomesReais }, req.query);
      } catch (e) {
        // Só a classe e o SQLSTATE vão ao log: a mensagem do driver pode trazer valor (nome, id) e nunca é repassada.
        req.log.error({ erro: (e as Error).constructor.name, sqlstate: (e as { code?: unknown }).code }, 'falha na consulta da aba Apontamento');
        throw new AppError('INTERNAL_ERROR', 'Erro interno.', 500);
      }
    });
    // Regularidade do apontamento (pedido 113, ADR 0020 R10-3 e R10-8): rota irmã, no mesmo escopo (mesmo `Host`/`Origin`, `no-store`, erro sem eco e log sem consulta).
    // Consulta própria e fechada (nenhuma chave aceita); o corpo é uma resposta única com todas as pessoas (55b). Interruptor desligado: 404 sem corpo, antes de validar
    // a consulta e sem dizer por quê. Nada de pessoa, rótulo ou corpo vai ao log.
    i.withTypeProvider<ZodTypeProvider>().get('/api/apontamento/regularidade', {
      onRequest: (_req, reply, pronto) => {
        if (deps.regularidade === true) return pronto();
        void (reply as unknown as FastifyReply).code(404).send();
        return undefined;
      },
      schema: {
        tags: ['apontamento'], summary: 'Regularidade do apontamento por pessoa e mês (quatro classes de dia útil contra a jornada; não é controle de ponto)',
        querystring: consultaRegularidadeSchema, response: { 200: respostaRegularidadeSchema, 400: erroSchema, 500: erroSchema },
      },
    }, async (req) => {
      try {
        return await montarRegularidade({ db: deps.db, S: deps.S ?? esquemasDoAmbiente(), agora: deps.agora, nomesReais: nomesDaRequisicao(req) });
      } catch (e) {
        // Só a classe e o SQLSTATE vão ao log (a mensagem do driver pode trazer valor) e nunca é repassada.
        req.log.error({ erro: (e as Error).constructor.name, sqlstate: (e as { code?: unknown }).code }, 'falha na consulta da regularidade do apontamento');
        throw new AppError('INTERNAL_ERROR', 'Erro interno.', 500);
      }
    });
  }, { logSerializers: serializadorDaAba });
}
