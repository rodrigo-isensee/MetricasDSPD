import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 113 (relógios novos, L2): a migração 0049 só acrescenta uma coluna nula a `dim_card`, reversível, sem dado de pessoa; o GRANT da API a inclui.
const NOME = '0049_bm_dim_card_saiu_backlog';
const ddl = MIGRACOES[NOME]!.ddl(S_PADRAO);
const lerSql = (f: string): string => readFileSync(fileURLToPath(new URL(`../../deploy/sql/${f}`, import.meta.url)), 'utf8');

describe('0049: dim_card.saiu_backlog_em', () => {
  it('é aditiva e reversível: só ADD COLUMN nula, sem UPDATE, DELETE ou DROP no up', () => {
    expect(ddl.up).toEqual([`ALTER TABLE ${S_PADRAO.bm}.dim_card ADD COLUMN saiu_backlog_em timestamptz(3) NULL`]);
    expect(ddl.down).toEqual([`ALTER TABLE ${S_PADRAO.bm}.dim_card DROP COLUMN saiu_backlog_em`]);
  });
  it('não é coluna de pessoa e entra no GRANT por coluna da API (deploy/sql)', () => {
    expect(COLUNAS_PESSOA).not.toContain('dspd_bm.dim_card.saiu_backlog_em');
    for (const f of ['9000_grants.sql', 'consolidado.sql']) {
      expect(lerSql(f)).toMatch(/GRANT SELECT \(card_id,[^)]*, saiu_backlog_em\b[^)]*\) ON dspd_bm\.dim_card TO dspd_api;/);
    }
    expect(lerSql('consolidado.sql')).toContain(`'${NOME}'`);
    expect(lerSql(`${NOME}.sql`)).toContain('ADD COLUMN saiu_backlog_em timestamptz(3) NULL');
  });
});
