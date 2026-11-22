import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pino } from 'pino';
import { analisarArgumentosVarredura, ErroColetaBm, executarVarredura } from '../modulos/businessmap/index.js';
import { drenarOutboxBusinessMap } from '../modulos/operacao/index.js';
import { categoriaDoErro, ErroConfiguracao } from '../plataforma/categoria-erro.js';
import { carregarConfigToqueBusinessMap } from '../plataforma/config.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { criarPool } from '../plataforma/db/pool.js';
import { ErroBusinessMap, criarClienteHttp } from '../plataforma/http.js';
import { CODIGO, instalarSinais } from '../plataforma/job.js';
import { opcoesLog } from '../plataforma/log.js';

// Entrada do `pnpm --filter @metricas-dspd/server run bm:varredura` (F5, K-530, T2.2): varredura semanal de presença dos cards e reconciliação de
// contagem (`ctl_reconciliacao`), só GET `/cards` com `fields` mínimo. Pensada para a agenda semanal, mas SEM agendamento aqui: registrar o timer em
// produção é do dono. Usa a configuração do BusinessMap mais o banco do `dspd_coletor` (sem sal nem papel de referência: não resolve pessoa).
// O `.env` da raiz é lido só aqui, pelo programa; nada dele é impresso. A saída em JSON traz contagens e códigos.
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
try {
  process.loadEnvFile(join(raiz, '.env'));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
    process.stderr.write(`falha ao ler o .env (${(e as NodeJS.ErrnoException).code ?? 'erro'})\n`);
    process.exit(2);
  }
}
let pool: ReturnType<typeof criarPool> | undefined;
let drenar: (() => Promise<unknown>) | undefined;
try {
  analisarArgumentosVarredura(process.argv.slice(2));
  const cfg = carregarConfigToqueBusinessMap();
  const log = pino(opcoesLog(cfg.LOG_LEVEL));
  pool = criarPool(cfg.PG_COLETOR_URL, { statementTimeoutMs: 120_000, log: (msg, ctx) => log.warn(ctx, msg) });
  // Contrato de job (pedido 110, F3): no SIGTERM só fecha o pool (teto de `instalarSinais`) e sai 143; não drena a outbox (fica para a próxima execução).
  instalarSinais('varredura-businessmap', async () => { drenar = undefined; await pool?.end(); });
  const S = montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO);
  // Pedido 110 (E2.22): sem worker em produção, o job drena a outbox da fonte ao terminar, também no erro (roda no finally).
  drenar = () => drenarOutboxBusinessMap({ pool: pool!, S, agora: () => new Date(), log });
  const cliente = criarClienteHttp(
    { urlBase: cfg.BUSINESSMAP_URL_BASE, apikey: cfg.BUSINESSMAP_APIKEY, limitePorMinuto: cfg.BUSINESSMAP_LIMITE_POR_MINUTO, timeoutMs: cfg.BUSINESSMAP_TIMEOUT_MS, paginaTamanho: cfg.BUSINESSMAP_PAGINA_TAMANHO },
    { log: (e) => log.debug(e, 'businessmap') },
  );
  const r = await executarVarredura({
    cliente, pool, S, quadros: cfg.BUSINESSMAP_QUADROS_IDS, hostBase: new URL(cfg.BUSINESSMAP_URL_BASE).host, agora: () => new Date(), paginaTamanho: cfg.BUSINESSMAP_PAGINA_TAMANHO,
  });
  process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
  process.exitCode = r.estado === 'sucesso' ? CODIGO.OK : CODIGO.PARCIAL;
} catch (e) {
  // Configuração ausente ou inválida: só os NOMES das variáveis (K-304), nunca o valor.
  const codigo = e instanceof ErroConfiguracao ? categoriaDoErro(e) : e instanceof ErroColetaBm ? e.codigo : e instanceof ErroBusinessMap ? e.tipo : 'erro-interno';
  // `uso`, `trava` e `configuracao` trazem texto fixo nosso; o resto sai só como código
  process.stderr.write(`bm:varredura falhou: ${codigo}${e instanceof ErroColetaBm ? ` (${e.message})` : ''}\n`);
  // trava da fonte ocupada sai 3, como a coleta (contrato de job)
  process.exitCode = e instanceof ErroColetaBm && e.codigo === 'uso' ? CODIGO.USO : e instanceof ErroColetaBm && e.codigo === 'trava' ? CODIGO.PARCIAL : CODIGO.ERRO;
} finally {
  await drenar?.();
  await pool?.end();
}
