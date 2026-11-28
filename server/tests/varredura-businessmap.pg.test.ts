import { createHash } from 'node:crypto';
import type pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { gravarStgCard } from '../src/modulos/businessmap/staging.js';
import { coletarCards } from '../src/modulos/businessmap/coleta.js';
import { conferirParametros, dominioSha256, hashesDaColeta, quadrosSha256 } from '../src/modulos/businessmap/controle-coleta.js';
import { coletarToque } from '../src/modulos/businessmap/toque-coleta.js';
import { varrerPresenca, VERSAO_COLETOR_VARREDURA, type DepsVarredura } from '../src/modulos/businessmap/varredura.js';
import { montarEsquemas, prefixoDeTeste, type Esquemas } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { novaColeta, poolDe, url } from './pg/ctx.js';

// F5 do plano 052 (K-530) contra o PostgreSQL local: a varredura marca excluído por NOVA versão de stg_card (nunca UPDATE nem DELETE), a reconciliação
// vai a ctl_reconciliacao com os papéis certos (coletor insere, api só lê, ninguém altera). O BusinessMap é o servidor falso. O test:pg real roda só no CI.
const d = describe.skipIf(!url);

// K-567 L3b: o 29a (quadro retirado) olha todos os cards gravados fora da lista. Num conjunto de schemas compartilhado ele marcaria os cards dos outros
// arquivos; por isso este arquivo roda no próprio conjunto de schemas (migrado aqui e removido ao final).
let S: Esquemas = montarEsquemas('');
const proprios: Esquemas[] = [];
async function novoConjunto(): Promise<Esquemas> {
  const p = prefixoDeTeste();
  await migrar(url!, { prefixo: p });
  const E = montarEsquemas(p);
  proprios.push(E);
  return E;
}
beforeAll(async () => { if (url) S = await novoConjunto(); });
afterAll(async () => {
  if (!url) return;
  const db = poolDe();
  for (const E of proprios) for (const s of [E.bm, E.ac, E.core]) await db.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
  await db.end();
});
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
    await dono.query(`DELETE FROM ${S.core}.outbox WHERE payload ->> 'coletaId' IN (SELECT coleta_id::text FROM ${S.bm}.ctl_coleta WHERE versao_coletor IN ('bm-f3/1', 'bm-f3/2', $1))`, [VERSAO_COLETOR_VARREDURA]);
    // K-234 Lote 2b: a varredura agora serve de base do endereço e dos quadros; as linhas deste arquivo não podem virar base dos outros
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'varredura' AND versao_coletor = $1`, [VERSAO_COLETOR_VARREDURA]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE versao_coletor IN ('bm-f3/1', 'bm-f3/2') AND parametros ->> 'quadros_sha256' IS NOT NULL AND coleta_id IN (SELECT coleta_id FROM ${S.bm}.stg_card WHERE quadro_id = $1)`, [String(Q)]);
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

  it('K-559: só a varredura em_andamento é fechada como interrompida; a de sucesso e a de outra tarefa seguem como estavam (filtro status = em_andamento no SQL real)', async () => {
    const E = await novo();
    const parametros = { tipo: 'varredura', host_sha256: sha('bm.a.test'), quadros_sha256: quadrosSha256([1, 2]) };
    await sucesso(E, 'varredura', parametros);
    await db.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor, parametros) VALUES ('varredura', now(), 'em_andamento', 'teste-559-interrompida', $1::jsonb)`, [JSON.stringify(parametros)]);
    await db.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor, parametros) VALUES ('carga_toque', now(), 'em_andamento', 'teste-559-outra-tarefa', '{}'::jsonb)`);
    // endereço trocado: recusa antes de qualquer GET, depois de fecharInterrompidas
    await expect(varrerPresenca(depsV(E, 'bm.b.test', [1, 2]))).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    const estado = async (versao: string): Promise<{ status: string; erro_resumo: string | null }[]> =>
      (await db.query<{ status: string; erro_resumo: string | null }>(`SELECT status, erro_resumo FROM ${E.bm}.ctl_coleta WHERE versao_coletor = $1`, [versao])).rows;
    expect(await estado('teste-559-interrompida')).toEqual([{ status: 'falha', erro_resumo: 'desconhecido: execução anterior interrompida' }]);
    expect(await estado('teste-2b')).toEqual([{ status: 'sucesso', erro_resumo: null }]);
    expect(await estado('teste-559-outra-tarefa')).toEqual([{ status: 'em_andamento', erro_resumo: null }]);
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
    expect(await conferirParametros(db, E, Y, false, [])).toEqual({ recusa: { codigo: 'parametros-mudaram', chaves: ['dominio_sha256'] }, releitura: false });
    expect(await conferirParametros(db, E, X, false, [])).toEqual({ recusa: null, releitura: false });
  });

  it('A3 (decisão): o toque incremental de sucesso depois da coleta parcial não vira base do endereço; a carga do toque vira (SQL real)', async () => {
    for (const [tipo, recusa] of [['incremental', true], ['carga', false]] as const) {
      const E = await novo();
      const antigo = { host_sha256: sha('bm.a.test') };
      await sucesso(E, 'coleta_incremental', antigo);
      await sucesso(E, 'carga_toque', { tipo, host_sha256: sha('bm.b.test') });
      const r = await conferirParametros(db, E, { host_sha256: sha('bm.b.test'), quadros_sha256: '', dominio_sha256: '' }, false, []);
      // quadros e lista sem base de sucesso com a chave aqui: só o endereço é comparado
      expect(r.recusa?.chaves.includes('host_sha256') ?? false).toBe(recusa);
    }
  });
});

// K-567 L3b (6a e 29a) contra o PostgreSQL: marca por versão nova (nunca UPDATE nem DELETE), conferência por card_ids, quadro retirado sem a guarda de massa.
d('K-567 L3b: card movido (6a), quadro retirado (29a) e volta ao recorte (PostgreSQL)', () => {
  const Q1 = 810_000_001, Q2 = 810_000_002, Q3 = 810_000_003;
  const B = 700_000_000 + Math.floor(Math.random() * 90_000_000);
  const ids = Array.from({ length: 10 }, (_, i) => B + i + 1);
  const [R1, R2, RX, RF] = [B + 101, B + 102, B + 103, B + 104]; // retirados do quadro Q3: dois sem marca, um excluído, um já fora do recorte
  let E: Esquemas, db: pg.Pool, coleta = 0;
  const servidores: ServidorBm[] = [];
  const cartao = (id: number, extra: Cartao = {}): Cartao => ({ card_id: id, ...extra });
  const grava = (id: number, quadro: number, marca: { excluido?: boolean; fora?: boolean } = {}, titulo = 'x') =>
    gravarStgCard(db, { idOrigem: String(id), card: { card_id: id, title: titulo }, coletaId: coleta, agora: new Date('2026-11-01T00:00:00Z'), quadroId: String(quadro), arquivado: false, excluidoDetectado: marca.excluido === true, foraDoRecorte: marca.fora === true }, E);
  const versoes = async (id: number): Promise<{ quadro_id: string; excluido_detectado: boolean; fora_do_recorte: boolean; anterior_sk: string | null; stg_sk: string }[]> =>
    (await db.query(`SELECT quadro_id, excluido_detectado, fora_do_recorte, anterior_sk, stg_sk FROM ${E.bm}.stg_card WHERE id_origem = $1 ORDER BY stg_sk`, [String(id)])).rows;
  const total = async (): Promise<number> => Number((await db.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.stg_card`)).rows[0]!.n);
  const executar = async (cards: Record<string, Cartao[]>) => {
    const s = await subirServidorBm({ cards, porPagina: 100, users: {}, status: {}, corpos: {} });
    servidores.push(s);
    const cliente = criarClienteHttp({ urlBase: s.url, apikey: 'chave-k567-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    return varrerPresenca({ cliente, pool: db, S: E, quadros: [Q1], hostBase: 'bm.exemplo.test', agora: () => AGORA });
  };
  beforeAll(async () => {
    db = poolDe();
    E = await novoConjunto();
    coleta = Number((await db.query<{ coleta_id: string }>(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
    for (const id of ids) await grava(id, Q1);
    await grava(R1, Q3); await grava(R2, Q3); await grava(RX, Q3, { excluido: true }); await grava(RF, Q3, { fora: true });
  });
  afterEach(async () => { for (const s of servidores.splice(0)) await s.fechar(); });
  afterAll(async () => { await db.end(); });

  it('A2: resposta da conferência fora do formato não grava nada (nem a marca do quadro retirado)', async () => {
    const antes = await total();
    const r = await executar({ [`${Q1}|active`]: ids.slice(0, 8).map((i) => cartao(i)), 'card_ids|active': [cartao(ids[8]!, { board_id: '99' })] });
    expect(r.estado).toBe('parcial');
    expect(r.falhas).toEqual({ conferencia_formato: 1 });
    expect(await total()).toBe(antes);
  });

  it('6a e 29a: o movido vira fora do recorte com o quadro novo, o sumido vira excluído, o quadro retirado é marcado; nada é apagado nem sobrescrito', async () => {
    const r = await executar({
      [`${Q1}|active`]: ids.slice(0, 8).map((i) => cartao(i)),
      [`${Q2}|active`]: [cartao(ids[8]!, { board_id: Q2 })],
    });
    expect(r.estado).toBe('sucesso');
    expect(r.excluidos).toMatchObject({ candidatos: 2, marcados: 1, guardaDeMassa: false });
    expect(r.foraDoRecorte).toMatchObject({ movidos: 1, marcados: 1, quadroRetirado: 2, quadroRetiradoPorQuadro: { [String(Q3)]: 2 } });

    const movido = await versoes(ids[8]!);
    expect(movido.map((v) => [v.quadro_id, v.excluido_detectado, v.fora_do_recorte])).toEqual([[String(Q1), false, false], [String(Q2), false, true]]);
    expect(movido[1]!.anterior_sk).toBe(movido[0]!.stg_sk);
    expect((await versoes(ids[9]!)).map((v) => [v.excluido_detectado, v.fora_do_recorte])).toEqual([[false, false], [true, false]]);
    expect((await versoes(ids[0]!)).length).toBe(1);
    for (const id of [R1, R2]) expect((await versoes(id)).map((v) => [v.quadro_id, v.excluido_detectado, v.fora_do_recorte])).toEqual([[String(Q3), false, false], [String(Q3), false, true]]);
    expect((await versoes(RX)).length).toBe(1); // excluído de quadro retirado fica como está
    expect((await versoes(RF)).length).toBe(1); // já fora do recorte: nada a marcar
    const c = (await db.query<{ entidade: string; lidos: number; inseridos: number }>(`SELECT entidade, lidos, inseridos FROM ${E.bm}.ctl_coleta_contagem WHERE coleta_id = $1 AND entidade LIKE 'varredura_%retirado%'`, [r.coletaId])).rows;
    expect(c).toEqual(expect.arrayContaining([
      expect.objectContaining({ entidade: 'varredura_quadro_retirado', lidos: 2, inseridos: 2 }),
      expect.objectContaining({ entidade: `varredura_quadro_retirado_${Q3}`, lidos: 2 }),
    ]));
  });

  it('segunda execução: nada duplica (as marcas são a última versão)', async () => {
    const antes = await total();
    const r = await executar({ [`${Q1}|active`]: ids.slice(0, 8).map((i) => cartao(i)) });
    expect(r.estado).toBe('sucesso');
    expect(r.excluidos).toMatchObject({ candidatos: 0, marcados: 0 });
    expect(r.foraDoRecorte).toMatchObject({ movidos: 0, quadroRetirado: 0 });
    expect(await total()).toBe(antes);
  });

  it('volta pela coleta: o card fora do recorte relido num quadro da lista, com o mesmo conteúdo, ganha versão sem a marca', async () => {
    const antes = await versoes(ids[8]!);
    expect(await grava(ids[8]!, Q1)).toBe('inserido');
    const depois = await versoes(ids[8]!);
    expect(depois.length).toBe(antes.length + 1);
    expect(depois.at(-1)).toMatchObject({ quadro_id: String(Q1), excluido_detectado: false, fora_do_recorte: false });
    expect(depois.at(-1)!.anterior_sk).toBe(antes.at(-1)!.stg_sk);
    expect(await grava(ids[8]!, Q1)).toBe('ja_existente');
  });
});

// K-567 (5a) e sobra do K-569: cada caso usa o próprio quadro e semeia o staging pelo gravador do coletor (sem coleta real).
d('K-567: card excluído que reaparece volta com versão nova (PostgreSQL)', () => {
  let dono: pg.Pool, coletor: pg.Pool;
  let coleta = 0;
  const servidores: ServidorBm[] = [];
  const quadroDe = (k: number): number => Q + k;
  beforeAll(async () => { dono = poolDe(); coletor = poolDe('dspd_coletor'); coleta = await novaColeta(dono, S.bm); });
  afterEach(async () => {
    for (const s of servidores.splice(0)) await s.fechar();
    // as varreduras deste bloco não podem virar base do endereço e dos quadros do caso seguinte nem de outros arquivos
    await dono.query(`DELETE FROM ${S.core}.outbox WHERE payload ->> 'coletaId' IN (SELECT coleta_id::text FROM ${S.bm}.ctl_coleta WHERE versao_coletor = $1)`, [VERSAO_COLETOR_VARREDURA]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'varredura' AND versao_coletor = $1`, [VERSAO_COLETOR_VARREDURA]);
  });
  afterAll(async () => { await Promise.all([dono, coletor].map((p) => p.end())); });

  const semear = (id: number, quadro: number, excluido: boolean, extra: Cartao = {}): Promise<unknown> =>
    gravarStgCard(coletor, { idOrigem: String(id), card: card(id, extra), coletaId: coleta, agora: new Date('2026-11-01T10:00:00Z'), quadroId: String(quadro), arquivado: false, excluidoDetectado: excluido }, S);
  const deps = async (cards: Record<string, Cartao[]>, quadros: number[], status: Record<string, number> = {}): Promise<DepsVarredura> => {
    const s = await subirServidorBm({ cards, porPagina: 100, users: {}, status, corpos: {} });
    servidores.push(s);
    const cliente = criarClienteHttp({ urlBase: s.url, apikey: 'chave-k567-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    return { cliente, pool: coletor, S, quadros, hostBase: 'bm.exemplo.test', agora: () => AGORA };
  };
  const cadeia = async (id: number): Promise<{ excluido_detectado: boolean; anterior_sk: string | null; stg_sk: string; quadro_id: string }[]> =>
    (await dono.query<{ excluido_detectado: boolean; anterior_sk: string | null; stg_sk: string; quadro_id: string }>(
      `SELECT excluido_detectado, anterior_sk, stg_sk, quadro_id FROM ${S.bm}.stg_card WHERE id_origem = $1 ORDER BY stg_sk`, [String(id)])).rows;

  it('visto no mesmo quadro: volta com versão nova encadeada, histórico intacto; a segunda execução não duplica', async () => {
    const q = quadroDe(1); const [a, b] = [q * 10 + 1, q * 10 + 2];
    await semear(a, q, false); await semear(b, q, false); await semear(a, q, true);
    const dp = await deps({ [`${q}|active`]: [card(a), card(b)] }, [q]);
    const r = await varrerPresenca(dp);
    expect(r.reaparecidos).toEqual({ restaurados: 1, outroQuadro: 0 });
    const c = await cadeia(a);
    expect(c.map((v) => v.excluido_detectado)).toEqual([false, true, false]);
    expect(c[2]!.anterior_sk).toBe(c[1]!.stg_sk);
    expect(c[2]!.quadro_id).toBe(String(q));
    // a base da reconciliação já conta o card que voltou
    const rec = await dono.query<{ tipo: string; contagem_ferramenta: number; contagem_base: number }>(
      `SELECT tipo, contagem_ferramenta, contagem_base FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1 ORDER BY tipo`, [`card_${q}`]);
    expect(rec.rows.find((l) => l.tipo === 'cards_no_recorte')).toMatchObject({ contagem_ferramenta: 2, contagem_base: 2 });
    const de_novo = await varrerPresenca(dp);
    expect(de_novo.reaparecidos).toEqual({ restaurados: 0, outroQuadro: 0 });
    expect(await cadeia(a)).toHaveLength(3);
  });

  it('visto só em outro quadro da lista: só conta, nenhuma versão nova', async () => {
    const [q1, q2] = [quadroDe(2), quadroDe(3)]; const [x, y] = [q1 * 10 + 1, q1 * 10 + 2];
    await semear(x, q1, false); await semear(y, q1, false); await semear(x, q1, true);
    const r = await varrerPresenca(await deps({ [`${q1}|active`]: [card(y)], [`${q2}|active`]: [card(x)] }, [q1, q2]));
    expect(r.reaparecidos).toEqual({ restaurados: 0, outroQuadro: 1 });
    expect((await cadeia(x)).map((v) => v.excluido_detectado)).toEqual([false, true]);
  });

  it('com leitura parcial o visto volta, e nada é excluído', async () => {
    const q = quadroDe(4); const [a, b] = [q * 10 + 1, q * 10 + 2];
    await semear(a, q, false); await semear(b, q, false); await semear(a, q, true);
    const dp = await deps({ [`${q}|active`]: [card(a), card(b)] }, [q], { [`${q}|archived`]: 500 });
    const r = await varrerPresenca(dp);
    expect(r.estado).toBe('parcial');
    expect(r.reaparecidos.restaurados).toBe(1);
    expect(r.excluidos.marcados).toBe(0);
  });
});

// Sobra do K-569: as datas de arquivado e descartado vêm do payload gravado (não de coluna), com a fronteira de 01/01/2025 às 03:00 UTC.
d('K-569: a contagem da base usa as datas do payload (PostgreSQL)', () => {
  let dono: pg.Pool, coletor: pg.Pool;
  let coleta = 0;
  let servidor: ServidorBm | undefined;
  beforeAll(async () => { dono = poolDe(); coletor = poolDe('dspd_coletor'); coleta = await novaColeta(dono, S.bm); });
  afterEach(async () => {
    await servidor?.fechar();
    await dono.query(`DELETE FROM ${S.core}.outbox WHERE payload ->> 'coletaId' IN (SELECT coleta_id::text FROM ${S.bm}.ctl_coleta WHERE versao_coletor = $1)`, [VERSAO_COLETOR_VARREDURA]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'varredura' AND versao_coletor = $1`, [VERSAO_COLETOR_VARREDURA]);
  });
  afterAll(async () => { await Promise.all([dono, coletor].map((p) => p.end())); });

  it('arquivado de 31/12/2024 e de 01/01/2025 às 03:00Z; descartado idem: só o de 2025 conta, na ferramenta e na base, sem divergência', async () => {
    const q = Q + 9;
    const [ativo, arqFora, arqDentro, desFora, desDentro] = [q * 10 + 1, q * 10 + 2, q * 10 + 3, q * 10 + 4, q * 10 + 5] as [number, number, number, number, number];
    const grava = (id: number, extra: Cartao, arquivado: boolean): Promise<unknown> =>
      gravarStgCard(coletor, { idOrigem: String(id), card: card(id, extra), coletaId: coleta, agora: new Date('2026-11-01T10:00:00Z'), quadroId: String(q), arquivado, excluidoDetectado: false }, S);
    await grava(ativo, {}, false);
    await grava(arqFora, { archived_at: '2024-12-31T23:00:00Z' }, true);
    await grava(arqDentro, { archived_at: '2025-01-01T03:00:00Z' }, true);
    await grava(desFora, { discarded_at: '2024-12-31T23:00:00Z' }, false);
    await grava(desDentro, { discarded_at: '2025-01-01T03:00:00Z' }, false);
    servidor = await subirServidorBm({
      cards: {
        [`${q}|active`]: [card(ativo)],
        [`${q}|archived`]: [card(arqFora, { archived_at: '2024-12-31T23:00:00Z' }), card(arqDentro, { archived_at: '2025-01-01T03:00:00Z' })],
        [`${q}|discarded`]: [card(desFora, { discarded_at: '2024-12-31T23:00:00Z' }), card(desDentro, { discarded_at: '2025-01-01T03:00:00Z' })],
      },
      porPagina: 100, users: {}, status: {}, corpos: {},
    });
    const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-k569-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    const r = await varrerPresenca({ cliente, pool: coletor, S, quadros: [q], hostBase: 'bm.exemplo.test', agora: () => AGORA });
    expect(r.excluidos.marcados).toBe(0);
    const linhas = await dono.query<{ tipo: string; contagem_ferramenta: number; contagem_base: number; divergencia_pct: string }>(
      `SELECT tipo, contagem_ferramenta, contagem_base, divergencia_pct FROM ${S.bm}.ctl_reconciliacao WHERE entidade = $1 ORDER BY tipo`, [`card_${q}`]);
    expect(linhas.rows.map((l) => [l.tipo, l.contagem_ferramenta, l.contagem_base, Number(l.divergencia_pct)])).toEqual([
      ['arquivados_no_recorte', 1, 1, 0], ['cards_no_recorte', 3, 3, 0],
    ]);
  });
});
