import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pino } from 'pino';
import { analisarArgumentosTipoPassado, ErroColetaBm, executarTipoPassado } from '../modulos/businessmap/index.js';
import { drenarOutboxBusinessMap } from '../modulos/operacao/index.js';
import { carregarConfigProjetorBusinessMap } from '../plataforma/config.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { criarPool } from '../plataforma/db/pool.js';
import { opcoesLog } from '../plataforma/log.js';

// Entrada do `pnpm --filter @metricas-dspd/server run bm:apontamento-tipo-passado [--aplicar]` (K-599 L3, pedido 113): preenche o `type_id` nulo das
// horas antigas a partir da staging, pela regra e pelo escopo da coleta. Sem `--aplicar` só conta (nada é gravado). Só o banco do coletor: não
// lê a chave do BusinessMap nem chama a API. O `.env` da raiz é lido só aqui, pelo programa; nada dele é impresso. A saída em JSON traz só contagens
// (nunca id de card, de apontamento nem de pessoa).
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
  const args = analisarArgumentosTipoPassado(process.argv.slice(2));
  const cfg = carregarConfigProjetorBusinessMap();
  const log = pino(opcoesLog(cfg.LOG_LEVEL));
  pool = criarPool(cfg.PG_COLETOR_URL, { statementTimeoutMs: 120_000, log: (msg, ctx) => log.warn(ctx, msg) });
  const S = montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO);
  // sem worker em produção (pedido 110): o job drena a outbox da fonte ao terminar, para o evento `coleta.concluida` invalidar o cache da aba
  if (args.aplicar) drenar = () => drenarOutboxBusinessMap({ pool: pool!, S, agora: () => new Date(), log });
  const r = await executarTipoPassado({ pool, S, agora: () => new Date(), aplicar: args.aplicar });
  process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
} catch (e) {
  // `uso` e `trava` trazem texto fixo nosso; o resto sai só como código
  process.stderr.write(`bm:apontamento-tipo-passado falhou: ${e instanceof ErroColetaBm ? `${e.codigo} (${e.message})` : 'erro-interno'}\n`);
  process.exitCode = e instanceof ErroColetaBm && e.codigo === 'uso' ? 2 : 1;
} finally {
  await drenar?.();
  await pool?.end();
}
