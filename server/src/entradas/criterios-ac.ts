import { hojeEmBrasilia } from '../plataforma/data.js';
import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { registrarCriteriosAcelerato } from '../modulos/referencia/index.js';

// Entrada `criterios-ac [AAAA-MM-DD]`: registra em `ref_versao_criterio` as marcas da D-7 e da D-10 (T2.6) cada uma com a sua data de vigência declarada
// na entrada (K-571, 29a); a data do comando (padrão: hoje, Brasília) vale só para as marcas sem data própria. Usa o migrador (dono da referência); idempotente. Imprime só as referências gravadas; em erro, só a categoria
// (nunca a URL, a senha nem o texto do erro do banco), como os irmãos `reprojetar-*-ac`.
const dia = process.argv[2] ?? hojeEmBrasilia(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) {
  process.stderr.write('uso: criterios-ac.ts [AAAA-MM-DD]\n');
  process.exit(2);
}
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const cfg = carregarConfigMigrar();
  pool = criarPool(cfg.PG_MIGRADOR_URL, { max: 1 });
  const gravadas = await registrarCriteriosAcelerato(pool, montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO), dia, new Date());
  process.stdout.write(`${JSON.stringify({ vigenteDesdeSemDataPropria: dia, gravadas })}\n`);
} catch (e) {
  process.stderr.write(`ac:criterios falhou: ${categoriaDoErro(e)}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
