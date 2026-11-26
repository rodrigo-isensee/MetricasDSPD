import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ddl } from '../migrations/0051_bm_ref_workflow_motivo.js';
import { lerConferencia } from '../src/modulos/businessmap/conferencia.js';
import { METRICAS_DO_FLUXO, sincronizarReferencia, type ReferenciaLida } from '../src/modulos/businessmap/referencia.js';
import { poolDe, S, url } from './pg/ctx.js';

const d = describe.skipIf(!url);
const conf = lerConferencia();
const Q = '9079'; // quadro de teste exclusivo deste arquivo; tudo roda em transação desfeita (as tabelas de vigência não aceitam DELETE)
const D1 = '2026-11-02';
const D2 = '2026-11-03';
const INICIO = '2025-11-02';
const confSem = { ...conf, excecoes_nivel_workflow: [] };
const confExc = { ...conf, excecoes_nivel_workflow: [{ quadro_id: Q, workflow_id: '333', nivel: 'feature' as const, base: 'teste do lote B2' }] };

const lida = (tipo: number): ReferenciaLida => ({
  quadros: [Number(Q)],
  estruturas: new Map([[Number(Q), { data: { columns: {}, child_columns: {}, workflows: {} } }]]),
  workflows: new Map([[Number(Q), { data: [{ workflow_id: 333, name: 'Frente', type: tipo }, { workflow_id: 334, name: 'Time', type: 0 }] }]]),
  tipos: { data: [] },
});

/** Pedido 113 (K-274 B2): a migração 0051 (já aplicada pelo `globalSetup`) e a carga com a exceção do workflow 333, contra o PostgreSQL. */
d('0051 e exceção de nível do workflow (K-274 B2, ADR 0032)', () => {
  let dono: pg.Pool, ref: pg.Pool;
  beforeAll(() => { dono = poolDe(); ref = poolDe('dspd_ref'); });
  afterAll(async () => { await Promise.all([dono, ref].map((p) => p.end())); });

  async function emTransacao(pool: pg.Pool, fn: (c: pg.PoolClient) => Promise<void>): Promise<void> {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      await fn(c);
    } finally {
      await c.query('ROLLBACK');
      c.release();
    }
  }
  const wf = async (c: pg.PoolClient): Promise<{ workflow_id: string; vigente_de: string; vigente_ate: string | null; tipo_api: number; nivel: string; motivo: string | null }[]> =>
    (await c.query(`SELECT workflow_id, vigente_de, vigente_ate, tipo_api, nivel, motivo FROM ${S.bm}.ref_workflow WHERE quadro_id = $1 ORDER BY workflow_id, vigente_de`, [Q])).rows;
  const versoes = async (c: pg.PoolClient): Promise<number> =>
    Number((await c.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap'`)).rows[0]!.n);
  const metricasMarcadas = async (c: pg.PoolClient, dia: string): Promise<string[]> =>
    (await c.query<{ m: string }>(
      `SELECT m.metrica_id AS m FROM ${S.core}.ref_versao_criterio_metrica m JOIN ${S.core}.ref_versao_criterio v ON v.versao_id = m.versao_id WHERE v.referencia = $1 ORDER BY 1`,
      [`plano-052-F2:processo:${dia}`])).rows.map((r) => r.m);

  /** Carga do dia D1 sem exceção: o 333 fica story, como a produção estava (C-BM3). A tabela está vazia, então é a carga inicial e a linha abre em INICIO (referencia.ts:241), não em D1. Devolve o estado de partida. */
  async function partida(c: pg.PoolClient): Promise<void> {
    await sincronizarReferencia(c, lida(0), confSem, { hoje: D1, inicioCarga: INICIO }, S);
    expect((await wf(c)).find((l) => l.workflow_id === '333')).toMatchObject({ nivel: 'story', tipo_api: 0 });
  }

  it('T-B2.2 (2): sem --motivo-chave a carga recusa citando a chave e não grava nada (nem versão de critério)', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      const antes = { wf: await wf(c), versoes: await versoes(c) };
      await expect(sincronizarReferencia(c, lida(0), confExc, { hoje: D2, inicioCarga: INICIO }, S)).rejects.toMatchObject({
        name: 'ErroReferencia', tipo: 'motivo', pendentes: [`ref_workflow:${Q}|333`],
      });
      expect({ wf: await wf(c), versoes: await versoes(c) }).toEqual(antes);
    });
  });

  it('T-B2.2 (3) e (5): com correcao grava feature com motivo correcao e nenhuma métrica marcada; a segunda carga não muda nada', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      const antes = await versoes(c);
      const motivo = new Map([[`ref_workflow ${Q}|333`, 'correcao' as const]]);
      const r = await sincronizarReferencia(c, lida(0), confExc, { hoje: D2, inicioCarga: INICIO, motivo }, S);
      expect(r).toMatchObject({ inseridas: 1, fechadas: 1, marca: false });
      expect((await wf(c)).filter((l) => l.workflow_id === '333')).toEqual([
        { workflow_id: '333', vigente_de: INICIO, vigente_ate: D2, tipo_api: 0, nivel: 'story', motivo: null },
        { workflow_id: '333', vigente_de: D2, vigente_ate: null, tipo_api: 0, nivel: 'feature', motivo: 'correcao' },
      ]);
      expect(await versoes(c)).toBe(antes);
      expect(await sincronizarReferencia(c, lida(0), confExc, { hoje: D2, inicioCarga: INICIO }, S)).toMatchObject({ inseridas: 0, fechadas: 0, marca: false });
    });
  });

  it('T-B2.2 (4): com processo grava feature com motivo processo e marca as métricas do fluxo', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      const r = await sincronizarReferencia(c, lida(0), confExc, { hoje: D2, inicioCarga: INICIO, motivo: 'processo', agora: new Date('2026-11-03T09:00:00Z') }, S);
      expect(r.marca).toBe(true);
      expect((await wf(c)).find((l) => l.workflow_id === '333' && l.vigente_ate === null)).toMatchObject({ nivel: 'feature', motivo: 'processo' });
      expect(await metricasMarcadas(c, D2)).toEqual([...METRICAS_DO_FLUXO].sort());
    });
  });

  it('T-B2.4 (b) e (c): reversão (type 1) e retirada da entrada (type 0) recusam sem motivo e gravam com o motivo dado', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      await sincronizarReferencia(c, lida(0), confExc, { hoje: D2, inicioCarga: INICIO, motivo: 'correcao' }, S);
      const antes = await wf(c);
      await expect(sincronizarReferencia(c, lida(1), confExc, { hoje: '2026-11-04', inicioCarga: INICIO }, S)).rejects.toMatchObject({ tipo: 'motivo' });
      await expect(sincronizarReferencia(c, lida(0), confSem, { hoje: '2026-11-04', inicioCarga: INICIO }, S)).rejects.toMatchObject({ tipo: 'motivo', pendentes: [`ref_workflow:${Q}|333`] });
      expect(await wf(c)).toEqual(antes);
      const r = await sincronizarReferencia(c, lida(1), confExc, { hoje: '2026-11-04', inicioCarga: INICIO, motivo: 'correcao' }, S);
      expect(r.marca).toBe(false);
      expect((await wf(c)).find((l) => l.workflow_id === '333' && l.vigente_ate === null)).toMatchObject({ tipo_api: 1, nivel: 'feature', motivo: 'correcao' });
    });
  });

  it('T-B2.5: renomear só o nome grava motivo correcao, sem marca; as linhas antigas ficam com motivo nulo', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      const outra = lida(0);
      outra.workflows.set(Number(Q), { data: [{ workflow_id: 333, name: 'Outro nome', type: 0 }, { workflow_id: 334, name: 'Time', type: 0 }] });
      const r = await sincronizarReferencia(c, outra, confSem, { hoje: D2, inicioCarga: INICIO }, S);
      expect(r.marca).toBe(false);
      const l = (await wf(c)).filter((x) => x.workflow_id === '333');
      expect(l.map((x) => [x.vigente_de, x.nivel, x.motivo])).toEqual([[INICIO, 'story', null], [D2, 'story', 'correcao']]);
    });
  });

  it('T-B2.6: a coluna motivo aceita só processo e correcao (CHECK do banco)', async () => {
    await emTransacao(ref, async (c) => {
      await partida(c);
      await c.query('SAVEPOINT s');
      await expect(c.query(`INSERT INTO ${S.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, nome, tipo_api, nivel, motivo) VALUES ($1, '999', $2, 'x', 0, 'story', 'outro')`, [Q, D2])).rejects.toMatchObject({ code: '23514' });
      await c.query('ROLLBACK TO SAVEPOINT s');
    });
  });

  it('T-B2.6: o down remove a coluna quando nenhuma linha tem motivo e recusa, sem tocar em nada, quando alguma tem', async () => {
    await emTransacao(dono, async (c) => {
      const existe = async (): Promise<boolean> =>
        (await c.query(`SELECT 1 FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'ref_workflow' AND column_name = 'motivo'`, [S.bm])).rowCount === 1;
      expect(await existe()).toBe(true);
      // com uma linha preenchida o down falha e a coluna continua
      await c.query(`INSERT INTO ${S.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, nome, tipo_api, nivel, motivo) VALUES ($1, '333', $2, 'x', 0, 'story', 'correcao')`, [Q, D1]);
      await c.query('SAVEPOINT recusa');
      let erro: Error | undefined;
      try { for (const i of ddl(S).down) await c.query(i); } catch (e) { erro = e as Error; }
      await c.query('ROLLBACK TO SAVEPOINT recusa');
      expect(erro?.message).toMatch(/motivo preenchido/);
      expect(await existe()).toBe(true);
      expect((await wf(c)).filter((l) => l.motivo === 'correcao')).toHaveLength(1);
    });
    await emTransacao(dono, async (c) => {
      // sem linha preenchida (as do banco de teste nascem nulas): o down remove a coluna e o up a refaz
      const cheias = Number((await c.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.bm}.ref_workflow WHERE motivo IS NOT NULL`)).rows[0]!.n);
      expect(cheias).toBe(0);
      for (const i of ddl(S).down) await c.query(i);
      expect((await c.query(`SELECT 1 FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'ref_workflow' AND column_name = 'motivo'`, [S.bm])).rowCount).toBe(0);
      for (const i of ddl(S).up) await c.query(i);
    });
  });
});
