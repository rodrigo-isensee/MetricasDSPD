import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_VERSAO } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { COLUNAS_VERSAO } from '../src/modulos/businessmap/responsaveis.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 119 (C1, E1.83, ADR 0016): a migração 0056 só acrescenta `finalidade_principal` (nula) a `dim_card` e a `dim_card_versao`, reversível, sem dado de pessoa.
// A API lê a coluna de `dim_card` pelo GRANT por coluna; `dim_card_versao` segue só com as colunas de `COLUNAS_API_VERSAO`.
const NOME = '0056_bm_dim_card_finalidade_principal';
const ddl = MIGRACOES[NOME]!.ddl(S_PADRAO);
const lerSql = (f: string): string => readFileSync(fileURLToPath(new URL(`../../deploy/sql/${f}`, import.meta.url)), 'utf8');

describe('0056: finalidade_principal em dim_card e dim_card_versao', () => {
  it('é aditiva e reversível: só ADD COLUMN nula nas duas tabelas, sem UPDATE, DELETE ou DROP no up', () => {
    expect(ddl.up).toEqual([
      `ALTER TABLE ${S_PADRAO.bm}.dim_card ADD COLUMN finalidade_principal varchar(80) NULL`,
      `ALTER TABLE ${S_PADRAO.bm}.dim_card_versao ADD COLUMN finalidade_principal varchar(80) NULL`,
    ]);
    expect(ddl.down).toEqual([
      `ALTER TABLE ${S_PADRAO.bm}.dim_card_versao DROP COLUMN finalidade_principal`,
      `ALTER TABLE ${S_PADRAO.bm}.dim_card DROP COLUMN finalidade_principal`,
    ]);
  });

  it('não é coluna de pessoa; entra no GRANT por coluna de dim_card e fica fora do de dim_card_versao', () => {
    expect(COLUNAS_PESSOA).not.toContain('dspd_bm.dim_card.finalidade_principal');
    expect(COLUNAS_PESSOA).not.toContain('dspd_bm.dim_card_versao.finalidade_principal');
    expect(COLUNAS_API_VERSAO['dim_card_versao']).not.toContain('finalidade_principal');
    for (const f of ['9000_grants.sql', 'consolidado.sql']) {
      expect(lerSql(f)).toMatch(/GRANT SELECT \(card_id,[^)]*, finalidade_principal\b[^)]*\) ON dspd_bm\.dim_card TO dspd_api;/);
      expect(lerSql(f)).not.toMatch(/GRANT SELECT \([^)]*finalidade_principal[^)]*\) ON dspd_bm\.dim_card_versao/);
    }
    expect(lerSql('consolidado.sql')).toContain(`'${NOME}'`);
    expect(lerSql(`${NOME}.sql`)).toContain('ADD COLUMN finalidade_principal varchar(80) NULL');
  });

  it('a versão copiada pela passada de fases leva finalidade_principal (COLUNAS_VERSAO)', () => {
    expect(COLUNAS_VERSAO).toContain('finalidade_principal');
  });
});
