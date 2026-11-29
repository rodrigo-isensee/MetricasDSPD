import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_VERSAO } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA, violaLgpd } from '../src/plataforma/db/lgpd.js';
import { COLUNAS_VERSAO } from '../src/modulos/businessmap/responsaveis.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 121 (K-549 F1a, E1.510; plano 112 §8 item 1): a migração 0059 só acrescenta `dim_card.passagens` (smallint nulo, CHECK >= 0), reversível, sem dado de pessoa.
const NOME = '0059_bm_dim_card_passagens';
const ddl = MIGRACOES[NOME]!.ddl(S_PADRAO);
const lerSql = (f: string): string => readFileSync(fileURLToPath(new URL(`../../deploy/sql/${f}`, import.meta.url)), 'utf8');

describe('0059: passagens em dim_card', () => {
  it('é aditiva e reversível: só ADD COLUMN smallint nula com CHECK >= 0 em dim_card; o down a remove', () => {
    expect(ddl.up).toEqual([`ALTER TABLE ${S_PADRAO.bm}.dim_card ADD COLUMN passagens smallint NULL CONSTRAINT dim_card_passagens_nao_negativa CHECK (passagens >= 0)`]);
    expect(ddl.down).toEqual([`ALTER TABLE ${S_PADRAO.bm}.dim_card DROP COLUMN passagens`]);
    expect(ddl.up.join(' ')).not.toMatch(/\b(UPDATE|DELETE|DROP|DEFAULT|NOT NULL)\b/);
  });

  it('não é coluna de pessoa (nome sem segmento responsavel nem usuario) e o catálogo LGPD a aceita', () => {
    expect(COLUNAS_PESSOA).not.toContain('dspd_bm.dim_card.passagens');
    expect(violaLgpd('dspd_bm.dim_card', 'passagens')).toBe(false);
    expect('passagens'.split('_')).not.toEqual(expect.arrayContaining(['responsavel']));
    expect('passagens'.split('_')).not.toEqual(expect.arrayContaining(['usuario']));
  });

  it('entra no GRANT por coluna de dim_card para o dspd_api, sem responsaveis, e não entra em dim_card_versao', () => {
    for (const f of ['9000_grants.sql', 'consolidado.sql']) {
      const grants = lerSql(f);
      const linha = grants.split('\n').find((l) => /^GRANT SELECT \(card_id,.*\) ON dspd_bm\.dim_card TO dspd_api;/.test(l));
      expect(linha).toBeDefined();
      expect(linha).toMatch(/[ (]passagens[,)]/);
      expect(linha).not.toMatch(/responsaveis/);
      expect(grants).not.toMatch(/GRANT SELECT \([^)]*passagens[^)]*\) ON dspd_bm\.dim_card_versao/);
    }
    expect(COLUNAS_API_VERSAO['dim_card_versao']).not.toContain('passagens');
  });

  it('fica fora de COLUNAS_VERSAO (a passada de fases não a copia para a versão)', () => {
    expect(COLUNAS_VERSAO).not.toContain('passagens');
  });

  it('o SQL gerado para o DBA tem a migração e o consolidado a registra', () => {
    expect(lerSql(`${NOME}.sql`)).toContain('ADD COLUMN passagens smallint NULL');
    expect(lerSql('consolidado.sql')).toContain(`'${NOME}'`);
  });
});
