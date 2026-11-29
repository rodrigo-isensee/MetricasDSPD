import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

/** Versão vigente da marcação de exibição, como o banco a guarda (bigint e timestamptz chegam em texto ou `Date`). */
export type VersaoExibicao = { versaoId: string | number; conteudo: unknown; registradoEm: Date | string };

/** A vigente é a de maior `versao_id`; sem linha, `null` (vale o padrão). Leitura: serve ao `GET` e à conferência do `PUT`, os dois pelo papel `dspd_api`. */
export async function lerVersaoVigente(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<VersaoExibicao | null> {
  const r = await db.query<{ versao_id: string | number; conteudo: unknown; registrado_em: Date | string }>(
    `SELECT versao_id, conteudo, registrado_em FROM ${S.core}.pref_exibicao_versao ORDER BY versao_id DESC LIMIT 1`);
  const linha = r.rows[0];
  return linha === undefined ? null : { versaoId: linha.versao_id, conteudo: linha.conteudo, registradoEm: linha.registrado_em };
}

/**
 * Insere a versão nova só se `revisaoBase` for a vigente (`coalesce(max(versao_id), 0)`, S6): a base que não existe ou já foi usada não grava nada. O `UNIQUE (revisao_base)` (`uq_pref_exibicao_versao_base`, 0057) com
 * `ON CONFLICT ... DO NOTHING` barra duas gravações simultâneas com a mesma base. Sem linha devolvida = nada gravado (`null`). O papel só insere `conteudo` e `revisao_base`;
 * `origem` (padrão `tela`) e `registrado_em` vêm do banco. O `conteudo` vai como texto e nunca entra no SQL.
 */
export async function inserirVersao(db: Consultavel, conteudo: unknown, revisaoBase: number, S: Esquemas = esquemasDoAmbiente()): Promise<{ versaoId: string | number; registradoEm: Date | string } | null> {
  const r = await db.query<{ versao_id: string | number; registrado_em: Date | string }>(
    `INSERT INTO ${S.core}.pref_exibicao_versao (conteudo, revisao_base)
     SELECT $1::jsonb, $2::bigint
     WHERE $2::bigint = coalesce((SELECT max(versao_id) FROM ${S.core}.pref_exibicao_versao), 0)
     ON CONFLICT ON CONSTRAINT uq_pref_exibicao_versao_base DO NOTHING
     RETURNING versao_id, registrado_em`,
    [JSON.stringify(conteudo), revisaoBase]);
  const linha = r.rows[0];
  return linha === undefined ? null : { versaoId: linha.versao_id, registradoEm: linha.registrado_em };
}
