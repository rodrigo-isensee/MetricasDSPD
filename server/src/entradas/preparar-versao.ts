import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PASSOS_PREPARO, PROXIMO_PASSO_VERSAO, executarPassos } from '../plataforma/db/vm-preparar.js';
import { CODIGO, esperarFilho, executarEntrada, instalarSinais } from '../plataforma/job.js';

// Entrada `preparar-versao` (lote 3, F1; Kubernetes): o preparo da base uma vez por versão (referências, reprojeções do Acelerato, critérios), em ordem e
// parando no primeiro erro, nomeando o passo. Sem `migrar` (comando à parte) e sem confirmação de backup (fica com DBA ou DevOps, P-110-12): não lê variável de backup.
// Idempotente; sem primeira carga. Imprime só o que os passos imprimem.
if (process.argv.length > 2) {
  process.stderr.write('uso: preparar-versao (sem argumentos)\n');
  process.exit(CODIGO.USO);
}
const dirServidor = fileURLToPath(new URL('../..', import.meta.url));
const sinal = instalarSinais('preparar-versao', esperarFilho, { tetoMs: 25_000 });
const passos = PASSOS_PREPARO.filter((p) => !p.opcional || existsSync(`${dirServidor}src/entradas/${p.entrada}.ts`));
const r = await executarPassos(passos, async (p, i, total) => {
  process.stdout.write(`preparar-versao: passo ${i}/${total} ${p.nome}\n`);
  return executarEntrada(p.entrada, [], sinal);
});
if (!r.ok) {
  process.stderr.write(`preparar-versao: FALHOU no passo "${r.falhou}" (código ${r.codigo}); passos feitos: ${r.feitos.join(', ') || 'nenhum'}. Nada depois dele rodou; repita depois de corrigir.\n`);
  process.exitCode = r.codigo === CODIGO.SIGTERM ? CODIGO.SIGTERM : CODIGO.ERRO;
} else {
  process.stdout.write(`preparar-versao: ok, ${r.feitos.length} passo(s): ${r.feitos.join(', ')}\n${PROXIMO_PASSO_VERSAO}\n`);
}
