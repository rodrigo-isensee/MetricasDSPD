import { migracao } from '../src/plataforma/db/executar.js';
import type { Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 110, E2.389 (decisão do dono, 2026-11-19 20:08): o filtro de times do fluxo só traz times de workflows habilitados no BusinessMap.
 * `ref_workflow.habilitado` guarda o `is_enabled` lido de `GET /boards/{id}/workflows` (nulo = ainda não lido). Não é dado de pessoa e não
 * entra no cálculo de tempo: a mudança do valor segue a regra de vigência das demais colunas de referência (a coleta fecha a vigência e abre
 * outra; o gatilho só aceita INSERT e o fechamento, nada é sobrescrito). Nenhuma linha é reescrita aqui: a coluna nasce nula e o
 * `bm:ref-sync` a preenche. `down` tira a coluna.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [`ALTER TABLE ${S.bm}.ref_workflow ADD COLUMN IF NOT EXISTS habilitado boolean NULL`],
  down: [`ALTER TABLE ${S.bm}.ref_workflow DROP COLUMN IF EXISTS habilitado`],
});
export const { up, down } = migracao(ddl);
