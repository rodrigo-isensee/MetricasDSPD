import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 121 (K-549 F1a, E1.510; plano `docs/architecture/112-k546-o26-plano.md` §8 item 1; ADR 0020, revisão 9): `passagens` em `dim_card`, o número de passagens do card
 * por coleta (contagem de trocas de responsável entre coletas, calculada pelo projetor numa fatia seguinte). `smallint` nulo: nulo é "sem dado" (card não entregue, sem
 * `comprometido_em` ou com início anterior ao do histórico), nunca zero; `CHECK (passagens >= 0)`. Contagem agregada por card, sem id nem nome de pessoa: não é coluna de pessoa
 * (o nome não tem segmento `responsavel` nem `usuario`), então o GRANT por coluna do `dspd_api` em `dim_card` a inclui; `responsaveis` continua negado (42501).
 * Só `dim_card`: fica fora de `dim_card_versao` e de `COLUNAS_VERSAO` (o valor é projeção recalculável, não atributo versionado).
 * Aditiva: coluna nula sem default só mexe no catálogo (não reescreve a tabela). `down` remove a coluna (e a restrição junto).
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [`ALTER TABLE ${S.bm}.dim_card ADD COLUMN passagens smallint NULL CONSTRAINT dim_card_passagens_nao_negativa CHECK (passagens >= 0)`],
  down: [`ALTER TABLE ${S.bm}.dim_card DROP COLUMN passagens`],
});
export const { up, down } = migracao(ddl);
