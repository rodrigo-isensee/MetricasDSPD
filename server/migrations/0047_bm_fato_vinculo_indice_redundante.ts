import { migracao } from '../src/plataforma/db/executar.js';
import { indice, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 111 (K-473, A3 do review do L7): `ix_fato_vinculo_card (card_id)` repete a coluna inicial do índice de `uq_fato_vinculo`
 * `(card_id, card_relacionado_id, tipo_vinculo, criado_em)`, que já atende a busca por `card_id` e a ordem de `lerVinculos`.
 * A 0046 já foi mesclada (develop e homolog), por isso a retirada é migração nova e não edição da 0046 (checksum aprovado).
 * Só índice: nenhuma coluna, dado ou GRANT muda. `down` recria o índice como a 0046 o criava.
 */
export const ddl = (S: Esquemas): Ddl => {
  const s = S.bm;
  return {
    up: [`DROP INDEX IF EXISTS ${s}.ix_fato_vinculo_card`],
    down: [indice(s, 'ix_fato_vinculo_card', 'fato_vinculo', 'card_id')],
  };
};
export const { up, down } = migracao(ddl);
