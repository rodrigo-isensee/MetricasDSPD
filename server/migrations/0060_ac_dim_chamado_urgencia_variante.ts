import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 121 (K-529 B0, E1.202; plano `docs/architecture/121-k529-impacto-urgencia.md`; controles B0-1 a B0-5 de `docs/security/123-k529-impacto-urgencia.md`):
 * `urgencia_variante` em `dim_chamado` e `dim_chamado_versao`, a variante de urgência do chamado (classificação, no mesmo domínio de `urgencia`; não é pessoa nem texto livre).
 * Aditiva (B0-1): `varchar(80) NULL`, sem DEFAULT, sem UPDATE nem backfill; linhas antigas ficam como estão. Fora de `ATRIBUTOS_CHAMADO` (B0-2), como a 0017:
 * 0008 e 0009 não mudam e as views ficam iguais. Sem CHECK (B0-5): a mensagem de violação do PostgreSQL traz a linha inteira no DETAIL; o domínio fechado fica na fronteira.
 * Sem GRANT aqui (B0-3): o gerador de grants cuida. `down` só tira a coluna.
 */
const TABELAS = ['dim_chamado', 'dim_chamado_versao'] as const;

export const ddl = (S: Esquemas): Ddl => ({
  up: TABELAS.map((t) => `ALTER TABLE ${S.ac}.${t} ADD COLUMN urgencia_variante varchar(80) NULL`),
  down: TABELAS.map((t) => `ALTER TABLE ${S.ac}.${t} DROP COLUMN urgencia_variante`),
});
export const { up, down } = migracao(ddl);
