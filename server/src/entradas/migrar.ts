import { carregarConfigMigrar } from '../plataforma/config.js';
import { categoriaDoErro } from '../plataforma/categoria-erro.js';
import { migrar } from '../plataforma/db/migrar.js';

// Entrada `migrar` (serviço avulso do Compose e Job do Kubernetes): migrações + GRANTs com `dspd_migrador`; roda e sai. Falha sai 1 só com a categoria
// (nunca a URL nem o texto do `pg`).
try {
  const cfg = carregarConfigMigrar();
  const r = await migrar(cfg.PG_MIGRADOR_URL, { prefixo: cfg.DSPD_SCHEMA_PREFIXO, log: (m) => console.log(m) });
  console.log(`migrar: ${r.migracoes.length} migração(ões), ${r.grants} GRANT(s)`);
} catch (e) {
  process.stderr.write(`migrar falhou: ${categoriaDoErro(e)}\n`);
  process.exitCode = 1;
}
