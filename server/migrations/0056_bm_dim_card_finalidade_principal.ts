import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 119 (C1, E1.83; ADR 0016): `finalidade_principal` em `dim_card` e `dim_card_versao`, a finalidade do card (campo 52 "Finalidade principal" do BusinessMap, dropdown com 3 opções:
 * Evolução de negócio, Saúde tecnológica e Eficiência de engenharia). Migração aditiva: só acrescenta uma coluna nula em cada tabela, nada é reescrito nem sobrescrito; a mudança de valor de
 * um card gera versão nova em `dim_card_versao` (SCD2, `COLUNAS_VERSAO`) e o histórico fica. É rótulo de lista fechada, sem texto livre nem dado de pessoa. Reversível.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [
    `ALTER TABLE ${S.bm}.dim_card ADD COLUMN finalidade_principal varchar(80) NULL`,
    `ALTER TABLE ${S.bm}.dim_card_versao ADD COLUMN finalidade_principal varchar(80) NULL`,
  ],
  down: [
    `ALTER TABLE ${S.bm}.dim_card_versao DROP COLUMN finalidade_principal`,
    `ALTER TABLE ${S.bm}.dim_card DROP COLUMN finalidade_principal`,
  ],
});
export const { up, down } = migracao(ddl);
