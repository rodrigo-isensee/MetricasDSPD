import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 121 (K-757 L2, E1.489; ADR 0041 item 4, decisão do dono de 2026-11-27 10:05): `fonte` em `evt_bloqueio` e `fato_bloqueio`, a origem do bloqueio
 * ('comparacao' = via A da ADR 0029, is_blocked entre versões; 'tempos' = via B, `block_times`). Migração aditiva: `ADD COLUMN` com padrão constante não
 * reescreve linha nem dispara o gatilho de append-only; as linhas da via A ficam como estão, marcadas 'comparacao'. As chaves `uq_evt_bloqueio` e
 * `uq_fato_bloqueio` não mudam (o `id_origem` da via B tem prefixo próprio). Rótulo de lista fechada, sem texto livre nem dado de pessoa. O `down` só
 * serve para desfazer antes de a via B gravar: ele descarta a coluna.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [
    `ALTER TABLE ${S.bm}.evt_bloqueio ADD COLUMN fonte varchar(12) NOT NULL DEFAULT 'comparacao' CONSTRAINT ck_evt_bloqueio_fonte CHECK (fonte IN ('comparacao', 'tempos'))`,
    `ALTER TABLE ${S.bm}.fato_bloqueio ADD COLUMN fonte varchar(12) NOT NULL DEFAULT 'comparacao' CONSTRAINT ck_fato_bloqueio_fonte CHECK (fonte IN ('comparacao', 'tempos'))`,
  ],
  down: [
    `ALTER TABLE ${S.bm}.fato_bloqueio DROP COLUMN fonte`,
    `ALTER TABLE ${S.bm}.evt_bloqueio DROP COLUMN fonte`,
  ],
});
export const { up, down } = migracao(ddl);
