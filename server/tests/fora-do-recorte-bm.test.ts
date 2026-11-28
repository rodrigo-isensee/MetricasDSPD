import { describe, expect, it } from 'vitest';
import { COLUNAS_VERSAO } from '../src/modulos/businessmap/responsaveis.js';
import { lerCards, lerPrazosDosProjetos, lerSprintFilhos, lerToques, lerToquesForaDoCalculo } from '../src/modulos/metricas/repositorio.js';
import { CORTE_CARDS, CORTE_CHAMADOS } from '../src/modulos/referencia/index.js';
import { lerInicioBM, lerTiposBM } from '../src/modulos/referencia/repositorio.js';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_VERSAO, gerarGrants, type Catalogo } from '../src/plataforma/db/grants.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 113 (K-567 L3a; desenho `docs/architecture/113-k567-cards-excluidos.md` §3, parecer `docs/security/113-k567-desenho.md`, A3): coluna `fora_do_recorte`
// do BusinessMap, corte e GRANT, sem banco. A coluna, a projeção e a recusa da `down` contra o PostgreSQL ficam em `fora-do-recorte-bm.pg.test.ts`.
const S = S_PADRAO;
const NOME = '0054_bm_fora_do_recorte';
const ddl = MIGRACOES[NOME]!.ddl(S);
const TABELAS = ['stg_card', 'dim_card', 'dim_card_versao'];

describe('0054: a coluna nas três tabelas do card', () => {
  it('up: fora_do_recorte boolean NOT NULL DEFAULT false em stg_card, dim_card e dim_card_versao, e mais nada', () => {
    expect(ddl.up).toEqual(TABELAS.map((t) => `ALTER TABLE ${S.bm}.${t} ADD COLUMN IF NOT EXISTS fora_do_recorte boolean NOT NULL DEFAULT false`));
  });
  it('down (A3): a recusa vem antes de qualquer DROP e olha as marcas gravadas em stg_card', () => {
    const [guarda, ...quedas] = ddl.down;
    expect(guarda).toContain(`SELECT 1 FROM ${S.bm}.stg_card WHERE fora_do_recorte`);
    expect(guarda).toContain('RAISE EXCEPTION');
    expect(quedas).toEqual(['dim_card_versao', 'dim_card', 'stg_card'].map((t) => `ALTER TABLE ${S.bm}.${t} DROP COLUMN IF EXISTS fora_do_recorte`));
  });
});

describe('corte único de cards tira o fora_do_recorte (K-567 L3a)', () => {
  const capturar = async (fn: (db: Consultavel) => Promise<unknown>): Promise<string> => {
    let texto = '';
    await fn({ query: async (t: string) => { texto = t; return { rows: [] }; } } as unknown as Consultavel);
    return texto;
  };
  it('CORTE_CARDS exige fora_do_recorte = false, a forma do CORTE_CHAMADOS', () => {
    expect(CORTE_CARDS).toContain('AND fora_do_recorte = false');
    expect(CORTE_CHAMADOS).toContain('fora_do_recorte = false');
  });
  it('lerCards e as opções de filtro (lerTiposBM) usam o corte, num ponto só', async () => {
    expect(await capturar((db) => lerCards(db))).toContain(`WHERE ${CORTE_CARDS}`);
    expect(await capturar((db) => lerTiposBM(db))).toContain(`WHERE ${CORTE_CARDS}`);
  });
});

describe('as cinco outras leituras de dim_card também usam o corte (QA A2)', () => {
  const capturar = async (fn: (db: Consultavel) => Promise<unknown>): Promise<string> => {
    let texto = '';
    await fn({ query: async (t: string) => { texto = t; return { rows: [] }; } } as unknown as Consultavel);
    return texto;
  };
  const sub = `(SELECT card_id FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS})`;
  it('lerToques e lerToquesForaDoCalculo: o card fora do recorte não entra', async () => {
    expect(await capturar((db) => lerToques(db))).toContain(`WHERE ${CORTE_CARDS} AND toque_situacao IN ('com_toque', 'sem_toque')`);
    expect(await capturar((db) => lerToquesForaDoCalculo(db))).toContain(`WHERE ${CORTE_CARDS} AND toque_situacao IN ('leitura_incompleta', 'autor_pendente')`);
  });
  it('lerSprintFilhos: só filhos que passam no corte (subconsulta sobre dim_card, sem colunas ambíguas)', async () => {
    expect(await capturar((db) => lerSprintFilhos(db))).toContain(`f.filho_id IN ${sub}`);
  });
  it('lerPrazosDosProjetos: só versões de projeto que passam no corte', async () => {
    expect(await capturar((db) => lerPrazosDosProjetos(db))).toContain(`v.card_id IN ${sub}`);
  });
  it('lerInicioBM: o card fora do recorte não recua a janela (o mínimo vem só de cards cortados)', async () => {
    expect(await capturar((db) => lerInicioBM(db))).toContain(`FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS}`);
  });
});

describe('projeção versionada: a marca entra em COLUNAS_VERSAO', () => {
  it('saída e volta do recorte geram versão nova (a comparação do projetor usa COLUNAS_VERSAO)', () => {
    expect(COLUNAS_VERSAO).toContain('fora_do_recorte');
  });
});

describe('GRANTs pelo catálogo (K-567 L3a)', () => {
  const cat: Catalogo = {
    bm: {
      stg_card: ['stg_sk', 'id_origem', 'payload', 'fora_do_recorte'],
      dim_card: ['card_id', 'titulo', 'responsaveis', 'fora_do_recorte'],
      dim_card_versao: ['card_versao_sk', 'card_id', 'vigente_de', 'data_acordada', 'responsaveis', 'fora_do_recorte'],
    },
    ac: {}, core: {},
  };
  const grants = gerarGrants(S, cat);
  it('a API lê fora_do_recorte de dim_card (o corte a usa) e continua sem responsaveis', () => {
    const g = grants.find((l) => l.includes(`ON ${S.bm}.dim_card TO dspd_api`))!;
    expect(g).toBe(`GRANT SELECT (card_id, titulo, fora_do_recorte) ON ${S.bm}.dim_card TO dspd_api`);
  });
  it('a API não lê a coluna em dim_card_versao nem em stg_card (só COLUNAS_API_VERSAO)', () => {
    expect(COLUNAS_API_VERSAO.dim_card_versao).not.toContain('fora_do_recorte');
    expect(grants.filter((l) => l.includes(`${S.bm}.dim_card_versao `) && l.endsWith('TO dspd_api')))
      .toEqual([`GRANT SELECT (card_id, vigente_de, data_acordada) ON ${S.bm}.dim_card_versao TO dspd_api`]);
    expect(grants.filter((l) => l.includes(`${S.bm}.stg_card `) && l.endsWith('TO dspd_api'))).toEqual([]);
  });
  it('o coletor só insere na cadeia (stg_card e dim_card_versao); escreve a projeção dim_card', () => {
    expect(grants).toContain(`GRANT SELECT, INSERT ON ${S.bm}.stg_card TO dspd_coletor`);
    expect(grants).toContain(`GRANT SELECT, INSERT ON ${S.bm}.dim_card_versao TO dspd_coletor`);
    expect(grants).toContain(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${S.bm}.dim_card TO dspd_coletor`);
  });
});
