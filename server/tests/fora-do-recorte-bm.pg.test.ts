import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { projetarBusinessMap } from '../src/modulos/businessmap/projetor.js';
import { gravarStgCard } from '../src/modulos/businessmap/staging.js';
import { CORTE_CARDS } from '../src/modulos/referencia/index.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { hash, poolDe, url } from './pg/ctx.js';
import { quantasDesde } from './pg/migracoes-por-numero.js';

// Pedido 113 (K-567 L3a): coluna fora_do_recorte (0054) contra o PostgreSQL: default das linhas existentes, projeção para dim_card e dim_card_versao (saída e volta
// geram versão nova), corte, GRANT por papel e a recusa da down (A3 do parecer `docs/security/113-k567-desenho.md`). Dois conjuntos de schemas só deste arquivo.
const d = describe.skipIf(!url);
const Q = '9201';
const W = '92001';
const COL = 92011;
const TIPO = 92101;
const NUM = 54;

const colunas = async (db: pg.Pool, E: ReturnType<typeof montarEsquemas>, tabela: string): Promise<string[]> => (await db.query<{ c: string }>(
  `SELECT column_name AS c FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position`, [E.bm, tabela])).rows.map((r) => r.c);

d('0054, K-567 L3a: fora_do_recorte do BusinessMap contra PostgreSQL', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool, coletor: pg.Pool, api: pg.Pool;
  let relogio = new Date('2026-11-02T12:00:00Z');
  const agora = (): Date => relogio;
  let coleta = 0;
  const ID = '820000001';

  const projetar = (): Promise<unknown> => { relogio = new Date(relogio.getTime() + 3_600_000); return projetarBusinessMap({ pool: coletor, S: E, agora }); };
  /** Nova versão da cadeia de stg_card (cópia da última, com a marca dada), como a varredura do L3b fará: o coletor só INSERE (SELECT, INSERT em stg_). */
  const versaoDaCadeia = async (fora: boolean): Promise<void> => {
    relogio = new Date(relogio.getTime() + 3_600_000);
    await coletor.query(
      `INSERT INTO ${E.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, fora_do_recorte, coletado_em, coleta_id)
       SELECT id_origem, stg_sk, payload_sha256, payload, quadro_id, arquivado, false, $2, $3, $4 FROM ${E.bm}.stg_card WHERE id_origem = $1 ORDER BY stg_sk DESC LIMIT 1`,
      [ID, fora, relogio, coleta]);
  };
  const dim = async (): Promise<{ fora_do_recorte: boolean; excluido_em: Date | null }> =>
    (await dono.query(`SELECT fora_do_recorte, excluido_em FROM ${E.bm}.dim_card WHERE card_id = $1`, [ID])).rows[0] as { fora_do_recorte: boolean; excluido_em: Date | null };
  const versoes = async (): Promise<boolean[]> =>
    (await dono.query<{ f: boolean }>(`SELECT fora_do_recorte AS f FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [ID])).rows.map((r) => r.f);

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 4 });
    api = criarPool(urlDoPapel(url!, 'dspd_api', process.env.DSPD_PWD_API ?? 'api_dev'), { max: 2 });
    const versao = (await dono.query<{ versao_id: string }>(
      `INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ('2020-01-01', 'businessmap', 'teste k567', 'teste k567', 'teste-k567', now()) RETURNING versao_id`)).rows[0]!.versao_id;
    const rastro = [`'carga_inicial'`, versao, `'teste'`].join(', ');
    await dono.query(`INSERT INTO ${E.bm}.ref_time (time_id, vigente_de, nome, ativo, motivo, versao_id, registrado_por) VALUES (9201, '2020-01-01', 'Time K567', true, ${rastro})`);
    await dono.query(
      `INSERT INTO ${E.bm}.ref_time_workflow (workflow_id, vigente_de, vigente_ate, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por)
       VALUES ('${W}', '2020-01-01', NULL, '${Q}', 9201, 'time', NULL, ${rastro})`);
    await dono.query(`INSERT INTO ${E.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, nome, tipo_api, nivel) VALUES ('${Q}', '${W}', '2020-01-01', 'WF k567', 0, 'story')`);
    await dono.query(
      `INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
       VALUES ($1, $2, '2020-01-01', 'Coluna k567', 'execucao', 'trabalho', 1, $3, 3, 1, true, false)`, [Q, String(COL), W]);
    await dono.query(`INSERT INTO ${E.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', 'Bug', true, 'bug_interno')`, [String(TIPO)]);
    coleta = Number((await dono.query<{ coleta_id: string }>(
      `INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
  }, 120_000);
  afterAll(async () => {
    await Promise.all([coletor.end(), api.end()]);
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('a coluna existe nas três tabelas, boolean NOT NULL DEFAULT false', async () => {
    const r = await dono.query<{ t: string; tipo: string; nulo: string; def: string }>(
      `SELECT table_name AS t, data_type AS tipo, is_nullable AS nulo, column_default AS def FROM information_schema.columns
        WHERE table_schema = $1 AND column_name = 'fora_do_recorte' ORDER BY table_name`, [E.bm]);
    expect(r.rows).toEqual(['dim_card', 'dim_card_versao', 'stg_card'].map((t) => ({ t, tipo: 'boolean', nulo: 'NO', def: 'false' })));
  });

  it('projeção: o card entra false; a saída (versão nova da cadeia) vira versão nova em dim_card_versao e true em dim_card; a volta repete', async () => {
    await gravarStgCard(coletor, {
      idOrigem: ID, card: { card_id: Number(ID), title: 'Card k567', type_id: TIPO, created_at: '2026-08-20T10:00:00Z', board_id: Number(Q), workflow_id: Number(W), column_id: COL },
      coletaId: coleta, agora: relogio, quadroId: Q, arquivado: false, excluidoDetectado: false }, E);
    await projetar();
    expect((await dim()).fora_do_recorte).toBe(false);
    expect(await versoes()).toEqual([false]);

    await versaoDaCadeia(true);
    await projetar();
    expect(await dim()).toMatchObject({ fora_do_recorte: true, excluido_em: null }); // fora do recorte não é exclusão
    expect(await versoes()).toEqual([false, true]);

    await projetar();
    expect(await versoes()).toEqual([false, true]); // projetar de novo sem mudança não cria versão

    await versaoDaCadeia(false);
    await projetar();
    expect((await dim()).fora_do_recorte).toBe(false);
    expect(await versoes()).toEqual([false, true, false]);
  }, 60_000);

  it('corte: com fora_do_recorte = true o card some de CORTE_CARDS (lido pelo papel da API) e volta quando a marca sai', async () => {
    const lerCorte = async (): Promise<number> => Number((await api.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.dim_card WHERE ${CORTE_CARDS} AND card_id = $1`, [ID])).rows[0]!.n);
    expect(await lerCorte()).toBe(1);
    await versaoDaCadeia(true);
    await projetar();
    expect(await lerCorte()).toBe(0);
    await versaoDaCadeia(false);
    await projetar();
    expect(await lerCorte()).toBe(1);
  }, 60_000);

  it('GRANT: a API lê a coluna em dim_card e não lê em dim_card_versao nem em stg_card; o coletor insere a marca na cadeia mas não altera nem apaga', async () => {
    await expect(api.query(`SELECT fora_do_recorte FROM ${E.bm}.dim_card LIMIT 1`)).resolves.toBeDefined();
    await expect(api.query(`SELECT fora_do_recorte FROM ${E.bm}.dim_card_versao LIMIT 1`)).rejects.toMatchObject({ code: '42501' });
    await expect(api.query(`SELECT fora_do_recorte FROM ${E.bm}.stg_card LIMIT 1`)).rejects.toMatchObject({ code: '42501' });
    await expect(coletor.query(`UPDATE ${E.bm}.stg_card SET fora_do_recorte = false WHERE id_origem = $1`, [ID])).rejects.toMatchObject({ code: '42501' });
    await expect(coletor.query(`DELETE FROM ${E.bm}.stg_card WHERE id_origem = $1`, [ID])).rejects.toMatchObject({ code: '42501' });
    await expect(coletor.query(`UPDATE ${E.bm}.dim_card_versao SET fora_do_recorte = false WHERE card_id = $1`, [ID])).rejects.toMatchObject({ code: '42501' });
  });
});

d('0054, A3: a down recusa se houver marca gravada', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool;

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
  }, 120_000);
  afterAll(async () => {
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  const inserir = async (fora: boolean, id: string): Promise<void> => {
    const c = Number((await dono.query<{ coleta_id: string }>(
      `INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
    await dono.query(
      `INSERT INTO ${E.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, fora_do_recorte, coletado_em, coleta_id)
       VALUES ($1, NULL, $2, '{}', 'q', false, false, $3, now(), $4)`, [id, hash(id), fora, c]);
  };

  it('sem linha marcada: a down desfaz (as três colunas saem) e o up seguinte devolve as colunas com false; só linhas false não recusam', async () => {
    await inserir(false, 'a3-sem-marca');
    await migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) });
    for (const t of ['stg_card', 'dim_card', 'dim_card_versao']) expect(await colunas(dono, E, t), t).not.toContain('fora_do_recorte');
    await migrar(url!, { prefixo });
    for (const t of ['stg_card', 'dim_card', 'dim_card_versao']) expect(await colunas(dono, E, t), t).toContain('fora_do_recorte');
    expect((await dono.query(`SELECT fora_do_recorte FROM ${E.bm}.stg_card WHERE id_origem = 'a3-sem-marca'`)).rows).toEqual([{ fora_do_recorte: false }]);
  }, 120_000);

  it('com linha marcada: recusa com mensagem clara e não altera nada (a coluna e a linha continuam)', async () => {
    await inserir(true, 'a3-com-marca');
    await expect(migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) })).rejects.toThrow(/stg_card tem card marcado fora_do_recorte/);
    for (const t of ['stg_card', 'dim_card', 'dim_card_versao']) expect(await colunas(dono, E, t), t).toContain('fora_do_recorte');
    expect((await dono.query(`SELECT fora_do_recorte FROM ${E.bm}.stg_card WHERE id_origem = 'a3-com-marca'`)).rows).toEqual([{ fora_do_recorte: true }]);
  }, 120_000);
});
