import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerVersoes } from '../src/modulos/operacao/repositorio.js';
import { METRICAS_AMOSTRA_PEQUENA, REFERENCIA_AMOSTRA_PEQUENA, registrarCriterioAmostraPequena } from '../src/modulos/referencia/criterios-amostra-pequena.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, S, url } from './pg/ctx.js';

// Pedido 113, K-592 L5 (T2.6): `criterios-amostra-pequena` contra o PostgreSQL com o papel `dspd_ref` (SELECT e INSERT, nunca UPDATE nem DELETE).
// Tudo numa transação desfeita no fim (as tabelas de referência são append-only e não aceitam DELETE).
const d = describe.skipIf(!url);
const AGORA = new Date('2031-03-10T12:00:00Z');
const DOMINIOS = ['businessmap', 'acelerato', 'pesquisa'] as const;

d('criterios-amostra-pequena contra PostgreSQL (papel dspd_ref)', () => {
  let ref: pg.Pool;
  beforeAll(() => { ref = poolDe('dspd_ref'); });
  afterAll(async () => { await ref.end(); });

  it('grava uma linha por domínio com as métricas do domínio, não duplica na segunda chamada e a marca aparece em lerVersoes', async () => {
    const c = await ref.connect();
    const pool: PoolLike = { query: (t, v) => c.query(t, v), connect: () => Promise.resolve({ query: (t: string, v?: unknown[]) => c.query(t, v), release: () => undefined }), end: () => Promise.resolve() };
    try {
      await c.query('BEGIN');
      const total = async (): Promise<number> => Number((await c.query(`SELECT count(*) AS n FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [REFERENCIA_AMOSTRA_PEQUENA])).rows[0].n);
      const antes = await total();
      const gravadas = await registrarCriterioAmostraPequena(pool, S, '2031-03-10', AGORA);
      expect(gravadas.length + antes).toBe(DOMINIOS.length);
      expect(await total()).toBe(DOMINIOS.length);
      expect(await registrarCriterioAmostraPequena(pool, S, '2031-03-11', AGORA)).toEqual([]);
      expect(await total()).toBe(DOMINIOS.length);
      for (const dom of DOMINIOS) {
        const ms = await c.query<{ metrica_id: string }>(
          `SELECT m.metrica_id FROM ${S.core}.ref_versao_criterio v JOIN ${S.core}.ref_versao_criterio_metrica m ON m.versao_id = v.versao_id
           WHERE v.dominio = $1 AND v.referencia = $2`, [dom, REFERENCIA_AMOSTRA_PEQUENA]);
        expect(ms.rows.map((r) => r.metrica_id).sort()).toEqual([...METRICAS_AMOSTRA_PEQUENA[dom]].sort());
        const marca = (await lerVersoes(pool, dom, S)).find((v) => v.descricao.startsWith('Abaixo de 20 itens'));
        expect(marca?.afeta.length).toBe(METRICAS_AMOSTRA_PEQUENA[dom].length);
      }
    } finally {
      await c.query('ROLLBACK');
      c.release();
    }
  });
});
