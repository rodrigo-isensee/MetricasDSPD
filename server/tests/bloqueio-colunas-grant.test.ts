import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { gerarGrants } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { MIGRACOES } from './migracoes.js';

// Lote 4c do 075 (K-204, CA-075-4 e CA-075-5): nenhuma coluna nova nas tabelas de bloqueio e nenhum GRANT novo; sem banco.
// Única exceção (121, K-757 L2, ADR 0041 item 4): a 0058 acrescenta `fonte` (rótulo de lista fechada), nada de texto livre nem de pessoa.
const EXCECAO_0058 = ['0058_bm_fonte_bloqueio'];
const ALTERA = /ALTER TABLE\s+\S*\b(fato_bloqueio|evt_bloqueio)\b/i;
const alteracoes = (migracoes: Record<string, string[]>): string[] => Object.entries(migracoes).flatMap(([n, sqls]) => sqls.filter((q) => ALTERA.test(q)).map((q) => `${n}: ${q}`));

describe('CA-075-4: sem ALTER TABLE em fato_bloqueio e evt_bloqueio depois da 0006', () => {
  const posteriores = Object.fromEntries(Object.keys(MIGRACOES).filter((n) => Number(n.slice(0, 4)) > 6 && !EXCECAO_0058.includes(n))
    .map((n) => [n, [...MIGRACOES[n]!.ddl(S_PADRAO).up, ...MIGRACOES[n]!.ddl(S_PADRAO).down]]));
  it('nenhuma migração posterior altera as duas tabelas', () => {
    expect(Object.keys(posteriores).length).toBeGreaterThan(0);
    expect(alteracoes(posteriores)).toEqual([]);
  });
  it('migração de teste com bloqueado_por, comentario e observacao é reprovada', () => {
    const ruim = { '9999_ruim': ['bloqueado_por', 'comentario', 'observacao'].map((c) => `ALTER TABLE dspd_bm.fato_bloqueio ADD COLUMN ${c} text`), '9998_ruim': ['ALTER TABLE dspd_bm.evt_bloqueio ADD COLUMN comentario text'] };
    expect(alteracoes(ruim)).toHaveLength(4);
    expect(alteracoes({ '9997_ok': ['ALTER TABLE dspd_bm.dim_card ADD COLUMN x text'] })).toEqual([]);
  });
});

describe('K-757 L2: a 0058 só acrescenta `fonte` (lista fechada) em evt_bloqueio e fato_bloqueio, com down', () => {
  const { up, down } = MIGRACOES['0058_bm_fonte_bloqueio']!.ddl(S_PADRAO);
  it('o up acrescenta só a coluna fonte, NOT NULL com padrão e CHECK de dois valores, e nenhuma outra coluna', () => {
    expect(alteracoes({ '0058': up })).toHaveLength(2);
    for (const q of up) {
      expect(q).toMatch(/ADD COLUMN fonte varchar\(12\) NOT NULL DEFAULT 'comparacao'/);
      expect(q).toMatch(/CHECK \(fonte IN \('comparacao', 'tempos'\)\)/);
    }
    expect(up.filter((q) => /evt_bloqueio/.test(q))).toHaveLength(1);
    expect(up.filter((q) => /fato_bloqueio/.test(q))).toHaveLength(1);
  });
  it('o down desfaz as duas colunas e nunca apaga linha', () => {
    expect(down).toEqual([`ALTER TABLE ${S_PADRAO.bm}.fato_bloqueio DROP COLUMN fonte`, `ALTER TABLE ${S_PADRAO.bm}.evt_bloqueio DROP COLUMN fonte`]);
    expect([...up, ...down].some((q) => /\b(DELETE|UPDATE|TRUNCATE)\b/i.test(q))).toBe(false);
  });
});

describe('CA-075-5: gerarGrants das tabelas de bloqueio é o da develop', () => {
  const cat = { bm: { stg_bloqueio: ['stg_sk'], evt_bloqueio: ['evt_sk', 'fonte'], fato_bloqueio: ['bloqueio_sk', 'motivo', 'fonte'] }, ac: {}, core: {} };
  it('só o coletor escreve (stg e evt só inserem), a API só lê o fato', () => {
    expect(gerarGrants(S_PADRAO, cat).filter((l) => /bloqueio/.test(l))).toEqual([
      'GRANT SELECT, INSERT ON dspd_bm.stg_bloqueio TO dspd_coletor',
      'GRANT SELECT, INSERT ON dspd_bm.evt_bloqueio TO dspd_coletor',
      'GRANT SELECT, INSERT, UPDATE, DELETE ON dspd_bm.fato_bloqueio TO dspd_coletor',
      'GRANT SELECT ON dspd_bm.fato_bloqueio TO dspd_api',
    ]);
  });
  it('K-757 L2: fonte não é coluna de pessoa; o GRANT da API em fato_bloqueio segue inteiro (a coluna entra sem lista) e evt_bloqueio segue fora da API', () => {
    expect(COLUNAS_PESSOA.filter((c) => /bloqueio\.fonte$/.test(c))).toEqual([]);
    expect(gerarGrants(S_PADRAO, cat).filter((l) => /dspd_api/.test(l) && /evt_bloqueio|stg_bloqueio/.test(l))).toEqual([]);
  });
});
