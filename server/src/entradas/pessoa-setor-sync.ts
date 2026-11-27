import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ErroPessoaSetor, analisarArgumentosPessoaSetor, carregarPessoaSetor, lerListaPrivada } from '../modulos/businessmap/index.js';
import { carregarConfigPessoaSetor } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { criarPool } from '../plataforma/db/pool.js';

// Entrada `pnpm --filter @metricas-dspd/server run bm:pessoa-setor-sync --arquivo <caminho> --vigente-de AAAA-MM-DD [--gravar]` (pedido 113, K-600 L4): setor da pessoa pela lista
// privada do RH (`centro_custo;setor;cadastro;nome[;usuario_bm]`). Simula por padrão; grava só com `--gravar` e só com sem par = 0 e ambíguas = 0 (sem opção de contorno). A saída traz
// SÓ contagens: nunca nome, cadastro, valor de linha nem caminho (M4.3); sem log. Pessoa eliminada que consta da lista vira "sem par": tire-a do arquivo antes da próxima carga (A7).
// Lê com `dspd_coletor` (`PG_COLETOR_URL`, READ ONLY) e grava com `dspd_ref` (`PG_REF_URL`). O `.env` da raiz é lido só aqui, pelo programa.
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
try {
  process.loadEnvFile(join(raiz, '.env'));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
    process.stderr.write(`falha ao ler o .env (${(e as NodeJS.ErrnoException).code ?? 'erro'})\n`);
    process.exit(2);
  }
}
const pools: Array<ReturnType<typeof criarPool>> = [];
try {
  const args = analisarArgumentosPessoaSetor(process.argv.slice(2));
  const texto = lerListaPrivada(args.arquivo, process.env);
  const cfg = carregarConfigPessoaSetor();
  const coletor = criarPool(cfg.PG_COLETOR_URL, { max: 1 });
  const ref = criarPool(cfg.PG_REF_URL, { max: 1 });
  pools.push(coletor, ref);
  const r = await carregarPessoaSetor({ coletor, ref, S: montarEsquemas(cfg.DSPD_SCHEMA_PREFIXO) }, texto, args);
  process.stdout.write(`${JSON.stringify(r)}\n`);
  if (r.semPar + r.ambiguas > 0) {
    process.stderr.write('bm:pessoa-setor-sync abortada: há linha sem par ou ambígua; nada foi gravado. Complete a coluna usuario_bm no arquivo privado e rode de novo\n');
    process.exitCode = 1;
  } else if (!args.gravar) process.stderr.write('simulação: nada foi gravado (use --gravar)\n');
} catch (e) {
  const uso = e instanceof ErroPessoaSetor && e.message === 'uso';
  process.stderr.write(uso ? 'uso: bm:pessoa-setor-sync --arquivo <caminho> --vigente-de AAAA-MM-DD [--gravar]\nsimula por padrão; grava só com --gravar e só sem linha sem par ou ambígua (sem opção de contorno)\naviso: pessoa eliminada que consta da lista vira "sem par"; tire-a do arquivo privado antes de rodar\n' : `bm:pessoa-setor-sync falhou: ${e instanceof ErroPessoaSetor ? e.message : categoriaDoErro(e)}\n`);
  process.exitCode = uso ? 2 : 1;
} finally {
  await Promise.all(pools.map((p) => p.end()));
}
