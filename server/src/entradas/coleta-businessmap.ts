import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pino } from 'pino';
import { analisarArgumentos, coletarApontamentos, coletarToque, ErroColetaBm, executarColeta, lerConferencia, montarDepsApontamento } from '../modulos/businessmap/index.js';
import { drenarOutboxBusinessMap } from '../modulos/operacao/index.js';
import { categoriaDoErro, ErroConfiguracao } from '../plataforma/categoria-erro.js';
import { carregarConfigColetaBusinessMap } from '../plataforma/config.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { criarPool } from '../plataforma/db/pool.js';
import { ErroBusinessMap, criarClienteHttp } from '../plataforma/http.js';
import { CODIGO, instalarSinais } from '../plataforma/job.js';
import { opcoesLog } from '../plataforma/log.js';

// Entrada do `pnpm --filter @metricas-dspd/server run bm:coleta carga-inicial|incremental` (F3, K-182): manual, sem registro na
// agenda (H-20 = C), só GET no BusinessMap. O `.env` da raiz é lido só aqui, pelo programa; nada dele é impresso. A saída em JSON
// traz contagens, códigos e as chaves de referência que pedem motivo (`motivosPendentes`, `tabela:chave`; nunca nome, id de pessoa,
// URL nem texto de erro do driver ou da API).
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
try {
  process.loadEnvFile(join(raiz, '.env'));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
    process.stderr.write(`falha ao ler o .env (${(e as NodeJS.ErrnoException).code ?? 'erro'})\n`);
    process.exit(2);
  }
}
let poolColetor: ReturnType<typeof criarPool> | undefined;
let poolRef: ReturnType<typeof criarPool> | undefined;
let drenar: (() => Promise<unknown>) | undefined;
try {
  const args = analisarArgumentos(process.argv.slice(2));
  const cfg = carregarConfigColetaBusinessMap();
  const log = pino(opcoesLog(cfg.LOG_LEVEL));
  const avisar = (msg: string, ctx: { aplicacao: string; erro: string }): void => log.warn(ctx, msg);
  poolColetor = criarPool(cfg.PG_COLETOR_URL, { statementTimeoutMs: 60_000, log: avisar });
  poolRef = criarPool(cfg.PG_REF_URL, { statementTimeoutMs: 60_000, max: 2, log: avisar });
  // Contrato de job (pedido 110, F3): no SIGTERM só fecha os pools (teto de `instalarSinais`) e sai 143; não drena a outbox (fica para a próxima execução).
  instalarSinais('coleta-businessmap', async () => { drenar = undefined; await Promise.all([poolColetor?.end(), poolRef?.end()]); });
  const cliente = criarClienteHttp(
    { urlBase: cfg.BUSINESSMAP_URL_BASE, apikey: cfg.BUSINESSMAP_APIKEY, limitePorMinuto: cfg.BUSINESSMAP_LIMITE_POR_MINUTO, timeoutMs: cfg.BUSINESSMAP_TIMEOUT_MS, paginaTamanho: cfg.BUSINESSMAP_PAGINA_TAMANHO },
    { log: (e) => log.debug(e, 'businessmap') },
  );
  const S = montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO);
  // Pedido 110 (E2.22): sem worker em produção, o job drena a outbox da fonte ao terminar, também quando a coleta falha e relança (roda no finally).
  drenar = () => drenarOutboxBusinessMap({ pool: poolColetor!, S, agora: () => new Date(), log });
  const hostBase = new URL(cfg.BUSINESSMAP_URL_BASE).host;
  const sal = cfg.PESSOA_ELIMINADA_SAL;
  const r = await executarColeta({
    cliente, poolColetor, poolRef, conf: lerConferencia(), quadros: cfg.BUSINESSMAP_QUADROS_IDS, hostBase,
    agora: () => new Date(), paginaTamanho: cfg.BUSINESSMAP_PAGINA_TAMANHO, S,
    ...(sal === undefined ? {} : { sal }),
    tiposNomeReal: cfg.BM_TIPOS_NOME_REAL,
    registrarRetentativa: (e) => log.info(e, 'businessmap'),
    avisar: (codigo, m) => { log.warn({ aviso: codigo }, m); process.stderr.write(`AVISO bm:coleta: ${m}\n`); },
    // Pedido 059 (ADR 0025 item 3): no incremental com --projetar, o worklog entra como etapa, depois dos cards e sob a mesma trava; só com o sal da
    // supressão configurado (sem ele a etapa não existe e `apontamento` sai `null`). A carga inicial do worklog tem o comando próprio `bm:apontamento`.
    // Pedido 105 (O22, ADR 0020 R6-9): o primeiro toque entra como etapa, depois da projeção, com teto de chamadas; não usa o sal (não resolve pessoa).
    etapaToque: async (pool) => coletarToque({ cliente, pool, S, hostBase, agora: () => new Date() }, { tipo: 'incremental' }),
    ...(sal === undefined ? {} : {
      etapaApontamento: async (pool) => coletarApontamentos(await montarDepsApontamento({ cliente, pool, S, sal, hostBase, agora: () => new Date() }), { tipo: 'incremental' }),
    }),
  }, args);
  process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
  // etapa do worklog que não pôde rodar (`apontamento.falha`): os cards saem no JSON e o código é 3, como em `parcial`
  process.exitCode = r.estado === 'sucesso' && !(r.apontamento !== null && 'falha' in r.apontamento) && !(r.toque !== null && 'falha' in r.toque) ? 0 : 3;
} catch (e) {
  // Configuração ausente ou inválida: só os NOMES das variáveis (K-304), nunca o valor.
  const codigo = e instanceof ErroConfiguracao ? categoriaDoErro(e) : e instanceof ErroColetaBm ? e.codigo : e instanceof ErroBusinessMap ? e.tipo : 'erro-interno';
  // `uso` e `trava` trazem texto fixo nosso; o resto sai só como código
  process.stderr.write(`bm:coleta falhou: ${codigo}${e instanceof ErroColetaBm ? ` (${e.message})` : ''}\n`);
  // trava da fonte ocupada sai 3, como o Acelerato (contrato de job)
  process.exitCode = e instanceof ErroColetaBm && e.codigo === 'uso' ? CODIGO.USO : e instanceof ErroColetaBm && e.codigo === 'trava' ? CODIGO.PARCIAL : CODIGO.ERRO;
} finally {
  await drenar?.();
  await Promise.all([poolColetor?.end(), poolRef?.end()]);
}
