import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (K-623b L2b; docs/architecture/113-k623b-etapa-do-defeito.md 3): `etapa_deteccao` em `dim_card` e `dim_card_versao`, a etapa do bug (rótulo da lista
 * `ref_dominio campo = 'etapa_deteccao_coluna'`) pela coluna do card da demanda na abertura do bug. Migração aditiva: só acrescenta uma coluna nula em cada tabela, nada é
 * reescrito. É um rótulo de etapa, sem dado de pessoa (a API a lê pelo GRANT por coluna de `dim_card`; `dim_card_versao` segue só com `COLUNAS_API_VERSAO`). `dim_card` é
 * projeção: a passada de fases do projetor preenche o passado, sem chamar a API. Reversível.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [
    `ALTER TABLE ${S.bm}.dim_card ADD COLUMN etapa_deteccao varchar(80) NULL`,
    `ALTER TABLE ${S.bm}.dim_card_versao ADD COLUMN etapa_deteccao varchar(80) NULL`,
  ],
  down: [
    `ALTER TABLE ${S.bm}.dim_card_versao DROP COLUMN etapa_deteccao`,
    `ALTER TABLE ${S.bm}.dim_card DROP COLUMN etapa_deteccao`,
  ],
});
export const { up, down } = migracao(ddl);
