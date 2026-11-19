// Sonda do teste `apm-partida.test.ts`: roda como entrada, com `node --import tsx --import ./src/entradas/apm-partida.ts`.
// Sobe um fastify real, faz um GET e imprime em JSON a transação do agente e se `pg.Client.prototype.query` foi instrumentado.
import fastify from 'fastify';
import pg from 'pg';
import apm from 'elastic-apm-node';

const instrumentado = (fn: unknown): boolean =>
  Object.getOwnPropertySymbols(fn as object).some((s) => s.description === 'ElasticAPMUnwrap');

const app = fastify();
let transacao: string | null = null;
app.get('/x', async () => {
  transacao = apm.currentTransaction?.name ?? null;
  return { ok: true };
});
await app.listen({ host: '127.0.0.1', port: 0 });
const { port } = app.server.address() as { port: number };
await fetch(`http://127.0.0.1:${port}/x`);
process.stdout.write(`${JSON.stringify({ transacao, pg: instrumentado(pg.Client.prototype.query) })}\n`);
await app.close();
process.exit(0);
