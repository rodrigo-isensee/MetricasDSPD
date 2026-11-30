import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_CAPACIDADE, COLUNAS_API_VERSAO, COLUNAS_FORA_DA_API } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { COLUNAS_VERSAO } from '../src/modulos/businessmap/responsaveis.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 119 (K916-B1, E1.247, ADR 0016): a migração 0061 só acrescenta `esforco_declarado numeric(7,2)` (nula) a `dim_card` e a `dim_card_versao`, reversível, sem dado de pessoa.
// Só o `dspd_api_capacidade` lê a coluna de `dim_card` (GRANT por coluna); o `dspd_api` e as versões ficam sem ela.
const NOME = '0061_bm_dim_card_esforco_declarado';
const ddl = MIGRACOES[NOME]!.ddl(S_PADRAO);
const lerSql = (f: string): string => readFileSync(fileURLToPath(new URL(`../../deploy/sql/${f}`, import.meta.url)), 'utf8');

describe('0061: esforco_declarado em dim_card e dim_card_versao', () => {
  it('é aditiva e reversível: só ADD COLUMN numeric(7,2) nula nas duas tabelas, sem DEFAULT, CHECK, UPDATE nem GRANT; o down só tira as colunas', () => {
    expect(ddl.up).toEqual([
      `ALTER TABLE ${S_PADRAO.bm}.dim_card ADD COLUMN esforco_declarado numeric(7,2) NULL`,
      `ALTER TABLE ${S_PADRAO.bm}.dim_card_versao ADD COLUMN esforco_declarado numeric(7,2) NULL`,
    ]);
    expect(ddl.down).toEqual([
      `ALTER TABLE ${S_PADRAO.bm}.dim_card_versao DROP COLUMN esforco_declarado`,
      `ALTER TABLE ${S_PADRAO.bm}.dim_card DROP COLUMN esforco_declarado`,
    ]);
    for (const q of ddl.up) expect(q).not.toMatch(/DEFAULT|CHECK|UPDATE|GRANT|INSERT/i);
  });

  it('não é coluna de pessoa: GRANT por coluna só ao dspd_api_capacidade (dim_card e dim_card_versao, K916-R1a); fora do dspd_api', () => {
    expect(COLUNAS_PESSOA.some((p) => p.endsWith('.esforco_declarado'))).toBe(false);
    expect(COLUNAS_API_CAPACIDADE['bm.dim_card']).toContain('esforco_declarado');
    expect(COLUNAS_FORA_DA_API).toContain('dspd_bm.dim_card.esforco_declarado');
    expect(COLUNAS_API_VERSAO['dim_card_versao']).not.toContain('esforco_declarado');
    for (const f of ['9000_grants.sql', 'consolidado.sql']) {
      const grants = lerSql(f).split('\n').filter((l) => l.startsWith('GRANT') && l.includes('esforco_declarado'));
      expect(grants).toEqual([
        `GRANT SELECT (card_id, tipo, equipe, objetivo_estrategico, card_pai, finalidade_principal, esforco_declarado, titulo) ON dspd_bm.dim_card TO dspd_api_capacidade;`,
        `GRANT SELECT (card_id, vigente_de, esforco_declarado) ON dspd_bm.dim_card_versao TO dspd_api_capacidade;`,
      ]);
    }
    expect(lerSql('consolidado.sql')).toContain(`'${NOME}'`);
    expect(lerSql(`${NOME}.sql`)).toContain('ADD COLUMN esforco_declarado numeric(7,2) NULL');
  });

  it('a versão copiada pela passada de fases leva esforco_declarado (COLUNAS_VERSAO): valor novo abre versão, nunca sobrescreve', () => {
    expect(COLUNAS_VERSAO).toContain('esforco_declarado');
  });

  it('a versão de critério do domínio businessmap (arquivo versionado) registra a coleta do campo 45 sem afetar métrica', () => {
    const j = JSON.parse(readFileSync(fileURLToPath(new URL('../../docs/architecture/fontes/businessmap-dominio.json', import.meta.url)), 'utf8')) as { versao_criterio: { dominio: string; descricao: string; afeta: string[] } };
    expect(j.versao_criterio.dominio).toBe('businessmap');
    expect(j.versao_criterio.descricao).toContain('esforco-campo-45');
    expect(j.versao_criterio.afeta).toEqual([]);
  });
});

describe('SQL de diagnóstico do Esforço (docs/analises/119-k916-esforco-valores.sql)', () => {
  const sql = readFileSync(fileURLToPath(new URL('../../docs/analises/119-k916-esforco-valores.sql', import.meta.url)), 'utf8');
  const codigo = sql.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
  it('só lê: nenhum comando de escrita, DDL ou GRANT', () => {
    expect(codigo).not.toMatch(/\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE|COPY)\b/i);
    expect(codigo.match(/\bSELECT\b/gi)!.length).toBeGreaterThanOrEqual(3);
  });
  it('não projeta card_id, título nem coluna de pessoa na saída', () => {
    for (const bloco of codigo.split(';').filter((b) => b.trim() !== '')) {
      const saida = bloco.slice(bloco.lastIndexOf('\nSELECT'));
      expect(saida).not.toMatch(/\b(card_id|titulo|responsaveis|pessoa_ref|responsavel_nome)\b/);
    }
    expect(codigo).not.toMatch(/responsaveis|pessoa_ref|responsavel_nome|\btitulo\b/);
  });
});
