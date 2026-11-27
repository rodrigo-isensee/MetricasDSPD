import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hojeEmBrasilia } from '../plataforma/data.js';
import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { dataCivilValida, registrarCriterioLimiteO1 } from '../modulos/referencia/index.js';

// Entrada `bm:criterios-limite-o1 [AAAA-MM-DD]` (pedido 118, K-621 e K-670, A3 do review): registra em `ref_versao_criterio` a versão `118:limite-o1-por-pessoa` (T2.6, métricas O1 e VISAO_GERAL, do domínio businessmap) com a data de vigência (padrão: hoje, horário de Brasília; informe o dia em que o limite de 2 por pessoa vai ao ar no painel publicado). Usa o migrador (dono da referência); idempotente. Imprime só as referências gravadas; na falha, só a categoria de `categoriaDoErro` (nunca pilha, host, porta nem usuário).
// O `.env` da raiz é lido só aqui, pelo programa, como em `bm:ref-sync-apontamento`; nada dele é impresso. Uso: `pnpm --filter @metricas-dspd/server run bm:criterios-limite-o1 <data>`.
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
try {
  process.loadEnvFile(join(raiz, '.env'));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
    process.stderr.write(`falha ao ler o .env (${(e as NodeJS.ErrnoException).code ?? 'erro'})\n`);
    process.exit(2);
  }
}
const dia = process.argv[2] ?? hojeEmBrasilia(new Date());
if (!dataCivilValida(dia) || process.argv.length > 3) {
  process.stderr.write('uso: bm:criterios-limite-o1 [AAAA-MM-DD]\n');
  process.exit(2);
}
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const cfg = carregarConfigMigrar();
  pool = criarPool(cfg.PG_MIGRADOR_URL, { max: 1 });
  const gravadas = await registrarCriterioLimiteO1(pool, montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO), dia, new Date());
  process.stdout.write(`${JSON.stringify({ vigenteDesde: dia, gravadas })}\n`);
} catch (e) {
  process.stderr.write(`bm:criterios-limite-o1 falhou: ${categoriaDoErro(e)}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
