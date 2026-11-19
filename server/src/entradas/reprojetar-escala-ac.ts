import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { comTravaDaFonte } from '../plataforma/db/trava.js';
import { CODIGO } from '../plataforma/job.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { reprojetarEscalaAcelerato } from '../modulos/acelerato/index.js';

// Entrada `pnpm --filter @metricas-dspd/server ac:reprojetar-escala` (pedido 105, E7.238): preenche `dim_chamado.escala_p` dos chamados já
// projetados com prioridade e escala nula, a partir do staging, numa transação só e em lotes. Credencial do migrador; pool com 2 conexões (a trava segura uma, a transação usa outra). Não sobrescreve valor
// existente; repetir não muda nada. Imprime só contagens; nunca imprime a URL, a senha nem o texto do erro do banco.
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const cfg = carregarConfigMigrar();
  pool = criarPool(cfg.PG_MIGRADOR_URL, { max: 2 });
  const p = pool;
  const S = montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO);
  // F4: sob a trava da fonte, exclusiva com a coleta; sem ela não grava nada e sai 3.
  const r = await comTravaDaFonte(p, 'acelerato', () => reprojetarEscalaAcelerato(p, S, () => new Date()));
  if (!r.executou) {
    process.stderr.write('ac:reprojetar-escala falhou: coleta do Acelerato em andamento\n');
    process.exitCode = CODIGO.PARCIAL;
  } else process.stdout.write(`${JSON.stringify(r.valor)}\n`);
} catch (e) {
  process.stderr.write(`ac:reprojetar-escala falhou: ${categoriaDoErro(e)}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
