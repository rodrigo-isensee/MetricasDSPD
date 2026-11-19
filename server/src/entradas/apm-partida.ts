// Partida do Elastic APM: na imagem compilada (sem tsx) é `node --import ./dist/entradas/apm-partida.js`; em desenvolvimento,
// `node --import tsx --import ./src/entradas/apm-partida.ts`. Sempre carregada ANTES da entrada.
// Nunca por import estático: o await de nível superior não segura os imports irmãos, e `pg`/`fastify` (ESM) só são instrumentados
// com o loader `elastic-apm-node/loader.mjs` registrado antes deles. Vale para qualquer entrada iniciada assim (api, worker,
// bm:coleta); as que não têm o `--import` (coleta.ts do Acelerato, ref-sync-*) rodam sem APM, por decisão de escopo.
// Sem `ELASTIC_APM_SERVER_URL` não registra o loader nem carrega o pacote (lógica e testes em `../plataforma/apm.ts`).
// O APM depende do ambiente do processo: no Compose vem do `environment`; local, o `.env` da raiz é lido aqui, antes da entrada.
import { register } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iniciarApm } from '../plataforma/apm.js';

try {
  process.loadEnvFile(join(fileURLToPath(new URL('../../../', import.meta.url)), '.env'));
} catch {
  // Sem .env (imagem, VM) ou ilegível: a entrada trata o próprio .env; aqui só vale o ambiente do processo.
}

await iniciarApm(
  process.env,
  () => import('elastic-apm-node'),
  () => register('elastic-apm-node/loader.mjs', import.meta.url),
);
