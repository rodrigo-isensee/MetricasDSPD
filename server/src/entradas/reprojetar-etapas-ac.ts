import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { comTravaDaFonte } from '../plataforma/db/trava.js';
import { CODIGO } from '../plataforma/job.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { ErroReprojecao, reprojetarEtapasAcelerato } from '../modulos/acelerato/index.js';

// Entrada `pnpm --filter @metricas-dspd/server ac:reprojetar-etapas` (K-308; ADR 0027, item 7.4): refaz os intervalos por etapa (D-7) dos chamados já
// projetados com o dia útil de 8 h 48 e registra a versão de critério `099:D-7-528` (marca T2.6 de S1, S4, S9, S10 e EI), numa transação só.
// Credencial do migrador; pool com 2 conexões (a trava segura uma, a transação usa outra). Rode depois do `ref:sync-calendario`. Imprime só contagens; recusa (código 4) sem gravar nada se o calendário da
// referência difere do da montagem. Nunca imprime a URL, a senha nem o texto do erro do banco.
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const cfg = carregarConfigMigrar();
  pool = criarPool(cfg.PG_MIGRADOR_URL, { max: 2 });
  const p = pool;
  const S = montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO);
  // F4: sob a trava da fonte, exclusiva com a coleta; sem ela não grava nada e sai 3.
  const r = await comTravaDaFonte(p, 'acelerato', () => reprojetarEtapasAcelerato(p, S, () => new Date()));
  if (!r.executou) {
    process.stderr.write('ac:reprojetar-etapas falhou: coleta do Acelerato em andamento\n');
    process.exitCode = CODIGO.PARCIAL;
  } else process.stdout.write(`${JSON.stringify(r.valor)}\n`);
} catch (e) {
  const recusa = e instanceof ErroReprojecao;
  process.stderr.write(`ac:reprojetar-etapas falhou: ${recusa ? e.message : categoriaDoErro(e)}\n`);
  process.exitCode = recusa ? CODIGO.RECUSA : CODIGO.ERRO;
} finally {
  await pool?.end();
}
