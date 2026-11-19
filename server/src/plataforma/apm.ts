// Agente Elastic APM (pedido 110, lote 4; parecer docs/security/110-elastic-apm.md, itens 1 a 11 da configuração obrigatória).
// Lógica pura e injetável: quem liga o agente é `src/entradas/apm-partida.ts`, carregado por `node --import` ANTES da entrada
// (nunca por import estático: o await de nível superior não segura os imports irmãos, e pg/fastify chegam por ESM).
// Nunca usar `elastic-apm-node/start.js`: ele liga o agente com `active` padrão e sem os filtros abaixo.

/** Único subconjunto do ambiente que chega ao agente (item 10). O resto de `ELASTIC_APM_*` é apagado (item 9). */
export const VARIAVEIS_PERMITIDAS = [
  'ELASTIC_APM_SERVER_URL',
  'ELASTIC_APM_SECRET_TOKEN',
  'ELASTIC_APM_API_KEY',
  'ELASTIC_APM_SERVICE_NAME',
  'ELASTIC_APM_ENVIRONMENT',
  'ELASTIC_APM_SERVER_CA_CERT_FILE',
] as const;

/** Lista padrão do agente 4.18 (inclusive `*principal*`), repetida porque a opção substitui o padrão em vez de somar. */
export const CAMPOS_PADRAO_AGENTE = [
  'password',
  'passwd',
  'pwd',
  'secret',
  '*key',
  '*token*',
  '*session*',
  '*credit*',
  '*card*',
  '*auth*',
  '*principal*',
  'set-cookie',
  'pw',
  'pass',
  'connect.sid',
];

/** Extras que o parecer manda acrescentar (item 4). */
export const CAMPOS_EXTRAS = ['*secret*', '*senha*', '*apikey*', '*email*', '*cookie*', 'x-webhook-secret'];

/** Padrão do agente mais os extras (item 4; segurança A1). */
export const CAMPOS_SANITIZADOS = [...CAMPOS_PADRAO_AGENTE, ...CAMPOS_EXTRAS];

export interface OpcoesAgente {
  active: true;
  captureBody: 'off';
  captureHeaders: false;
  centralConfig: false;
  cloudProvider: 'none';
  logLevel: 'warn';
  verifyServerCert: true;
  sanitizeFieldNames: string[];
}

export interface PayloadErro {
  exception?: { attributes?: unknown; [k: string]: unknown };
  log?: { param_message?: unknown; [k: string]: unknown };
  context?: { custom?: unknown; [k: string]: unknown };
  [k: string]: unknown;
}

export interface PayloadSpan {
  name?: string;
  context?: { db?: { statement?: string; [k: string]: unknown }; [k: string]: unknown };
  [k: string]: unknown;
}

export interface AgenteApm {
  start(opcoes: OpcoesAgente): unknown;
  addErrorFilter(f: (p: PayloadErro) => PayloadErro): unknown;
  addSpanFilter(f: (p: PayloadSpan) => PayloadSpan): unknown;
}

type Ambiente = Record<string, string | undefined>;

/** Item 9: apaga do ambiente toda `ELASTIC_APM_*` fora da lista permitida, para que nenhuma mude as opções fixas. */
export function limparAmbiente(env: Ambiente): void {
  const permitidas: readonly string[] = VARIAVEIS_PERMITIDAS;
  for (const nome of Object.keys(env)) {
    if (nome.startsWith('ELASTIC_APM_') && !permitidas.includes(nome)) delete env[nome];
  }
}

/** Itens 1 a 6, 10 e 11: opções fixas (`verifyServerCert` nunca `false`). */
export function opcoesFixas(): OpcoesAgente {
  return {
    active: true,
    captureBody: 'off',
    captureHeaders: false,
    centralConfig: false,
    cloudProvider: 'none',
    logLevel: 'warn',
    verifyServerCert: true,
    sanitizeFieldNames: [...CAMPOS_SANITIZADOS],
  };
}

/** Item 7 (achado A3): apaga as propriedades do erro (`detail` do `pg` traz valor de linha); mantém mensagem, tipo, código e pilha. */
export function filtroErro(payload: PayloadErro): PayloadErro {
  if (payload.exception !== undefined) delete payload.exception.attributes;
  if (payload.log !== undefined) delete payload.log.param_message;
  if (payload.context !== undefined) delete payload.context.custom;
  return payload;
}

/** Item 8 (achado A3): SQL com literal entre aspas simples perde o texto; fica o resumo (nome do span). */
export function filtroSpan(payload: PayloadSpan): PayloadSpan {
  const db = payload.context?.db;
  if (db?.statement !== undefined && db.statement.includes("'")) db.statement = payload.name ?? '';
  return payload;
}

/**
 * Liga o agente só se `ELASTIC_APM_SERVER_URL` existir (item 1): sem ela nem o loader nem o pacote são carregados.
 * Com a URL, o nome do serviço é obrigatório (review A4). `registrarLoader` registra o hook ESM do agente
 * (`elastic-apm-node/loader.mjs`), sem o qual `pg` e `fastify`, importados por ESM, não são instrumentados (review A1).
 * Devolve `true` se ligou. `carregar` importa o pacote (injetado para o teste).
 */
export async function iniciarApm(
  env: Ambiente,
  carregar: () => Promise<{ default: AgenteApm }>,
  registrarLoader: () => void = () => undefined,
): Promise<boolean> {
  if (!env.ELASTIC_APM_SERVER_URL) return false;
  if (!env.ELASTIC_APM_SERVICE_NAME) throw new Error('ELASTIC_APM_SERVICE_NAME é obrigatório quando ELASTIC_APM_SERVER_URL está definida');
  limparAmbiente(env);
  registrarLoader();
  const agente = (await carregar()).default;
  agente.start(opcoesFixas());
  agente.addErrorFilter(filtroErro);
  agente.addSpanFilter(filtroSpan);
  return true;
}

export interface AgenteFlush {
  flush(cb: (erro?: Error | null) => void): unknown;
}

/**
 * Lote 3 (F0): manda a última transação antes de o job sair. Só age com `ELASTIC_APM_SERVER_URL`; sem ela o pacote nem é importado.
 * Espera o `flush` por no máximo `tetoMs` (2 s) e nunca lança: falha de APM não muda o código de saída do job. Devolve `true` se o flush terminou a tempo.
 * Só o caminho do sinal chama esta função. Na saída normal o envio depende do `beforeExit` do agente (o cliente HTTP 4.18.0 encerra nele,
 * `lib/apm-client/http-apm-client/index.js:62-83`): job que sai normal usa `exitCode`, nunca `process.exit(0)`, que pularia o `beforeExit`.
 */
export async function descarregarApm(
  env: Ambiente = process.env,
  carregar: () => Promise<{ default: AgenteFlush }> = () => import('elastic-apm-node') as unknown as Promise<{ default: AgenteFlush }>,
  tetoMs = 2000,
): Promise<boolean> {
  if (!env.ELASTIC_APM_SERVER_URL) return false;
  let timer: NodeJS.Timeout | undefined;
  try {
    const agente = (await carregar()).default;
    const teto = new Promise<boolean>((resolver) => { timer = setTimeout(() => resolver(false), tetoMs); });
    return await Promise.race([new Promise<boolean>((resolver) => agente.flush((erro) => resolver(!erro))), teto]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
