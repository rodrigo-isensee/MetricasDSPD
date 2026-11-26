import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (relógios novos, decisão 32a; plano 113-relogios seções 2 e 6): `dim_card.saiu_backlog_em`, a primeira entrada do card em coluna que
 * não é de backlog (papel da coluna como era no dia, decisão 30a). Migração aditiva: só acrescenta uma coluna nula, nada é reescrito. É um instante,
 * sem dado de pessoa. `dim_card` é projeção: a reprojeção do projetor (`bm-f4/4`) preenche o passado, sem chamar a API. Reversível.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [`ALTER TABLE ${S.bm}.dim_card ADD COLUMN saiu_backlog_em timestamptz(3) NULL`],
  down: [`ALTER TABLE ${S.bm}.dim_card DROP COLUMN saiu_backlog_em`],
});
export const { up, down } = migracao(ddl);
