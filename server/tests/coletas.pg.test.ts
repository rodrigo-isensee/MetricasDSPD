import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { estadoColeta, historicoColetas } from '../src/modulos/operacao/servico.js';
import { poolDe, S, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

d('estado de coleta contra PostgreSQL 17', () => {
  let db: pg.Pool;
  beforeAll(async () => {
    db = poolDe();
    await db.query(`INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, erro_resumo) VALUES
      ('coleta_incremental', '2026-10-08 09:00:00+00', '2026-10-08 09:01:00+00', 'sucesso', 'sha', NULL),
      ('coleta_incremental', '2026-10-09 09:00:00+00', '2026-10-09 09:01:00+00', 'falha', 'sha', 'tempo-esgotado: x')`);
    await db.query(`INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
      VALUES ('2026-10-01', 'businessmap', 'critério', 'teste', 'PR-1', now())`);
  });
  afterAll(async () => { await db.end(); });

  it('BM separado do AC: falha no BM, AC sem coleta (versões de critério lidas do core)', async () => {
    const agora = new Date('2026-10-09T21:00:00Z');
    const bm = await estadoColeta(db, 'businessmap', agora, S);
    expect(bm.selo).toBe('falha');
    expect((await estadoColeta(db, 'acelerato', agora, S)).selo).toBe('sem-coleta');
    expect((await historicoColetas(db, 'businessmap', 1, S)).total).toBeGreaterThanOrEqual(2);
  });

  it('K-598 (T-F1, T-F2): a última medição de coleta com sucesso vale; incremental sem medição não a apaga; falha e a entidade antiga não contam; BM dá null', async () => {
    const agora = new Date('2026-10-20T21:00:00Z');
    expect((await estadoColeta(db, 'acelerato', agora, S)).foraDoRecorte).toBeNull();
    const nova = async (tarefa: string, fim: string, status: string, contagens: [string, number][]): Promise<void> => {
      const r = await db.query<{ coleta_id: string }>(`INSERT INTO ${S.ac}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, erro_resumo)
        VALUES ($1, $2::timestamptz - interval '1 minute', $2, $3, 'sha', NULL) RETURNING coleta_id`, [tarefa, fim, status]);
      for (const [entidade, lidos] of contagens) {
        await db.query(`INSERT INTO ${S.ac}.ctl_coleta_contagem (coleta_id, entidade, lidos, inseridos, ja_existentes, falhas) VALUES ($1, $2, $3, 0, 0, 0)`, [r.rows[0]!.coleta_id, entidade, lidos]);
      }
    };
    await nova('coleta_incremental', '2026-10-10 09:00:00+00', 'sucesso', [['fora_organizacoes_recorte', 628]]);
    expect((await estadoColeta(db, 'acelerato', agora, S)).foraDoRecorte).toBeNull();
    await nova('varredura', '2026-10-12 09:00:00+00', 'sucesso', [['fora_recorte_incidente', 41]]);
    await nova('coleta_incremental', '2026-10-14 09:00:00+00', 'sucesso', [['chamado', 3]]);
    await nova('varredura', '2026-10-16 09:00:00+00', 'falha', [['fora_recorte_incidente', 99]]);
    expect((await estadoColeta(db, 'acelerato', agora, S)).foraDoRecorte).toEqual({ chamados: 41, medidoEm: '2026-10-12T06:00:00-03:00' });
    expect((await estadoColeta(db, 'businessmap', agora, S)).foraDoRecorte).toBeNull();
  });
});
