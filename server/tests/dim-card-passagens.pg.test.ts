import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { poolDe, S, url } from './pg/ctx.js';

// Pedido 121 (K-549 F1a, E1.510): no banco migrado, `dim_card.passagens` existe (smallint nulo, CHECK >= 0) e o `dspd_api` a lê; `responsaveis` segue negado em `dim_card` e em `dim_card_versao`.
const d = describe.skipIf(!url);

d('0059: grants e forma de dim_card.passagens no banco migrado', () => {
  let dono: pg.Pool, api: pg.Pool;
  beforeAll(() => { dono = poolDe(); api = poolDe('dspd_api'); });
  afterAll(async () => { await Promise.all([dono.end(), api.end()]); });

  it('smallint, nula e com CHECK >= 0; ausente de dim_card_versao', async () => {
    const c = await dono.query<{ table_name: string; data_type: string; is_nullable: string }>(
      `SELECT table_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = $1 AND column_name = 'passagens'`, [S.bm]);
    expect(c.rows).toEqual([{ table_name: 'dim_card', data_type: 'smallint', is_nullable: 'YES' }]);
    const k = await dono.query<{ def: string }>(
      `SELECT pg_get_constraintdef(c.oid) AS def FROM pg_constraint c WHERE c.conrelid = $1::regclass AND c.contype = 'c' AND c.conname = 'dim_card_passagens_nao_negativa'`, [`${S.bm}.dim_card`]);
    expect(k.rows.map((x) => x.def.replace(/[()\s]/g, ''))).toEqual(['CHECKpassagens>=0']);
  });

  it('dspd_api lê passagens de dim_card (nulo é sem dado)', async () => {
    const r = await api.query(`SELECT card_id, passagens FROM ${S.bm}.dim_card LIMIT 1`);
    expect(r.fields.map((f) => f.name)).toEqual(['card_id', 'passagens']);
  });

  it.each(['dim_card', 'dim_card_versao'])('dspd_api não lê responsaveis de %s (42501)', async (tabela) => {
    await expect(api.query(`SELECT responsaveis FROM ${S.bm}.${tabela}`)).rejects.toMatchObject({ code: '42501' });
  });

  it('dspd_api não lê passagens de dim_card_versao (a coluna nem existe lá)', async () => {
    await expect(api.query(`SELECT passagens FROM ${S.bm}.dim_card_versao`)).rejects.toMatchObject({ code: '42703' });
  });
});
