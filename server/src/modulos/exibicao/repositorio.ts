import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

/** Versão vigente da marcação de exibição, como o banco a guarda (bigint e timestamptz chegam em texto ou `Date`). */
export type VersaoExibicao = { versaoId: string | number; conteudo: unknown; registradoEm: Date | string };

/** A vigente é a de maior `versao_id`; sem linha, `null` (vale o padrão). Só leitura: nenhuma escrita neste módulo. */
export async function lerVersaoVigente(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<VersaoExibicao | null> {
  const r = await db.query<{ versao_id: string | number; conteudo: unknown; registrado_em: Date | string }>(
    `SELECT versao_id, conteudo, registrado_em FROM ${S.core}.pref_exibicao_versao ORDER BY versao_id DESC LIMIT 1`);
  const linha = r.rows[0];
  return linha === undefined ? null : { versaoId: linha.versao_id, conteudo: linha.conteudo, registradoEm: linha.registrado_em };
}
