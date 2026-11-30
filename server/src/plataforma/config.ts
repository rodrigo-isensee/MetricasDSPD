import { z } from 'zod';
import { PREFIXO_VALIDO } from './db/esquemas.js';
import { urlDoPapel } from './db/pool.js';
import { ErroConfiguracao } from './categoria-erro.js';
import { faixaPrivada } from './faixas-ip.js';
import { modeloDeLinkValido } from './link-card.js';

/**
 * Configuração por variáveis de ambiente, validada na inicialização (falha rápida). Cada entrada lê só o que usa:
 * a `api` nunca recebe a credencial do coletor (ADR 0014). A mensagem de erro cita só os NOMES das variáveis,
 * nunca valores (URLs trazem senha).
 */
const urlPg = z.string().regex(/^postgres(ql)?:\/\/\S+$/, 'URL postgres inválida');
/** Variável presente mas vazia (Compose sem o valor) = não definida. */
const vazioIndefinido = <T extends z.ZodType>(esquema: T) => z.preprocess((v) => (v === '' ? undefined : v), esquema);
const comum = {
  // Prefixo inválido recusa a partida pelo NOME da variável (K-311); o valor nunca vai à mensagem.
  DSPD_SCHEMA_PREFIXO: z.string().regex(new RegExp(`^(?:${PREFIXO_VALIDO.source})?$`)).default(''),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
};

export const FONTES = ['businessmap', 'acelerato'] as const;
export type Fonte = (typeof FONTES)[number];

/**
 * Endereço único de IPv4 privado (10/8, 172.16/12, 192.168/16) da máquina do dono na rede local (ADR 0020, R4-5). Recusa `0.0.0.0`, `::`, faixa
 * (CIDR), lista, nome de host e endereço público.
 */
const octeto = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
// P-110-27: nome DNS sem esquema, sem porta e sem curinga (rótulos de 1 a 63 caracteres; total até 253). Comparado em minúscula.
const NOME_DNS = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;
// R7-2: o último rótulo começa por letra, o que recusa IPv4 (inclusive 0.0.0.0), inteiro decimal (2130706433) e IPv6; IP tem lugar próprio em APONTAMENTO_REDE_LOCAL.
const ULTIMO_ROTULO_COM_LETRA = /(?:^|\.)[a-z][^.]*$/i;
const MSG_NOMES = 'lista de nomes DNS separados por vírgula, sem IP, esquema, porta ou curinga';
const listaDeNomes = z.preprocess(
  (v) => (typeof v === 'string' ? (v.trim() === '' ? undefined : v.split(',').map((n) => n.trim())) : v),
  // Mensagem fixa: o valor recebido nunca entra no erro.
  z.array(z.string().regex(NOME_DNS, MSG_NOMES).regex(ULTIMO_ROTULO_COM_LETRA, MSG_NOMES).transform((n) => n.toLowerCase())).optional(),
);
// P-110-36 (R8-1): faixas CIDR IPv4 privadas; as dos proxies com prefixo mínimo /16 (a confirmar com a rede de pods real, ponto S-3). Mensagem fixa, sem valor.
const listaDeFaixas = (prefixoMin: number) => z.preprocess(
  (v) => (typeof v === 'string' ? (v.trim() === '' ? undefined : v.split(',').map((n) => n.trim())) : v),
  z.array(z.string().refine((f) => faixaPrivada(f, prefixoMin) !== null, 'lista de faixas CIDR IPv4 privadas separadas por vírgula, cada uma com o endereço de rede (sem bits de host ligados)')).optional(),
);
const IPV4_PRIVADO = new RegExp(`^(?:10\\.${octeto}\\.${octeto}\\.${octeto}|172\\.(?:1[6-9]|2\\d|3[01])\\.${octeto}\\.${octeto}|192\\.168\\.${octeto}\\.${octeto})$`);
/** Endereços em que o servidor pode escutar com o nome real ligado (R4-5): só a própria máquina. */
const HOSTS_LOOPBACK = ['127.0.0.1', '::1'] as const;

const esquemaApi = z.object({
  ...comum,
  PG_API_URL: urlPg,
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  // Pedido 060 (P2): a API serve só dado real. O modo mock só sobe por ativação explícita, e só com o nome do ambiente de homologação
  // (os testes e o E2E ativam por injeção em `buildApp`, nunca por variável). Qualquer outro valor recusa a partida.
  DSPD_MODO_MOCK: vazioIndefinido(z.literal('homologacao').optional()),
  HOST: z.string().min(1).default('0.0.0.0'),
  // K-620: modelo do endereço do card no BusinessMap, não secreto (`{card}` obrigatório, `{quadro}` opcional). Inválido recusa a partida pelo NOME; o valor nunca vai à mensagem.
  BUSINESSMAP_URL_CARD: vazioIndefinido(z.string().refine(modeloDeLinkValido, 'modelo https com {card}, sem credencial nem localhost').optional()),
  // Webhook do BusinessMap (S-12): as duas variáveis juntas ligam a rota; nenhuma, a rota não existe.
  PG_WEBHOOK_URL: vazioIndefinido(urlPg.optional()),
  WEBHOOK_BM_SEGREDO: vazioIndefinido(z.string().min(16, 'segredo curto').optional()),
  // Aba Apontamento (pedido 059, ADR 0020 revisão 4, R4-5). A rota só existe com a URL do papel `dspd_api_apontamento`. `APONTAMENTO_NOMES`
  // NÃO usa `vazioIndefinido`: valor vazio ou diferente de 0 e 1 recusa a partida (CA-AP-4); ausente = desligado.
  PG_APONTAMENTO_URL: vazioIndefinido(urlPg.optional()),
  APONTAMENTO_NOMES: z.enum(['0', '1']).default('0'),
  // Aba Capacidade do Tático (pedido 119, ADR 0020 revisão 12, R12-2 e R12-3): a rota só existe com a URL do papel `dspd_api_capacidade`. O nome da pessoa segue o MESMO
  // `APONTAMENTO_NOMES` e as mesmas listas de `Host` e de rede interna da aba Apontamento (R12-3: não entra variável nova de nome nem de rede).
  PG_CAPACIDADE_URL: vazioIndefinido(urlPg.optional()),
  // Tela Regularidade do apontamento (pedido 113, ADR 0020 R10-8): lida só na partida, no molde do `APONTAMENTO_NOMES` (valor vazio ou fora de 0 e 1 recusa a
  // partida; ausente = desligado). Desligada, `GET /api/apontamento/regularidade` responde 404 sem corpo. Produção: '0' literal até o dono decidir ligar.
  REGULARIDADE_APONTAMENTO: z.enum(['0', '1']).default('0'),
  APONTAMENTO_REDE_LOCAL: vazioIndefinido(z.string().regex(IPV4_PRIVADO, 'um IPv4 privado específico').optional()),
  APONTAMENTO_PUBLICACAO_LOOPBACK: vazioIndefinido(z.literal('1').optional()),
  // P-110-27: nomes DNS oficiais aceitos no `Host` e no `Origin` da aba (comparação exata); não afeta `escutaSegura`. Vazia ou ausente = só os locais.
  APONTAMENTO_HOSTS: listaDeNomes,
  // P-110-36: origem do cliente que pode ver o nome real em ambiente compartilhado. As duas juntas ou nenhuma; só a `api` lê.
  APONTAMENTO_REDE_INTERNA: listaDeFaixas(0),
  APONTAMENTO_PROXIES: listaDeFaixas(16),
}).superRefine((v, ctx) => {
  // Guarda de partida (R4-5): com o nome real ligado, a API só escuta onde só o dono (ou a rede local declarada) a alcança.
  const escutaSegura = (HOSTS_LOOPBACK as readonly string[]).includes(v.HOST) || v.HOST === v.APONTAMENTO_REDE_LOCAL
    || (v.HOST === '0.0.0.0' && v.APONTAMENTO_PUBLICACAO_LOOPBACK === '1');
  const comRede = v.APONTAMENTO_REDE_INTERNA !== undefined && v.APONTAMENTO_PROXIES !== undefined;
  // R8-1: em ambiente compartilhado (APONTAMENTO_HOSTS) com as duas listas, o perímetro é a conferência por pedido e a guarda de escuta não se aplica.
  if (v.APONTAMENTO_NOMES === '1' && !escutaSegura && !(v.APONTAMENTO_HOSTS !== undefined && comRede)) {
    ctx.addIssue({ code: 'custom', path: ['HOST'], message: 'APONTAMENTO_NOMES=1 exige HOST em 127.0.0.1, ::1 ou APONTAMENTO_REDE_LOCAL (ou 0.0.0.0 com APONTAMENTO_PUBLICACAO_LOOPBACK=1)' });
  }
  // R8-1 (substitui a R7-4): nome real com lista de hosts (ambiente compartilhado) só com as duas listas de origem. Mensagem fixa, sem valor.
  if (v.APONTAMENTO_NOMES === '1' && v.APONTAMENTO_HOSTS !== undefined && !comRede) {
    for (const path of ['APONTAMENTO_NOMES', 'APONTAMENTO_REDE_INTERNA', 'APONTAMENTO_PROXIES'] as const)
      ctx.addIssue({ code: 'custom', path: [path], message: 'APONTAMENTO_NOMES=1 com APONTAMENTO_HOSTS exige APONTAMENTO_REDE_INTERNA e APONTAMENTO_PROXIES' });
  }
  if ((v.APONTAMENTO_REDE_INTERNA === undefined) !== (v.APONTAMENTO_PROXIES === undefined)) {
    ctx.addIssue({ code: 'custom', path: [v.APONTAMENTO_REDE_INTERNA === undefined ? 'APONTAMENTO_REDE_INTERNA' : 'APONTAMENTO_PROXIES'], message: 'defina APONTAMENTO_REDE_INTERNA e APONTAMENTO_PROXIES juntas ou nenhuma' });
  }
  if ((v.PG_WEBHOOK_URL === undefined) !== (v.WEBHOOK_BM_SEGREDO === undefined)) {
    ctx.addIssue({ code: 'custom', path: [v.PG_WEBHOOK_URL === undefined ? 'PG_WEBHOOK_URL' : 'WEBHOOK_BM_SEGREDO'], message: 'defina as duas do webhook ou nenhuma' });
  }
});
const esquemaWorker = z.object({
  ...comum,
  PG_COLETOR_URL: urlPg,
  WORKER_FONTES: z
    .string()
    .default(FONTES.join(','))
    .transform((s) => s.split(',').map((x) => x.trim()).filter((x) => x !== ''))
    .pipe(z.array(z.enum(FONTES)).min(1)),
  WORKER_INTERVALO_MS: z.coerce.number().int().min(1000).default(15_000),
});
const esquemaMigrar = z.object({ ...comum, PG_MIGRADOR_URL: urlPg });
/** Papel de referência (`dspd_ref`): só INSERT de vigência e UPDATE de `vigente_ate` nas tabelas `ref_`. */
const esquemaRef = z.object({ ...comum, PG_REF_URL: urlPg });
/** K-600 L4 (`bm:pessoa-setor-sync`): lê com `dspd_coletor` (READ ONLY) e grava com `dspd_ref`. Sem chave do BusinessMap: o comando não chama a API (M4.5). */
const esquemaPessoaSetor = z.object({ ...comum, PG_COLETOR_URL: urlPg, PG_REF_URL: urlPg });

/** https sempre, sem credencial, consulta nem fragmento (a chave vai no cabeçalho e não pode trafegar em claro). */
const urlHttps = z.string().refine((v) => {
  const u = URL.canParse(v) ? new URL(v) : undefined;
  return u !== undefined && u.protocol === 'https:' && u.username === '' && u.password === '' && u.search === '' && u.hash === '';
}, 'URL https inválida');
/**
 * Coletor do BusinessMap (F0 do plano 052). Só a coleta lê estas variáveis; a `api` nunca as recebe. A apikey é a do
 * dono (Q-5 = B): só no `.env` da máquina dele, nunca em log. O limite por minuto não passa de 25 (folga sob os 30 da API).
 */
/** P-113-TIPOS = 2a: `ligado` grava o nome real do tipo; ausente, vazio ou `desligado` (padrão) grava a categoria agregada. Sem segredo. */
const chaveTiposNomeReal = vazioIndefinido(z.enum(['ligado', 'desligado']).default('desligado')).transform((v) => v === 'ligado');
const esquemaBusinessMap = z.object({
  ...comum,
  BUSINESSMAP_URL_BASE: urlHttps,
  BUSINESSMAP_APIKEY: z.string().min(1),
  BUSINESSMAP_QUADROS_IDS: vazioIndefinido(z.string().regex(/^\d+(,\d+)*$/).optional()).transform((v) => [...new Set(v?.split(',').map(Number) ?? [])]),
  BUSINESSMAP_LIMITE_POR_MINUTO: vazioIndefinido(z.coerce.number().int().min(1).max(25).default(25)),
  BUSINESSMAP_TIMEOUT_MS: vazioIndefinido(z.coerce.number().int().min(1000).max(120_000).default(30_000)),
  BUSINESSMAP_PAGINA_TAMANHO: vazioIndefinido(z.coerce.number().int().min(1).max(200).default(100)),
  BM_TIPOS_NOME_REAL: chaveTiposNomeReal,
});

/**
 * Comando manual da coleta (F3): a configuração do BusinessMap mais as URLs dos papéis `dspd_coletor` (cards, controle) e `dspd_ref`
 * (só a carga da referência). Sem `PG_REF_URL`, a do `dspd_ref` sai da do coletor trocando o papel e a senha (`DSPD_PWD_REF`).
 */
const esquemaColetaBusinessMap = esquemaBusinessMap
  .extend({
    PG_COLETOR_URL: urlPg, PG_REF_URL: vazioIndefinido(urlPg.optional()), DSPD_PWD_REF: vazioIndefinido(z.string().min(1).optional()),
    // Pedido 059 (ADR 0020 revisão 4, R4-6): sal do HMAC da lista de supressão; a coleta do worklog exige 32 caracteres ou mais (sem ele, não roda).
    PESSOA_ELIMINADA_SAL: vazioIndefinido(z.string().min(32).optional()),
  })
  .superRefine((v, ctx) => {
    if (v.PG_REF_URL === undefined && v.DSPD_PWD_REF === undefined) ctx.addIssue({ code: 'custom', path: ['PG_REF_URL'], message: 'defina PG_REF_URL ou DSPD_PWD_REF' });
  })
  .transform((v) => ({ ...v, PG_REF_URL: v.PG_REF_URL ?? urlDoPapel(v.PG_COLETOR_URL, 'dspd_ref', v.DSPD_PWD_REF!) }));

/**
 * Comando manual da coleta do worklog (pedido 059, E2.19): a configuração do BusinessMap mais o banco do `dspd_coletor` e o sal da lista de
 * supressão, que aqui é obrigatório (sem ele a coleta não roda: não há recoleta sem supressão, ADR 0020 R4-6).
 */
const esquemaApontamentoBusinessMap = esquemaBusinessMap.extend({ PG_COLETOR_URL: urlPg, PESSOA_ELIMINADA_SAL: z.string().min(32) });

/** Carga e portão do primeiro toque (pedido 105, B7b): a configuração do BusinessMap mais o banco do `dspd_coletor`. Sem sal (o toque não resolve pessoa) nem papel de referência. */
const esquemaToqueBusinessMap = esquemaBusinessMap.extend({ PG_COLETOR_URL: urlPg });

/** Eliminação a pedido (059, A4): só o banco do dono dos objetos (`dspd_migrador`) e o sal da lista de supressão. Não lê a chave do BusinessMap. */
const esquemaEliminacaoPessoa = z.object({ ...comum, PG_MIGRADOR_URL: urlPg, PESSOA_ELIMINADA_SAL: z.string().min(32) });

/** Projetor do BusinessMap (F4): só o banco do coletor. Não lê a chave nem a URL do BusinessMap: reprojetar nunca chama a API. */
const esquemaProjetorBusinessMap = z.object({ ...comum, PG_COLETOR_URL: urlPg, BM_TIPOS_NOME_REAL: chaveTiposNomeReal });

function validar<T extends z.ZodType>(esquema: T, env: NodeJS.ProcessEnv): z.output<T> {
  const r = esquema.safeParse(env);
  if (r.success) return r.data;
  const nomes = [...new Set(r.error.issues.map((i) => String(i.path[0] ?? '?')))];
  // A6 (E1.162): HOST recusado pela guarda de escuta leva uma razão fixa, sem valor (nunca o endereço configurado).
  const razao = r.error.issues.some((i) => i.path[0] === 'HOST' && i.code === 'custom') ? RAZAO_HOST : '';
  throw new ErroConfiguracao(`Configuração inválida (variáveis: ${nomes.join(', ')})${razao}`, nomes);
}
const RAZAO_HOST = '; razão: com o nome real ligado, a escuta fora da própria máquina e da rede local declarada expõe a pessoa à rede';

export type ConfigApi = z.output<typeof esquemaApi>;
export type ConfigWorker = z.output<typeof esquemaWorker>;
export type ConfigMigrar = z.output<typeof esquemaMigrar>;
export type ConfigRef = z.output<typeof esquemaRef>;
export type ConfigPessoaSetor = z.output<typeof esquemaPessoaSetor>;
export type ConfigBusinessMap = z.output<typeof esquemaBusinessMap>;
export type ConfigProjetorBusinessMap = z.output<typeof esquemaProjetorBusinessMap>;
export type ConfigColetaBusinessMap = z.output<typeof esquemaColetaBusinessMap>;
export type ConfigApontamentoBusinessMap = z.output<typeof esquemaApontamentoBusinessMap>;
export type ConfigToqueBusinessMap = z.output<typeof esquemaToqueBusinessMap>;
export type ConfigEliminacaoPessoa = z.output<typeof esquemaEliminacaoPessoa>;
/** Variáveis que ligavam o mock na API e saíram no pedido 060: a presença (mesmo vazia) recusa a partida, para que um `.env` antigo não religue o mock em silêncio. */
export const VARIAVEIS_REMOVIDAS_API = ['DADOS_FONTE', 'DSPD_SCHEMA_PREFIXO_SEED'] as const;

export const carregarConfigApi = (env: NodeJS.ProcessEnv = process.env): ConfigApi => {
  const removidas = VARIAVEIS_REMOVIDAS_API.filter((nome) => env[nome] !== undefined);
  if (removidas.length > 0) {
    throw new ErroConfiguracao(`Configuração inválida (variáveis: ${removidas.join(', ')}): variável removida no pedido 060; a API serve só dado real. Tire a linha do ambiente`, removidas);
  }
  return validar(esquemaApi, env);
};
export const carregarConfigWorker = (env: NodeJS.ProcessEnv = process.env): ConfigWorker => validar(esquemaWorker, env);
export const carregarConfigPessoaSetor = (env: NodeJS.ProcessEnv = process.env): ConfigPessoaSetor => validar(esquemaPessoaSetor, env);
export const carregarConfigRef = (env: NodeJS.ProcessEnv = process.env): ConfigRef => validar(esquemaRef, env);
export const carregarConfigMigrar = (env: NodeJS.ProcessEnv = process.env): ConfigMigrar => validar(esquemaMigrar, env);
export const carregarConfigColetaBusinessMap = (env: NodeJS.ProcessEnv = process.env): ConfigColetaBusinessMap => validar(esquemaColetaBusinessMap, env);
export const carregarConfigBusinessMap = (env: NodeJS.ProcessEnv = process.env): ConfigBusinessMap => validar(esquemaBusinessMap, env);
export const carregarConfigProjetorBusinessMap = (env: NodeJS.ProcessEnv = process.env): ConfigProjetorBusinessMap => validar(esquemaProjetorBusinessMap, env);
export const carregarConfigApontamentoBusinessMap = (env: NodeJS.ProcessEnv = process.env): ConfigApontamentoBusinessMap => validar(esquemaApontamentoBusinessMap, env);
export const carregarConfigToqueBusinessMap = (env: NodeJS.ProcessEnv = process.env): ConfigToqueBusinessMap => validar(esquemaToqueBusinessMap, env);
export const carregarConfigEliminacaoPessoa = (env: NodeJS.ProcessEnv = process.env): ConfigEliminacaoPessoa => validar(esquemaEliminacaoPessoa, env);
