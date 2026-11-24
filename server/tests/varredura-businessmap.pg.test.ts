import { createHash } from 'node:crypto';
import type pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { coletarCards } from '../src/modulos/businessmap/coleta.js';
import { conferirParametros, dominioSha256, hashesDaColeta, quadrosSha256 } from '../src/modulos/businessmap/controle-coleta.js';
import { coletarToque } from '../src/modulos/businessmap/toque-coleta.js';
import { varrerPresenca, VERSAO_COLETOR_VARREDURA, type DepsVarredura } from '../src/modulos/businessmap/varredura.js';
import { montarEsquemas, prefixoDeTeste, type Esquemas } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { poolDe, S, url } from './pg/ctx.js';

// F5 do plano 052 (K-530) contra o PostgreSQL local: a varredura marca excluído por NOVA versão de stg_card (nunca UPDATE nem DELETE), a reconciliação
// vai a ctl_reconciliacao com os papéis certos (coletor insere, api só lê, ninguém altera). O BusinessMap é o servidor falso. O test:pg real roda só no CI.
const d = describe.skipIf(!url);
const Q = 800_000_000 + Math.floor(Math.random() * 90_000_000); // quadro só deste arquivo e desta execução: a base lida é a dele
const AGORA = new Date('2026-11-22T12:00:00Z');
const ids = Array.from({ length: 10 }, (_, i) => Q * 10 + i + 1);
const card = (id: number, extra: Cartao = {}): Cartao => ({ card_id: id, title: 'Card de teste', type_id: 3, created_at: '2026-01-01T10:00:00Z', last_modified: '2026-10-30T10:00:00Z', column_id: 1, ...extra });

d('F5 do plano 052: varredura de presença e ctl_reconciliacao contra PostgreSQL', () => {
  let dono: pg.Pool, coletor: pg.Pool, api: pg.Pool;
  const servidores: ServidorBm[] = [];
  beforeAll(() => { dono = poolDe(); coletor = poolDe('dspd_coletor'); api = poolDe('dspd_api'); });
  afterEach(async () => { for (const s of servidores.splice(0)) await s.fechar(); });
  afterAll(async () => {
    // estas coletas não podem aparecer no estado de coleta dos outros testes; o staging e a reconciliação ficam (append-only)
    await dono.query(`DELETE FROM ${S.core}.outbox WHERE payload ->> 'coletaId' IN (SELECT coleta_id::text FROM ${S.bm}.ctl_coleta WHERE versao_coletor IN ('bm-f3/1', $1))`, [VERSAO_COLETOR_VARREDURA]);
    // K-234 Lote 2b: a varredura agora serve de base do endereço e dos quadros; as linhas deste arquivo não podem virar base dos outros
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'varredura' AND versao_coletor = $1`, [VERSAO_COLETOR_VARREDURA]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE versao_coletor = 'bm-f3/1' AND parametros ->> 'quadros_sha256' IS NOT NULL AND coleta_id IN (SELECT coleta_id FROM ${S.bm}.stg_card WHERE quadro_id = $1)`, [String(Q)]);
    await Promise.all([dono, coletor, api].map((p) => p.end()));
  });

  async function servidor(cards: Record<string, Cartao[]>): Promise<{ s: ServidorBm; deps: DepsVarredura }> {
    const s = await subirServidorBm({ cards, porPagina: 100, users: {}, status: {}, corpos: {} });
    servidores.push(s);
    const cliente = criarClienteHttp({ urlBase: s.url, apikey: 'chave-k530-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    return { s, deps: { cliente, pool: coletor, S, quadros: [Q], hostBase: 'bm.exemplo.test', agora: () => AGORA } };
  }
  const n = async (sql: string, params: unknown[] = []): Promise<number> => Number((await dono.query<{ n: string }>(sql, params)).rows[0]!.n);
  const falhaDoBanco = async (p: pg.Pool, sql: string, params: unknown[] = []): Promise<{ code?: string }> => {
    try { await p.query(sql, params); } catch (e) { return e as { code?: string }; }
    throw new Error(`esperava falha do banco: ${sql}`);
  };

  it('marca o card que sumiu com uma versão nova, preserva o histórico e grava a reconciliação do dia', async () => {
    // base: 10 cards no quadro, pela coleta real do F3
    const carga = await servidor({ [`${Q}|active`]: ids.map((i) => card(i)) });
    await coletarCards({ ...carga.deps, quadros: [Q] }, { tipo: 'carga_inicial' });
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.stg_card WHERE quadro_id = $1`, [String(Q)])).toBe(10);

    // a ferramenta passa a listar 9 (o último sumiu): 1 de 10 = 10 %, abaixo da guarda de 20 %
    const { deps } = await servidor({ [`${Q}|active`]: ids.slice(0, 9).map((i) => card(i)) });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.excluidos).toMatchObject({ candidatos: 1, marcados: 1, guardaDeMassa: false });

    const sumido = String(ids[9]);
    const versoes = await dono.query<{ excluido_detectado: boolean; anterior_sk: string | null; stg_sk: string }>(
      `SELECT excluido_detectado, anterior_sk, stg_sk FROM ${S.bm}.stg_card WHERE id_origem = $1 ORDER BY stg_sk`, [sumido]);
    expect(versoes.rows.map((v) => v.excluido_detectado)).toEqual([false, true]); // a versão antiga continua lá, intacta
    expect(versoes.rows[1]!.anterior_sk).toBe(versoes.rows[0]!.stg_sk);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.stg_card WHERE quadro_id = $1`, [String(Q)])).toBe(11);

    // reconciliação: 9 na ferramenta, 9 na base já sem o marcado; 0 % de divergência
    const linhas = await dono.query<{ tipo: string; contagem_ferramenta: number; contagem_base: number; divergencia_pct: string }>(
      `SELECT tipo, contagem_ferramenta, contagem_base, divergencia_pct FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1 ORDER BY tipo`, [`card_${Q}`]);
    expect(linhas.rows.map((l) => [l.tipo, l.contagem_ferramenta, l.contagem_base, Number(l.divergencia_pct)])).toEqual([
      ['arquivados_no_recorte', 0, 0, 0], ['cards_no_recorte', 9, 9, 0],
    ]);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ctl_coleta WHERE coleta_id = $1 AND tarefa = 'varredura' AND status = 'sucesso'`, [r.coletaId])).toBe(1);

    // segunda varredura no mesmo dia: não repete a marca (a última versão já é a excluída) nem a linha do dia
    const de_novo = await varrerPresenca(deps);
    expect(de_novo.excluidos).toMatchObject({ candidatos: 0, marcados: 0 });
    expect(de_novo.quadros[0]!.reconciliacao.every((l) => !l.gravada)).toBe(true);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1`, [`card_${Q}`])).toBe(2);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.stg_card WHERE id_origem = $1`, [sumido])).toBe(2);
  });

  it('papéis: o coletor insere a reconciliação e não a altera; a API lê as contagens e não lê o staging', async () => {
    expect((await falhaDoBanco(coletor, `UPDATE ${S.bm}.ctl_reconciliacao SET contagem_base = 0 WHERE entidade = $1`, [`card_${Q}`])).code).toBe('42501');
    expect((await falhaDoBanco(coletor, `DELETE FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1`, [`card_${Q}`])).code).toBe('42501');
    expect((await falhaDoBanco(coletor, `UPDATE ${S.bm}.stg_card SET excluido_detectado = false WHERE quadro_id = $1`, [String(Q)])).code).toBeDefined();
    expect((await api.query(`SELECT dia, entidade, tipo, contagem_ferramenta, contagem_base, divergencia_pct FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1`, [`card_${Q}`])).rowCount).toBe(2);
    expect((await falhaDoBanco(api, `SELECT 1 FROM ${S.bm}.stg_card LIMIT 1`)).code).toBe('42501');
  });
});

// K-234 Lote 2b (§3.5 do desenho 073-e9): sem nenhuma coleta_incremental de sucesso, a varredura e a carga do toque de sucesso já são base (host e quadros).
// Cada caso usa o próprio conjunto de schemas, sem nenhuma coleta_incremental, para a base ser só a linha que o caso grava; removido ao final.
d('K-234 Lote 2b: varredura e toque como base do controle de mudança (PostgreSQL)', () => {
  const sha = (t: string): string => createHash('sha256').update(t).digest('hex');
  const criados: Esquemas[] = [];
  let db: pg.Pool;
  const semGet = { get: () => Promise.reject(new Error('nenhum GET era esperado')) } as unknown as DepsVarredura['cliente'];
  const novo = async (): Promise<Esquemas> => {
    const p = prefixoDeTeste();
    criados.push(montarEsquemas(p));
    await migrar(url!, { prefixo: p });
    return criados[criados.length - 1]!;
  };
  const sucesso = (E: Esquemas, tarefa: string, parametros: object): Promise<unknown> =>
    db.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, parametros) VALUES ($1, now(), now(), 'sucesso', 'teste-2b', $2::jsonb)`, [tarefa, JSON.stringify(parametros)]);
  const contar = async (E: Esquemas, tabela: string, onde = 'true'): Promise<number> => Number((await db.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.${tabela} WHERE ${onde}`)).rows[0]!.n);
  const falhaGravada = async (E: Esquemas): Promise<unknown[]> => (await db.query(`SELECT c.tarefa, c.status, c.erro_resumo, c.parametros, f.entidade, f.id_origem, f.erro FROM ${E.bm}.ctl_coleta c JOIN ${E.bm}.ctl_coleta_falha f USING (coleta_id) WHERE c.status = 'falha' ORDER BY c.coleta_id`)).rows;
  const depsV = (E: Esquemas, host: string, quadros: number[]): DepsVarredura => ({ cliente: semGet, pool: db, S: E, quadros, hostBase: host, agora: () => AGORA });
  beforeAll(() => { db = poolDe(); });
  afterAll(async () => {
    for (const E of criados) for (const s of [E.bm, E.ac, E.core]) await db.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await db.end();
  });

  it('só com uma varredura de sucesso na base: varredura com endereço ou quadros trocados recusa, sem GET e sem nada gravado além da falha', async () => {
    for (const [host, quadros, chave] of [['bm.b.test', [1, 2], 'host_sha256'], ['bm.a.test', [1, 3], 'quadros_sha256']] as const) {
      const E = await novo();
      await sucesso(E, 'varredura', { tipo: 'varredura', host_sha256: sha('bm.a.test'), quadros_sha256: quadrosSha256([1, 2]) });
      await expect(varrerPresenca(depsV(E, host, [...quadros]))).rejects.toMatchObject({ codigo: 'parametros-mudaram', message: expect.stringContaining(`(${chave})`) as unknown });
      expect(await falhaGravada(E)).toEqual([expect.objectContaining({ tarefa: 'varredura', status: 'falha', erro_resumo: `parametros-mudaram (${chave})`, entidade: 'coleta', id_origem: null, erro: 'parametros-mudaram' })]);
      expect(await contar(E, 'ctl_coleta', "status = 'falha' AND parametros ->> 'host_sha256' IS NOT NULL")).toBe(0); // o hash novo não vira base
      expect(await contar(E, 'stg_card')).toBe(0);
      expect(await contar(E, 'ctl_reconciliacao')).toBe(0);
    }
  });

  it('só com uma carga do toque de sucesso na base: carga e portão com endereço trocado recusam', async () => {
    const E = await novo();
    await sucesso(E, 'carga_toque', { tipo: 'carga', host_sha256: sha('bm.a.test') });
    for (const tipo of ['carga', 'portao'] as const) {
      await expect(coletarToque({ cliente: semGet, pool: db, S: E, hostBase: 'bm.b.test', agora: () => AGORA }, { tipo })).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    }
    expect(await falhaGravada(E)).toEqual([
      expect.objectContaining({ tarefa: 'carga_toque', erro_resumo: 'parametros-mudaram (host_sha256)', entidade: 'coleta', id_origem: null }),
      expect.objectContaining({ tarefa: 'carga_toque', erro_resumo: 'parametros-mudaram (host_sha256)', entidade: 'coleta', id_origem: null }),
    ]);
    expect(await contar(E, 'stg_toque_instante')).toBe(0);
  });
  it('A6: uma varredura de sucesso sem dominio_sha256 não esconde a lista mudada na coleta seguinte (a base da lista é a coleta, no SQL real)', async () => {
    const E = await novo();
    const X = hashesDaColeta('bm.a.test', [1, 2], [{ campo: 'c', codigo: '1', rotulo: 'x' }]);
    const Y = { ...X, dominio_sha256: dominioSha256([{ campo: 'c', codigo: '1', rotulo: 'y' }]) };
    await sucesso(E, 'coleta_incremental', X);
    await sucesso(E, 'varredura', { tipo: 'varredura', host_sha256: X.host_sha256, quadros_sha256: X.quadros_sha256 }); // mais nova, sem a chave da lista
    expect(await conferirParametros(db, E, Y, false, [])).toEqual({ codigo: 'parametros-mudaram', chaves: ['dominio_sha256'] });
    expect(await conferirParametros(db, E, X, false, [])).toBeNull();
  });

  it('A3 (decisão): o toque incremental de sucesso depois da coleta parcial não vira base do endereço; a carga do toque vira (SQL real)', async () => {
    for (const [tipo, recusa] of [['incremental', true], ['carga', false]] as const) {
      const E = await novo();
      const antigo = { host_sha256: sha('bm.a.test') };
      await sucesso(E, 'coleta_incremental', antigo);
      await sucesso(E, 'carga_toque', { tipo, host_sha256: sha('bm.b.test') });
      const r = await conferirParametros(db, E, { host_sha256: sha('bm.b.test'), quadros_sha256: '', dominio_sha256: '' }, false, []);
      // quadros e lista sem base de sucesso com a chave aqui: só o endereço é comparado
      expect(r?.chaves.includes('host_sha256') ?? false).toBe(recusa);
    }
  });
});
