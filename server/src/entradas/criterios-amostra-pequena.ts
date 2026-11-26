import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { DATA_VIGENCIA_AMOSTRA_PEQUENA, DATA_VIGENCIA_AMOSTRA_PEQUENA_APONTAMENTO, dataCivilValida, registrarCriterioAmostraPequena } from '../modulos/referencia/index.js';

// Entrada `criterios-amostra-pequena [AAAA-MM-DD]` (pedido 113, K-592 L5, ADR 0039 §5): registra em `ref_versao_criterio` a versão `113:amostra-pequena` (T2.6), uma linha por domínio (businessmap, acelerato, pesquisa), com a data de vigência (padrão: 2026-11-23, o dia das decisões 4a e 11a do dono; informe outra se a vigência for outra). Usa o migrador (dono da referência); idempotente. Imprime só as referências gravadas; na falha, só a categoria de `categoriaDoErro` (nunca pilha, host, porta nem usuário).
// O `.env` da raiz é lido só aqui, pelo programa, como em `bm:ref-sync-apontamento`; nada dele é impresso. Uso: `pnpm --filter @metricas-dspd/server run criterios-amostra-pequena <data>`.
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
try {
  process.loadEnvFile(join(raiz, '.env'));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
    process.stderr.write(`falha ao ler o .env (${(e as NodeJS.ErrnoException).code ?? 'erro'})\n`);
    process.exit(2);
  }
}
const dia = process.argv[2] ?? DATA_VIGENCIA_AMOSTRA_PEQUENA;
const diaApontamento = process.argv[3] ?? (process.argv[2] === undefined ? DATA_VIGENCIA_AMOSTRA_PEQUENA_APONTAMENTO : dia);
if (!dataCivilValida(dia) || !dataCivilValida(diaApontamento) || process.argv.length > 4) {
  process.stderr.write('uso: criterios-amostra-pequena [AAAA-MM-DD [AAAA-MM-DD do Apontamento]]\n');
  process.exit(2);
}
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const cfg = carregarConfigMigrar();
  pool = criarPool(cfg.PG_MIGRADOR_URL, { max: 1 });
  const gravadas = await registrarCriterioAmostraPequena(pool, montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO), dia, new Date(), diaApontamento);
  process.stdout.write(`${JSON.stringify({ vigenteDesde: dia, vigenteDesdeApontamento: diaApontamento, gravadas })}\n`);
} catch (e) {
  process.stderr.write(`criterios-amostra-pequena falhou: ${categoriaDoErro(e)}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
