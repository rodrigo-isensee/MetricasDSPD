// Fixture do contrato de job (F0): roda como entrada (`node --import tsx tests/fixtures/job-sinal.ts <modo>`), direto ou via `executarEntrada`.
// Modos: normal | lento (aoSair nunca termina) | pendente (aoSair encerra o fluxo principal, que põe exitCode 0 no `finally`) | surdo (ignora SIGTERM)
// | agregador (pai com `esperarFilho` e filho surdo) | sair <n> | morrer (SIGKILL em si mesmo) | pg.
import { appendFileSync, writeFileSync } from 'node:fs';
import pg from 'pg';
import { esperarFilho, executarEntrada, instalarSinais } from '../../src/plataforma/job.js';

const [modo, arg] = process.argv.slice(2);
const pronto = (): void => {
  if (process.env.JOB_PRONTO) writeFileSync(process.env.JOB_PRONTO, String(process.pid));
  process.stdout.write('pronto\n');
};
const tetoMs = Number(process.env.JOB_TETO_MS ?? 2000);
const parado = (): Promise<never> => new Promise(() => setInterval(() => undefined, 1000));

const costura = (): string[] => ['--import', 'tsx', 'tests/fixtures/job-sinal.ts'];

if (modo === 'sair') process.exit(Number(arg));
if (modo === 'morrer') process.kill(process.pid, 'SIGKILL');
if (modo === 'agregador') {
  // Pai como F1/F2: aoSair espera o filho; o teto do pai (JOB_TETO_MS) fica acima do SIGKILL do filho (JOB_FILHO_TETO_MS).
  const sinal = instalarSinais('agregador', esperarFilho, { tetoMs: tetoMs });
  await executarEntrada('filho', ['surdo'], sinal, Number(process.env.JOB_FILHO_TETO_MS ?? 300), costura);
}
if (modo === 'surdo') {
  process.on('SIGTERM', () => undefined);
  pronto();
  await parado();
}
if (modo === 'pg') {
  const cliente = new pg.Client({ connectionString: process.env.JOB_PG_URL });
  await cliente.connect();
  instalarSinais('job-pg', async () => cliente.end(), { tetoMs });
  await cliente.query('BEGIN');
  await cliente.query('SELECT pg_try_advisory_lock(hashtext($1))', ['dspd:fonte:teste']);
  await cliente.query(`INSERT INTO ${process.env.JOB_TABELA} (id) VALUES ($1)`, [process.env.JOB_LINHA]);
  pronto();
  await parado();
}
let encerrar: () => void = () => undefined;
const fluxo = new Promise<void>((resolver) => { encerrar = resolver; });
const aoSair = modo === 'lento' ? () => new Promise<void>(() => undefined) : async () => (modo === 'pendente' ? encerrar() : undefined);
instalarSinais('fixture', aoSair, { tetoMs });
pronto();
const vivo = setInterval(() => undefined, 1000);
try {
  await (modo === 'pendente' ? fluxo : parado());
} finally {
  // No `pendente` o `aoSair` encerra o fluxo e este bloco roda; o exitCode 0 vem depois de 200 ms, quando só `process.exit(143)` ainda vence.
  clearInterval(vivo);
  if (process.env.JOB_FINALLY) appendFileSync(process.env.JOB_FINALLY, 'finally');
  await new Promise((r) => setTimeout(r, 200));
  process.exitCode = 0;
}
