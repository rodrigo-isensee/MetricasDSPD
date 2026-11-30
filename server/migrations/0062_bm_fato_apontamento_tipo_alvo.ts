import { migracao } from '../src/plataforma/db/executar.js';
import { IDN, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 123 (E1.305, SUB-1): `type_id_alvo` em `fato_apontamento`, o tipo do card-alvo da hora (o do card principal quando a hora é de subtarefa),
 * lido só pela aba Capacidade. Coluna derivada da staging, anulável (linhas antigas e card sem tipo ficam sem valor; a coleta preenche na releitura),
 * só dígitos, como `type_id` (0029). Sem índice: entra só no JOIN com `ref_tipo_card`, pequena. O `down` remove a coluna e o privilégio de coluna some com ela.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [`ALTER TABLE ${S.bm}.fato_apontamento ADD COLUMN ${IDN('type_id_alvo', true)}`],
  down: [`ALTER TABLE ${S.bm}.fato_apontamento DROP COLUMN IF EXISTS type_id_alvo`],
});
export const { up, down } = migracao(ddl);
