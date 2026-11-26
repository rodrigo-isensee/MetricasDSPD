import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerVersoes } from '../src/modulos/operacao/repositorio.js';
import { METRICA_AMOSTRA_PEQUENA_APONTAMENTO, METRICAS_AMOSTRA_PEQUENA, REFERENCIA_AMOSTRA_PEQUENA, REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO, registrarCriterioAmostraPequena } from '../src/modulos/referencia/criterios-amostra-pequena.js';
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

  it('grava uma linha por domínio com as métricas do domínio, não duplica na segunda chamada e a marca aparece em lerVersoes, e o Apontamento tem linha própria que não mexe na do L5', async () => {
    const c = await ref.connect();
    const pool: PoolLike = { query: (t, v) => c.query(t, v), connect: () => Promise.resolve({ query: (t: string, v?: unknown[]) => c.query(t, v), release: () => undefined }), end: () => Promise.resolve() };
    try {
      await c.query('BEGIN');
      const total = async (referencia: string): Promise<number> => Number((await c.query(`SELECT count(*) AS n FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [referencia])).rows[0].n);
      const antes = await total(REFERENCIA_AMOSTRA_PEQUENA);
      const antesApontamento = await total(REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO);
      const gravadas = await registrarCriterioAmostraPequena(pool, S, '2031-03-10', AGORA);
      const doL5 = gravadas.filter((g) => g.endsWith(`:${REFERENCIA_AMOSTRA_PEQUENA}`));
      const doApontamento = gravadas.filter((g) => g.endsWith(`:${REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO}`));
      // L5: uma linha por domínio, como antes; a do Apontamento é contada à parte (referência própria, só businessmap).
      expect(doL5.length + antes).toBe(DOMINIOS.length);
      expect(doApontamento.length + antesApontamento).toBe(1);
      expect(gravadas.length).toBe(doL5.length + doApontamento.length);
      expect(doApontamento).toEqual(antesApontamento === 0 ? [`businessmap:${REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO}`] : []);
      expect(await total(REFERENCIA_AMOSTRA_PEQUENA)).toBe(DOMINIOS.length);
      expect(await total(REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO)).toBe(1);
      expect(await registrarCriterioAmostraPequena(pool, S, '2031-03-11', AGORA)).toEqual([]);
      expect(await total(REFERENCIA_AMOSTRA_PEQUENA)).toBe(DOMINIOS.length);
      expect(await total(REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO)).toBe(1);
      // Linha própria do Apontamento: domínio businessmap, só a métrica da aba, descrição própria; nunca em acelerato nem pesquisa.
      const ap = await c.query<{ dominio: string; descricao: string; metrica_id: string }>(
        `SELECT v.dominio, v.descricao, m.metrica_id FROM ${S.core}.ref_versao_criterio v JOIN ${S.core}.ref_versao_criterio_metrica m ON m.versao_id = v.versao_id
         WHERE v.referencia = $1`, [REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO]);
      expect(ap.rows.map((r) => [r.dominio, r.metrica_id])).toEqual([['businessmap', METRICA_AMOSTRA_PEQUENA_APONTAMENTO]]);
      expect(ap.rows[0]?.descricao.startsWith('Na aba Apontamento')).toBe(true);
      // A linha do L5 de businessmap não ganha a métrica do Apontamento.
      const l5bm = await c.query<{ metrica_id: string }>(
        `SELECT m.metrica_id FROM ${S.core}.ref_versao_criterio v JOIN ${S.core}.ref_versao_criterio_metrica m ON m.versao_id = v.versao_id
         WHERE v.dominio = 'businessmap' AND v.referencia = $1`, [REFERENCIA_AMOSTRA_PEQUENA]);
      expect(l5bm.rows.map((r) => r.metrica_id)).not.toContain(METRICA_AMOSTRA_PEQUENA_APONTAMENTO);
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
