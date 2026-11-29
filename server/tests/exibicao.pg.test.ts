import { CATALOGO_CARTOES, marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';
import { quantasDesde } from './pg/migracoes-por-numero.js';

// Pedidos 117 e 122, B3a (E1.64): `pref_exibicao_versao` (0057) e `GET /exibicao` contra o PostgreSQL local, com os papéis reais. A API só lê (SELECT a `dspd_api`); a tabela é só de
// inserção (gatilho barra UPDATE, DELETE e TRUNCATE até do dono); `revisao_base` é única; o CHECK recusa conteúdo que não é objeto ou passa de 16 KiB. Schemas próprios, derrubados no fim.
const d = describe.skipIf(!url);
const NUM = 57;
const T = 'pref_exibicao_versao';
const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!;
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar' && c.painel === nucleo.painel)!;

d('0057, B3a: marcação de exibição contra o PostgreSQL', () => {
  const prefixo = prefixoDeTeste();
  const S = montarEsquemas(prefixo);
  let dono: pg.Pool, api: pg.Pool, coletor: pg.Pool, ref: pg.Pool;
  const tabelaExiste = async (): Promise<boolean> =>
    (await dono.query(`SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = $2`, [S.core, T])).rows.length === 1;
  const falha = async (p: pg.Pool, sql: string, valores: unknown[] = []): Promise<{ code?: string }> => {
    try { await p.query(sql, valores); } catch (e) { return e as { code?: string }; }
    throw new Error(`esperava falha do banco: ${sql.slice(0, 80)}`);
  };
  const inserir = async (base: number, conteudo: unknown, origem?: string) =>
    (await dono.query<{ versao_id: string }>(
      `INSERT INTO ${S.core}.${T} (revisao_base, conteudo${origem ? ', origem' : ''}) VALUES ($1, $2${origem ? ', $3' : ''}) RETURNING versao_id`,
      origem ? [base, conteudo, origem] : [base, conteudo])).rows[0]!.versao_id;
  const v2 = (extra: object = {}) => ({ versao: 2, paineis: { [nucleo.painel]: { lugar: {}, desabilitar: [nucleo.id] } }, ...extra });
  // O gatilho proíbe DELETE até do dono; a limpeza do teste o desliga e liga de novo (só no schema de teste).
  const limpar = async (): Promise<void> => {
    if (!(await tabelaExiste())) return;
    await dono.query(`ALTER TABLE ${S.core}.${T} DISABLE TRIGGER USER`);
    await dono.query(`DELETE FROM ${S.core}.${T}`);
    await dono.query(`ALTER TABLE ${S.core}.${T} ENABLE TRIGGER USER`);
  };
  const get = async () => {
    const app = await buildApp({ db: api as unknown as PoolLike, S, agora: () => new Date('2026-11-28T12:00:00Z'), modoMock: true, nivelLog: 'silent' });
    return app.inject('/api/v1/exibicao');
  };

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe(); api = poolDe('dspd_api'); coletor = poolDe('dspd_coletor'); ref = poolDe('dspd_ref');
  }, 120_000);
  beforeEach(limpar);
  afterAll(async () => {
    await limpar();
    for (const e of [S.bm, S.ac, S.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await Promise.all([dono, api, coletor, ref].map((p) => p.end()));
  });

  it('GET pelo papel dspd_api: sem linha = padrão; com versões, a de maior versao_id vence, com revisão e data das colunas', async () => {
    const vazio = await get();
    expect(vazio.statusCode).toBe(200);
    expect(vazio.json()).toEqual({ versao: 2, revisao: 0, paineis: {}, atualizadoEm: null });
    const primeira = await inserir(0, { versao: 1, paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' } } } });
    const segunda = await inserir(Number(primeira), v2({ ignorado: 'chave-extra' }));
    const r = await get();
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-cache');
    const j = r.json();
    expect(marcacaoExibicaoSchema.safeParse(j).success).toBe(true);
    expect(j.revisao).toBe(Number(segunda));
    expect(j.paineis).toEqual({ [nucleo.painel]: { lugar: {}, desabilitar: [nucleo.id] } });
    const registrado = (await dono.query<{ t: string }>(`SELECT to_char(registrado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS t FROM ${S.core}.${T} WHERE versao_id = $1`, [segunda])).rows[0]!.t;
    expect(j.atualizadoEm).toBe(registrado);
  });

  it('B3b-1 (sem papel novo): dspd_api faz SELECT e INSERT só de conteudo e revisao_base; não grava origem, não faz UPDATE, DELETE nem TRUNCATE; coletor e ref não leem', async () => {
    await inserir(0, v2());
    expect((await api.query(`SELECT versao_id FROM ${S.core}.${T}`)).rows).toHaveLength(1);
    await api.query(`INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (1, '{}')`);
    expect((await dono.query<{ origem: string }>(`SELECT origem FROM ${S.core}.${T} WHERE revisao_base = 1`)).rows[0]!.origem).toBe('tela');
    for (const sql of [
      `INSERT INTO ${S.core}.${T} (revisao_base, conteudo, origem) VALUES (99, '{}', 'time')`,
      `UPDATE ${S.core}.${T} SET origem = 'time'`, `DELETE FROM ${S.core}.${T}`, `TRUNCATE ${S.core}.${T}`,
    ]) expect((await falha(api, sql)).code, sql).toBe('42501');
    for (const p of [coletor, ref]) expect((await falha(p, `SELECT versao_id FROM ${S.core}.${T}`)).code).toBe('42501');
  });

  it('só de inserção: o gatilho barra UPDATE, DELETE e TRUNCATE até do dono', async () => {
    await inserir(0, v2());
    expect((await falha(dono, `UPDATE ${S.core}.${T} SET conteudo = '{}'`)).code).toBe('55000');
    expect((await falha(dono, `DELETE FROM ${S.core}.${T}`)).code).toBe('55000');
    expect((await falha(dono, `TRUNCATE ${S.core}.${T}`)).code).toBe('55000');
    expect(Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.core}.${T}`)).rows[0]!.n)).toBe(1);
  });

  it('o banco recusa base repetida (cadeia linear), origem fora de tela/time e conteúdo que não é objeto ou passa de 16 KiB', async () => {
    await inserir(0, v2());
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (0, '{}')`)).code).toBe('23505');
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (5, '[]')`)).code).toBe('23514');
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (5, '"x"')`)).code).toBe('23514');
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (5, $1)`, [JSON.stringify({ lixo: 'x'.repeat(20_000) })])).code).toBe('23514');
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo, origem) VALUES (5, '{}', 'api')`)).code).toBe('23514');
    expect((await falha(dono, `INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (NULL, '{}')`)).code).toBe('23502');
    await inserir(1, { versao: 2, paineis: {} }, 'time');
    expect((await dono.query<{ origem: string }>(`SELECT origem FROM ${S.core}.${T} ORDER BY versao_id`)).rows.map((r) => r.origem)).toEqual(['tela', 'time']);
  });

  it('down: com versão gravada recusa e nada muda; vazia desfaz (a tabela sai) e o up seguinte a devolve', async () => {
    await inserir(0, v2());
    await expect(migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) })).rejects.toThrow(/tem versão gravada/);
    expect(await tabelaExiste()).toBe(true);
    await limpar();
    await migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) });
    expect(await tabelaExiste()).toBe(false);
    await migrar(url!, { prefixo });
    expect(await tabelaExiste()).toBe(true);
    expect((await api.query(`SELECT versao_id FROM ${S.core}.${T}`)).rows).toEqual([]);
  }, 120_000);
});
