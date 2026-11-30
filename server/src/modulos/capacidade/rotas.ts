import { respostaCapacidadeSchema } from '@metricas-dspd/contratos';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { nomesAceitos, origemPermitida } from '../../plataforma/aba-hosts.js';
import { clienteNaRedeInterna, type RedeDaAba } from '../../plataforma/aba-rede.js';
import { serializadorDaAba, tratarErroDaAba } from '../../plataforma/aba-erros.js';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { AppError, erroSchema } from '../../plataforma/erros.js';
import type { ContextosDaCapacidade } from '../metricas/index.js';
import { montarCapacidade } from './montagem.js';
import { consultaCapacidadeSchema } from './schemas.js';

// Pedido 119 (L9, ADR 0020 R12-3, no molde da R4-5 e da R10-3): `GET /api/v1/tatico/capacidade` (docs/api/capacidade.md). Consulta estrita, UMA equipe e período de até 366 dias; `Cache-Control: no-store`
// em toda resposta do módulo (200, 400, 421 e 500); `Host` e `Origin` fora da lista fechada = 421 sem corpo e sem eco; nenhum log de corpo, de consulta nem de resposta (o serializador da aba
// só loga `MÉTODO /caminho`, também no caminho de erro); CORS fechado (nenhum cabeçalho `Access-Control-*`). Sem autenticação até o login pelo AD (decisão do dono, como a aba Apontamento).

export type DepsCapacidade = {
  /** Pool do papel `dspd_api_capacidade` (ou dublê de teste); aberto só neste módulo (`abrirPoolCapacidade`) e nunca passado ao módulo `acelerato/` (A3). */
  db: Consultavel;
  S?: Esquemas;
  agora: () => Date;
  /** `APONTAMENTO_NOMES` ligado (R12-3: o mesmo interruptor da aba Apontamento): o nome é o real; desligado, "Pessoa n" e o nome nem é lido. */
  nomesReais: boolean;
  /** Contextos do BusinessMap e do Acelerato lidos pelo pool do `dspd_api` (serviço de métricas). */
  contextos: (agora: Date) => Promise<ContextosDaCapacidade>;
  /** Os mesmos `APONTAMENTO_REDE_LOCAL`, `APONTAMENTO_HOSTS` e `APONTAMENTO_REDE_INTERNA`/`APONTAMENTO_PROXIES` da aba Apontamento (R12-3: sem variável nova). */
  redeLocal?: string;
  hosts?: readonly string[];
  rede?: RedeDaAba;
};

export async function rotasCapacidade(app: FastifyInstance, deps: DepsCapacidade): Promise<void> {
  const aceitos = nomesAceitos(deps.redeLocal, deps.hosts);
  /**
   * R8-2: lê o socket cru (independente de `trustProxy`); qualquer dúvida oculta o nome. Rede indefinida só libera o nome sem `hosts` (máquina do dono, loopback ou LAN);
   * com hosts e sem rede, o nome some (falha fechada). Nenhum endereço vai ao log.
   */
  const nomesDaRequisicao = (req: FastifyRequest): boolean => {
    const semHosts = deps.hosts === undefined || deps.hosts.length === 0;
    const nomesReais = deps.nomesReais && (deps.rede === undefined ? semHosts : clienteNaRedeInterna(req.raw.socket.remoteAddress, req.headers['x-forwarded-for'], deps.rede));
    if (deps.nomesReais && !nomesReais) req.log.info({ codigo: 'nome-oculto-fora-da-rede' }, 'nome da pessoa ocultado: cliente fora da rede interna');
    return nomesReais;
  };
  await app.register(async (i) => {
    i.setErrorHandler(tratarErroDaAba);
    i.addHook('onSend', (_req, reply, _payload, pronto) => {
      void reply.header('cache-control', 'no-store');
      pronto();
    });
    // R4-5: valida antes de qualquer outra coisa, com o interruptor de nome ligado ou desligado (A7). O valor recebido nunca é devolvido nem logado.
    i.addHook('onRequest', (req, reply, pronto) => {
      if (origemPermitida(req.headers.host, req.headers.origin, aceitos)) return pronto();
      req.log.warn({ codigo: 'host-ou-origin-fora-da-lista' }, 'requisição recusada com 421');
      void reply.code(421).send();
      return undefined;
    });
    i.withTypeProvider<ZodTypeProvider>().get('/api/v1/tatico/capacidade', {
      schema: {
        tags: ['capacidade'], summary: 'Aba Capacidade do Tático: horas por categoria, Placar esforço x resultado e capacidade por pessoa (BusinessMap), com o bloco do Acelerato ao lado',
        querystring: consultaCapacidadeSchema, response: { 200: respostaCapacidadeSchema, 400: erroSchema, 500: erroSchema, 503: erroSchema },
      },
    }, async (req) => {
      try {
        return await montarCapacidade({ db: deps.db, S: deps.S ?? esquemasDoAmbiente(), agora: deps.agora, nomesReais: nomesDaRequisicao(req), contextos: deps.contextos }, req.query);
      } catch (e) {
        if (e instanceof AppError) throw e;
        // Só a classe e o SQLSTATE vão ao log: a mensagem do driver pode trazer valor (nome, id) e nunca é repassada (A7).
        req.log.error({ erro: (e as Error).constructor.name, sqlstate: (e as { code?: unknown }).code }, 'falha na consulta da aba Capacidade');
        throw new AppError('INTERNAL_ERROR', 'Erro interno.', 500);
      }
    });
  }, { logSerializers: serializadorDaAba });
}
