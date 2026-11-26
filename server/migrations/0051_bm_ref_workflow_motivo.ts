import { migracao } from '../src/plataforma/db/executar.js';
import { ENUM, type Ddl } from '../src/plataforma/db/ddl.js';
import type { Esquemas } from '../src/plataforma/db/esquemas.js';

/**
 * Pedido 113 (K-274 B2; ADR 0032, plano 098 §3.3): `ref_workflow.motivo` (`processo` ou `correcao`, nulo), como a 0018 fez em `ref_coluna`. Serve ao nível de
 * workflow decidido pelo dono (exceção do workflow 333): o motivo da mudança de nível ou de tipo vem do operador (`--motivo-chave`), nunca do código.
 * Não é dado de pessoa; a tabela já tem permissão por tabela (nenhum GRANT novo). Nenhuma linha é reescrita: a coluna nasce nula e `vigenteEm` trata nulo como hoje.
 * `down` remove a coluna só se nenhuma linha tiver `motivo` preenchido (perderia a decisão do operador); com linha preenchida, falha sem tocar em nada.
 */
export const ddl = (S: Esquemas): Ddl => ({
  up: [`ALTER TABLE ${S.bm}.ref_workflow ADD COLUMN ${ENUM('motivo', ['processo', 'correcao'], true)}`],
  down: [
    `DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM ${S.bm}.ref_workflow WHERE motivo IS NOT NULL) THEN
    RAISE EXCEPTION 'ref_workflow tem linhas com motivo preenchido; remover a coluna perderia a decisão do operador.';
  END IF;
END $$`,
    `ALTER TABLE ${S.bm}.ref_workflow DROP COLUMN IF EXISTS motivo`,
  ],
});
export const { up, down } = migracao(ddl);
