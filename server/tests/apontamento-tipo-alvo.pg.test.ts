import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gravarStgApontamento, projetarFatoApontamento, type LinhaComPessoa } from '../src/modulos/businessmap/apontamento/gravacao.js';
import { poolDe, S, url } from './pg/ctx.js';

// Pedido 123, E1.305 (SUB-1, A1 e A5): `type_id_alvo` em `fato_apontamento` contra o PostgreSQL. Tudo numa transação do dono que termina em ROLLBACK.
const d = describe.skipIf(!url);
const B = 9_820_000_000;
const AGORA = new Date('2031-06-01T12:00:00Z');
const SHA = (c: string): string => c.repeat(64).slice(0, 64);

d('123 E1.305: type_id_alvo gravado pela projeção do fato e lido só pelo papel da Capacidade', () => {
  let dono: pg.Pool;
  let c: pg.PoolClient;
  let coleta = 0;
  const linha = (n: number, sha: string, tipo: string | null, alvo: string | null): LinhaComPessoa => ({
    logged_time_id: String(B + n), card_id: String(B + 100), parent_card_id: null, subtask_id: null, lane_id: null, column_id: null, category_id: null,
    data_apontamento: '2031-05-20', segundos: 60, registrado_em: null, subgrupo_codigo: 'x', flags_qualidade: 0, qtd_palavras: 1, versao_dicionario: 'v',
    registro_sha256: SHA(sha), pessoa_ref: null, type_id: tipo, type_id_alvo: alvo,
  });
  const gravar = async (l: LinhaComPessoa): Promise<void> => { await gravarStgApontamento(c, S, [l], coleta, AGORA); await projetarFatoApontamento(c, S, [l], coleta, AGORA); };
  const ler = async (n: number): Promise<{ type_id: string | null; type_id_alvo: string | null }> =>
    (await c.query<{ type_id: string | null; type_id_alvo: string | null }>(`SELECT type_id, type_id_alvo FROM ${S.bm}.fato_apontamento WHERE logged_time_id = $1`, [String(B + n)])).rows[0]!;

  beforeAll(async () => { dono = poolDe(); c = await dono.connect(); await c.query('BEGIN'); });
  afterAll(async () => { await c.query('ROLLBACK'); c.release(); await dono.end(); });

  it('grava o alvo no INSERT; a releitura sem tipo não apaga; o alvo novo com o mesmo hash atualiza (A1)', async () => {
    coleta = Number((await c.query<{ coleta_id: string }>(
      `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste-123') RETURNING coleta_id`)).rows[0]!.coleta_id);
    await gravar(linha(1, 'a', '7', '9')); // hora de subtarefa: tipo próprio 7, alvo 9
    expect(await ler(1)).toEqual({ type_id: '7', type_id_alvo: '9' });
    await gravar(linha(1, 'a', null, null)); // releitura sem tipo: nada some
    expect(await ler(1)).toEqual({ type_id: '7', type_id_alvo: '9' });
    await gravar(linha(2, 'b', '5', null)); // linha antiga, sem alvo
    expect((await ler(2)).type_id_alvo).toBeNull();
    await gravar(linha(2, 'b', '5', '5')); // mesmo hash, mesmo type_id: só o alvo mudou, e o UPDATE tem de disparar (A1)
    expect(await ler(2)).toEqual({ type_id: '5', type_id_alvo: '5' });
    await gravar(linha(2, 'c', null, null)); // hash novo, sem tipo nem alvo: o UPDATE dispara pelo hash e o COALESCE do SET segura o alvo anterior (A1, mata M4)
    expect(await ler(2)).toEqual({ type_id: '5', type_id_alvo: '5' });
  });

  it('o CHECK recusa alvo que não é só dígitos', async () => {
    await c.query('SAVEPOINT ck');
    await expect(c.query(`UPDATE ${S.bm}.fato_apontamento SET type_id_alvo = 'abc' WHERE logged_time_id = $1`, [String(B + 1)])).rejects.toThrow();
    await c.query('ROLLBACK TO SAVEPOINT ck');
  });

  it('o papel da Capacidade lê a coluna; o dspd_api não lê a tabela', async () => {
    const cap = poolDe('dspd_api_capacidade');
    const api = poolDe('dspd_api');
    try {
      await expect(cap.query(`SELECT type_id_alvo FROM ${S.bm}.fato_apontamento LIMIT 0`)).resolves.toBeDefined();
      await expect(api.query(`SELECT type_id_alvo FROM ${S.bm}.fato_apontamento LIMIT 0`)).rejects.toThrow(/permission denied/);
    } finally { await cap.end(); await api.end(); }
  });
});
