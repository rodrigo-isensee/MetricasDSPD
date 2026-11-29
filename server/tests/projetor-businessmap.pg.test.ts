import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TIMES_PROPRIOS } from '../migrations/0019_bm_carga_inicial_times.js';
import { revisionIdDaTransicao } from '../src/modulos/businessmap/allow-list.js';
import { coletarCards } from '../src/modulos/businessmap/coleta.js';
import { projetarBusinessMap, VERSAO_PROJETOR, TABELAS_LIMPAS_NA_RECONSTRUCAO } from '../src/modulos/businessmap/projetor.js';
import { gravarStgCard, gravarStgRevision } from '../src/modulos/businessmap/staging.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { cenarioVazio, subirServidorBm, type Cartao } from './businessmap-coleta-duble.js';
import { provarSemPessoa } from './pg/colunas-pessoa.js';
import { poolDe, url } from './pg/ctx.js';

// F4 do plano 052 contra PostgreSQL real, num conjunto de schemas só deste arquivo (a referência e os cards daqui não aparecem em
// nenhum outro teste). Papel `dspd_coletor` para projetar e `dspd_api` para os grants. O BusinessMap é o servidor falso.
const d = describe.skipIf(!url);
const Q = '9101';
const W1 = '91001'; const WF = '91002'; const WX = '91003'; const W2 = '91004'; const WP = '91005';
// nomes de time das constantes da migração 0019 (não inventados)
const [TIME_A, TIME_B, TIME_C] = TIMES_PROPRIOS.map((t) => t[2]) as [string, string, string];
const COL = { B: 91011, C: 91012, F: 91013, P: 91014, E: 91015, D: 91016, A: 91017, FF: 91021, FX: 91031, F2: 91041, FP: 91051 };
const TIPO = { bug: 91101, produto: 91102, sprint: 91103, projeto: 91104, epico: 91105 };
const T0 = Date.parse('2026-09-01T12:00:00Z');
const t = (dias: number, hora = 10): string => new Date(T0 + dias * 86_400_000 + (hora - 12) * 3_600_000).toISOString().replace('T', ' ').slice(0, 19);

d('F4 do plano 052: projetor contra PostgreSQL', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool, coletor: pg.Pool, api: pg.Pool;
  let relogio = new Date('2026-11-02T12:00:00Z');
  const agora = () => relogio;
  const avancar = (): void => { relogio = new Date(relogio.getTime() + 3_600_000); };
  let seq = 0;
  let coletaDeTeste = 0;

  const unico = async <T>(sql: string, params: unknown[] = []): Promise<T> => (await dono.query(sql, params)).rows[0] as T;
  const n = async (tabela: string, onde = 'true', params: unknown[] = []): Promise<number> =>
    Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.${tabela} WHERE ${onde}`, params)).rows[0]!.n);

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 4 });
    api = criarPool(urlDoPapel(url!, 'dspd_api', process.env.DSPD_PWD_API ?? 'api_dev'), { max: 2 });
    const versao = (await dono.query<{ versao_id: string }>(
      `INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ('2020-01-01', 'businessmap', 'teste f4', 'teste f4', 'teste-f4', now()) RETURNING versao_id`)).rows[0]!.versao_id;
    const rastro = [`'carga_inicial'`, versao, `'teste'`].join(', ');
    for (const [id, nome] of [[9001, TIME_A], [9002, TIME_B], [9003, TIME_C]] as const) {
      await dono.query(`INSERT INTO ${E.bm}.ref_time (time_id, vigente_de, nome, ativo, motivo, versao_id, registrado_por) VALUES (${id}, '2020-01-01', '${nome}', true, ${rastro})`);
    }
    const tw = (wf: string, time: string, de: string, ate: string | null, situacao = 'time'): string =>
      `INSERT INTO ${E.bm}.ref_time_workflow (workflow_id, vigente_de, vigente_ate, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por)
       VALUES ('${wf}', '${de}', ${ate === null ? 'NULL' : `'${ate}'`}, '${Q}', ${time}, '${situacao}', ${situacao === 'fora' ? `'fora_de_todo_calculo'` : 'NULL'}, ${rastro})`;
    for (const sql of [
      tw(W1, '9001', '2020-01-01', null), tw(WF, '9001', '2020-01-01', null), tw(WX, 'NULL', '2020-01-01', null, 'fora'),
      tw(W2, '9002', '2020-01-01', '2026-06-01'), tw(W2, '9003', '2026-06-01', null),
    ]) await dono.query(sql);
    for (const [w, nivel, tipo] of [[W1, 'story', 0], [WF, 'feature', 1], [WX, 'story', 0], [W2, 'story', 0], [WP, 'projeto', 0]] as const) {
      // K-731: o workflow de nível projeto é do quadro do Gerente (35), onde o predicado do projeto vale
      const quadroDoWorkflow = w === WP ? '35' : Q;
      await dono.query(`INSERT INTO ${E.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, nome, tipo_api, nivel) VALUES ('${quadroDoWorkflow}', '${w}', '2020-01-01', 'WF ${w}', ${tipo}, '${nivel}')`);
    }
    const coluna = async (id: number, wf: string, section: number, papel: string | null, tipo: string | null, ordem: number, descarte = false): Promise<void> => {
      await dono.query(
        `INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
         VALUES ($1, $2, '2020-01-01', $3, $4, $5, $6, $7, $8, $9, true, $10)`, [Q, String(id), `Coluna ${id}`, tipo, papel, ordem, wf, section, tipo === 'fila' ? 2 : tipo === 'execucao' ? 1 : null, descarte]);
    };
    await coluna(COL.B, W1, 1, 'backlog', 'fila', 1); await coluna(COL.C, W1, 2, 'compromisso', 'fila', 2);
    await coluna(COL.F, W1, 3, 'trabalho', 'execucao', 3); await coluna(COL.P, W1, 3, 'trabalho', 'fila', 4);
    await coluna(COL.E, W1, 4, 'entrega', 'execucao', 5); await coluna(COL.D, W1, 4, null, null, 6, true);
    await coluna(COL.A, W1, 5, 'entrega', 'fila', 7); await coluna(COL.FF, WF, 3, 'trabalho', 'execucao', 1);
    await coluna(COL.FX, WX, 3, 'trabalho', 'execucao', 1); await coluna(COL.F2, W2, 3, 'trabalho', 'execucao', 1);
    // K-731: a coluna do workflow de projeto é do quadro 35 (a coluna de teste grava no quadro Q, então esta vai direto)
    await dono.query(
      `INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
       VALUES ('35', $1, '2020-01-01', 'Coluna projeto', 'execucao', 'trabalho', 1, $2, 3, 1, true, false)`, [String(COL.FP), WP]);
    for (const [id, nome, item, cat] of [[TIPO.bug, 'Bug', true, 'bug_interno'], [TIPO.produto, 'Story', true, 'produto'], [TIPO.sprint, 'Sprint', false, null], [TIPO.projeto, 'Projeto', true, 'produto'], [TIPO.epico, 'Épico', true, 'produto']] as const) {
      await dono.query(`INSERT INTO ${E.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', $2, $3, $4)`, [String(id), nome, item, cat]);
    }
    coletaDeTeste = Number((await dono.query<{ coleta_id: string }>(
      `INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
  });
  afterAll(async () => {
    await Promise.all([coletor.end(), api.end()]);
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  const transicao = (coluna: number, inicio: string, fim: string | null = null, wf = W1): Cartao =>
    ({ board_id: Number(Q), workflow_id: Number(wf), lane_id: 1, column_id: coluna, section: 3, start: inicio, end: fim });
  /** Grava o card e as transições no staging pelos gravadores da F3 (a allow-list vale), como a coleta faria. */
  async function staging(c: Cartao, transicoes: Cartao[] = [], quando = relogio): Promise<string> {
    const id = String(c.card_id);
    await gravarStgCard(coletor, { idOrigem: id, card: c, coletaId: coletaDeTeste, agora: quando, quadroId: Q, arquivado: false, excluidoDetectado: false }, E);
    for (const tr of transicoes) await gravarStgRevision(coletor, { cardId: id, revisionId: revisionIdDaTransicao(tr)!, revisao: tr, tipo: 'transicao', coletaId: coletaDeTeste, agora: quando }, E);
    return id;
  }
  const novo = (extra: Cartao = {}): Cartao => ({
    card_id: 800_000_000 + ++seq, title: 'Card de teste', type_id: TIPO.bug, created_at: '2026-08-20T10:00:00Z', board_id: Number(Q), workflow_id: Number(W1), column_id: COL.F, ...extra,
  });
  const projetar = (extra: Record<string, unknown> = {}) => { avancar(); return projetarBusinessMap({ pool: coletor, S: E, agora, ...extra }); };
  const dim = (id: string) => unico<Record<string, unknown>>(`SELECT * FROM ${E.bm}.dim_card WHERE card_id = $1`, [id]);
  const iso = (v: unknown): string | null => (v === null ? null : (v as Date).toISOString());
  const falha = async (p: pg.Pool, sql: string): Promise<{ code?: string }> => {
    try { await p.query(sql); } catch (e) { return e as { code?: string }; }
    throw new Error(`esperava falha do banco: ${sql}`);
  };

  it('H-9, H-10, 4.1: do staging para dim_card, fato_transicao (fonte revision), evt_card e dim_card_versao, com tipo e direção; controle e contagens só com números', async () => {
    const id = await staging(novo(), [
      transicao(COL.B, t(0)), transicao(COL.C, t(1)), transicao(COL.F, t(2)), transicao(COL.P, t(3)), transicao(COL.F, t(4)), transicao(COL.C, t(5)), transicao(COL.E, t(6)),
    ]);
    const r = await projetar();
    expect(r.transicoes.inseridas).toBeGreaterThanOrEqual(7);
    const c = await dim(id);
    expect(c).toMatchObject({ tipo: 'Bug interno', granularidade: 'story', equipe: TIME_A, quadro_id: Q, coluna_atual_id: String(COL.F), motivo_descarte: null });
    expect([iso(c.criado_em), iso(c.comprometido_em), iso(c.iniciado_em), iso(c.concluido_em)]).toEqual([
      '2026-08-20T10:00:00.000Z', `${t(1).replace(' ', 'T')}.000Z`, `${t(2).replace(' ', 'T')}.000Z`, `${t(6).replace(' ', 'T')}.000Z`]);
    const f = (await dono.query<Record<string, unknown>>(`SELECT * FROM ${E.bm}.fato_transicao WHERE card_id = $1 ORDER BY ocorrido_em`, [id])).rows;
    expect(f.map((x) => [x.coluna_origem_id, x.coluna_destino_id, x.tipo_coluna, x.direcao, x.fonte])).toEqual([
      [null, String(COL.B), 'fila', 'avanco', 'revision'], [String(COL.B), String(COL.C), 'fila', 'avanco', 'revision'],
      [String(COL.C), String(COL.F), 'execucao', 'avanco', 'revision'], [String(COL.F), String(COL.P), 'fila', 'avanco', 'revision'],
      [String(COL.P), String(COL.F), 'execucao', 'retorno', 'revision'], [String(COL.F), String(COL.C), 'fila', 'retorno', 'revision'],
      [String(COL.C), String(COL.E), 'execucao', 'avanco', 'revision'],
    ]);
    expect((await dono.query(`SELECT tipo FROM ${E.bm}.evt_card WHERE card_id = $1`, [id])).rows).toEqual([{ tipo: 'criado' }]);
    expect(await n('dim_card_versao', 'card_id = $1', [id])).toBe(1);
    const ctl = await unico<{ status: string; tarefa: string; versao_coletor: string }>(`SELECT status, tarefa, versao_coletor FROM ${E.bm}.ctl_coleta WHERE coleta_id = $1`, [r.coletaId]);
    expect(ctl).toEqual({ status: 'sucesso', tarefa: 'projecao', versao_coletor: VERSAO_PROJETOR });
    const entidades = (await dono.query<{ entidade: string }>(`SELECT entidade FROM ${E.bm}.ctl_coleta_contagem WHERE coleta_id = $1`, [r.coletaId])).rows.map((x) => x.entidade);
    expect(entidades).toEqual(expect.arrayContaining(['projecao_card', 'projecao_transicao', 'projecao_evento', 'projecao_versao']));
    expect(entidades.every((e) => /^[a-z_]+$/.test(e))).toBe(true);
  });

  it('idempotência: projetar de novo não duplica nem altera fato, evento nem versão já gravados', async () => {
    const id = await staging(novo(), [transicao(COL.C, t(1)), transicao(COL.F, t(2), t(3)), transicao(COL.E, t(3))]);
    await projetar();
    const antes = {
      fatos: (await dono.query(`SELECT transicao_sk, coluna_origem_id, ocorrido_em, coleta_id FROM ${E.bm}.fato_transicao ORDER BY transicao_sk`)).rows,
      eventos: await n('evt_card'), versoes: (await dono.query(`SELECT card_versao_sk, vigente_de, coleta_id FROM ${E.bm}.dim_card_versao ORDER BY card_versao_sk`)).rows,
      card: await dim(id),
    };
    const r = await projetar();
    expect(r).toMatchObject({ versoes: 0, eventos: { inseridos: 0 }, transicoes: { inseridas: 0 } });
    expect((await dono.query(`SELECT transicao_sk, coluna_origem_id, ocorrido_em, coleta_id FROM ${E.bm}.fato_transicao ORDER BY transicao_sk`)).rows).toEqual(antes.fatos);
    expect(await n('evt_card')).toBe(antes.eventos);
    expect((await dono.query(`SELECT card_versao_sk, vigente_de, coleta_id FROM ${E.bm}.dim_card_versao ORDER BY card_versao_sk`)).rows).toEqual(antes.versoes);
    const depois = await dim(id);
    expect({ ...depois, coletado_em: null, atualizado_por_coleta_id: null }).toEqual({ ...antes.card, coletado_em: null, atualizado_por_coleta_id: null });
  });

  it('K-567 (A2): ciclo excluído -> restaurado -> excluído sai da cadeia do stg_card, com uma projeção só no fim ou com uma no meio; versões preservadas e dim_card.excluido_em volta a nulo', async () => {
    const em = (h: number): Date => new Date(Date.UTC(2026, 10, 3, h));
    const marca = (c: Cartao, excluido: boolean, h: number): Promise<unknown> =>
      gravarStgCard(coletor, { idOrigem: String(c.card_id), card: c, coletaId: coletaDeTeste, agora: em(h), quadroId: Q, arquivado: false, excluidoDetectado: excluido }, E);
    const eventos = async (id: string): Promise<[string, string][]> =>
      (await dono.query<{ tipo: string; ocorrido_em: Date }>(`SELECT tipo, ocorrido_em FROM ${E.bm}.evt_card WHERE card_id = $1 AND tipo <> 'criado' ORDER BY ocorrido_em`, [id]))
        .rows.map((x) => [x.tipo, x.ocorrido_em.toISOString()]);
    const esperado: [string, string][] = [
      ['excluido_detectado', em(2).toISOString()], ['restaurado', em(3).toISOString()], ['excluido_detectado', em(4).toISOString()],
    ];
    // uma projeção só, no fim da cadeia F, T, F, T
    const a = novo();
    const idA = await staging(a, [], em(1));
    await marca(a, true, 2); await marca(a, false, 3); await marca(a, true, 4);
    await projetar();
    expect(await eventos(idA)).toEqual(esperado);
    expect(await n('stg_card', 'id_origem = $1', [idA])).toBe(4);
    expect(iso((await dim(idA)).excluido_em)).toBe(em(4).toISOString());
    // uma projeção no meio (após a marca) e outra no fim: os mesmos eventos, sem duplicar
    const b = novo();
    const idB = await staging(b, [], em(1));
    await marca(b, true, 2);
    await projetar();
    expect(await eventos(idB)).toEqual([esperado[0]]);
    await marca(b, false, 3); await marca(b, true, 4);
    await projetar();
    expect(await eventos(idB)).toEqual(esperado);
    // a volta: a última versão sem marca zera excluido_em; as versões de stg_card seguem todas lá
    await marca(b, false, 5);
    await projetar();
    expect((await dim(idB)).excluido_em).toBeNull();
    expect((await eventos(idB)).map((e) => e[0])).toEqual(['excluido_detectado', 'restaurado', 'excluido_detectado', 'restaurado']);
    expect(await n('stg_card', 'id_origem = $1', [idB])).toBe(5);
    expect((await projetar()).eventos.inseridos).toBe(0);
  });

  it('transição aberta e depois fechada são duas linhas no staging e um fato só; fechar depois não duplica', async () => {
    const aberta = transicao(COL.F, t(2));
    const id = await staging(novo(), [aberta]);
    await projetar();
    await staging(novo({ card_id: Number(id) }), [{ ...aberta, end: t(3) }], relogio);
    expect(await n('stg_revision', 'card_id = $1', [id])).toBe(2);
    await projetar();
    expect(await n('fato_transicao', 'card_id = $1', [id])).toBe(1);
  });

  it('SCD2 (U-2): mudança de atributo gera versão nova com vigente_de posterior, a anterior fica; a projeção mostra a vigente', async () => {
    const id = await staging(novo(), [transicao(COL.F, t(2))]);
    await projetar();
    const v1 = await unico<{ vigente_de: Date; coluna_atual_id: string }>(`SELECT vigente_de, coluna_atual_id FROM ${E.bm}.dim_card_versao WHERE card_id = $1`, [id]);
    await staging(novo({ card_id: Number(id), column_id: COL.P, title: 'Card renomeado' }), [transicao(COL.F, t(2)), transicao(COL.P, t(3))], new Date(relogio.getTime() + 60_000));
    await projetar();
    const versoes = (await dono.query<{ vigente_de: Date; coluna_atual_id: string; titulo: string }>(`SELECT vigente_de, coluna_atual_id, titulo FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [id])).rows;
    expect(versoes).toHaveLength(2);
    expect(versoes[0]).toMatchObject({ coluna_atual_id: v1.coluna_atual_id, titulo: 'Card de teste' });
    expect(versoes[0]!.vigente_de.getTime()).toBe(v1.vigente_de.getTime());
    expect(versoes[1]!.vigente_de.getTime()).toBeGreaterThan(versoes[0]!.vigente_de.getTime());
    expect(await dim(id)).toMatchObject({ coluna_atual_id: String(COL.P), titulo: 'Card renomeado' });
    const r = await projetar();
    expect(r.versoes).toBe(0);
  });

  it('H-1 e U-2: nível pelo workflow e time do instante da entrega; card entregue antes de mudar de workflow conta onde entregou', async () => {
    const frente = await staging(novo({ type_id: TIPO.produto, workflow_id: Number(WF), column_id: COL.FF }), [transicao(COL.FF, t(2), null, WF)]);
    const entregueDepoisMudou = await staging(novo(), [transicao(COL.E, t(2)), transicao(COL.FF, t(9), null, WF)]);
    const abertoMudou = await staging(novo(), [transicao(COL.F, t(2)), transicao(COL.FF, t(9), null, WF)]);
    await projetar({ tiposNomeReal: true });
    expect(await dim(frente)).toMatchObject({ granularidade: 'frente', tipo: 'Story', equipe: TIME_A });
    expect(await dim(entregueDepoisMudou)).toMatchObject({ granularidade: 'story', equipe: TIME_A });
    expect(await dim(abertoMudou)).toMatchObject({ granularidade: 'frente' });
  });

  it('A1 do review (H-1): projeto e frente sem time na referência recebem a granularidade, com equipe nula', async () => {
    const projeto = await staging(novo({ type_id: TIPO.projeto, board_id: 35, workflow_id: Number(WP), column_id: COL.FP }), [{ ...transicao(COL.FP, t(2), null, WP), board_id: 35 }]);
    await projetar();
    expect(await dim(projeto)).toMatchObject({ granularidade: 'projeto', equipe: null });
  });

  it('K-731 (P-K668-FL3 = 1a): só o card do tipo Projeto no quadro do Gerente é projeto; reprojetar acrescenta versão em dim_card_versao sem apagar a anterior e a segunda execução não gera outra', async () => {
    const epico = await staging(novo({ type_id: TIPO.epico, board_id: 35, workflow_id: Number(WP), column_id: COL.FP }), [{ ...transicao(COL.FP, t(2), null, WP), board_id: 35 }]);
    const projeto = await staging(novo({ type_id: TIPO.projeto, board_id: 35, workflow_id: Number(WP), column_id: COL.FP }), [{ ...transicao(COL.FP, t(2), null, WP), board_id: 35 }]);
    await projetar();
    expect(await dim(epico)).toMatchObject({ granularidade: null });
    expect(await dim(projeto)).toMatchObject({ granularidade: 'projeto' });
    const versoes = (id: string): Promise<number> => n('dim_card_versao', 'card_id = $1', [id]);
    const antes = await versoes(epico);
    await projetar();
    expect(await versoes(epico)).toBe(antes);
  });

  it('K-757 L3 (ADR 0041, oráculo): a versão do staging que só acrescenta block_times não cria linha nova em dim_card_versao', async () => {
    const id = await staging(novo(), [transicao(COL.F, t(2))]);
    await projetar();
    const versoes = (): Promise<number> => n('dim_card_versao', 'card_id = $1', [id]);
    const antes = await versoes();
    await staging(novo({ card_id: Number(id), block_times: [{ reason_id: 7, start: '2026-08-21T10:00:00Z', end: null, column_id: COL.F, lane_id: 1 }] }), [transicao(COL.F, t(2))], new Date(relogio.getTime() + 60_000));
    await projetar();
    expect(await versoes()).toBe(antes);
  });

  it('K-795 (K-731 A1): o card que era projeto e deixa de ser vira granularidade NULL em dim_card, com a versão antiga (projeto) intacta e uma versão nova NULL', async () => {
    const wf35 = (extra: Cartao = {}): Cartao => novo({ board_id: 35, workflow_id: Number(WP), column_id: COL.FP, ...extra });
    const trProjeto = { ...transicao(COL.FP, t(2), null, WP), board_id: 35 };
    const id = await staging(wf35({ type_id: TIPO.projeto }), [trProjeto]);
    await projetar();
    expect(await dim(id)).toMatchObject({ granularidade: 'projeto' });
    const versoes = (): Promise<{ granularidade: string | null; vigente_de: Date }[]> =>
      dono.query<{ granularidade: string | null; vigente_de: Date }>(`SELECT granularidade, vigente_de FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [id]).then((r) => r.rows);
    const antes = await versoes();
    expect(antes).toHaveLength(1);
    expect(antes[0]).toMatchObject({ granularidade: 'projeto' });
    // o card muda de tipo no BusinessMap: deixa de ser o tipo Projeto (vira Épico) e a leitura seguinte traz o tipo novo
    await staging(wf35({ card_id: Number(id), type_id: TIPO.epico }), [trProjeto], new Date(relogio.getTime() + 60_000));
    await projetar();
    expect(await dim(id)).toMatchObject({ granularidade: null });
    const depois = await versoes();
    expect(depois).toHaveLength(2);
    expect(depois[0]).toMatchObject({ granularidade: 'projeto' });
    expect(depois[0]!.vigente_de.getTime()).toBe(antes[0]!.vigente_de.getTime());
    expect(depois[1]).toMatchObject({ granularidade: null });
    expect(depois[1]!.vigente_de.getTime()).toBeGreaterThan(depois[0]!.vigente_de.getTime());
  });

  it('U-1 e U-2: o time da tabela vigente no dia do evento (workflow que mudou de time em 2026-06-01)', async () => {
    const antes = await staging(novo({ workflow_id: Number(W2), column_id: COL.F2 }), [transicao(COL.F2, '2026-05-20 10:00:00', null, W2)]);
    const depois = await staging(novo({ workflow_id: Number(W2), column_id: COL.F2 }), [transicao(COL.F2, '2026-06-20 10:00:00', null, W2)]);
    await projetar();
    expect([(await dim(antes)).equipe, (await dim(depois)).equipe]).toEqual([TIME_B, TIME_C]);
  });

  it('H-2: Sprint não é item (sem tipo nem granularidade, fora da leitura da API); filho de Sprint não tem card_pai e filho de outro tem', async () => {
    const sprint = await staging(novo({ type_id: TIPO.sprint }), [transicao(COL.F, t(2))]);
    const filhoDeSprint = await staging(novo({ linked_cards: [{ card_id: Number(sprint), link_type: 'parent' }] }), [transicao(COL.F, t(2))]);
    const pai = await staging(novo({ type_id: TIPO.produto }), [transicao(COL.F, t(2))]);
    const filho = await staging(novo({ linked_cards: [{ card_id: Number(pai), link_type: 'parent' }] }), [transicao(COL.F, t(2))]);
    await projetar();
    expect(await dim(sprint)).toMatchObject({ tipo: null, granularidade: null });
    expect((await dim(filhoDeSprint)).card_pai).toBeNull();
    expect((await dim(filho)).card_pai).toBe(pai);
    // a leitura do painel (cartões com tipo e granularidade) não traz o Sprint
    const lidos = (await api.query<{ card_id: string }>(`SELECT card_id FROM ${E.bm}.dim_card WHERE granularidade IS NOT NULL AND tipo IS NOT NULL AND card_id = ANY($1::text[])`, [[sprint, filho]])).rows;
    expect(lidos.map((x) => x.card_id)).toEqual([filho]);
  });

  it('O18 (pedido 105): origem_bug do bug é a entrega ligada por parent ou relative; bug com bug fica sem origem; segunda projeção sem efeito; a API lê a coluna', async () => {
    const entrega = await staging(novo({ type_id: TIPO.produto }), [transicao(COL.F, t(2))]);
    const outraBug = await staging(novo(), [transicao(COL.F, t(2))]);
    const bugPai = await staging(novo({ linked_cards: [{ card_id: Number(entrega), link_type: 'parent' }] }), [transicao(COL.F, t(2))]);
    const bugRel = await staging(novo({ linked_cards: [{ card_id: Number(entrega), link_type: 'relative' }] }), [transicao(COL.F, t(2))]);
    const bugComBug = await staging(novo({ linked_cards: [{ card_id: Number(outraBug), link_type: 'relative' }] }), [transicao(COL.F, t(2))]);
    const produtoLigado = await staging(novo({ type_id: TIPO.produto, linked_cards: [{ card_id: Number(entrega), link_type: 'relative' }] }), [transicao(COL.F, t(2))]);
    await projetar();
    const confere = async (): Promise<void> => {
      expect((await dim(bugPai)).origem_bug).toBe(entrega);
      expect((await dim(bugRel)).origem_bug).toBe(entrega);
      expect((await dim(bugComBug)).origem_bug).toBeNull();
      expect((await dim(outraBug)).origem_bug).toBeNull();
      expect((await dim(produtoLigado)).origem_bug).toBeNull();
    };
    await confere();
    await projetar();
    await confere();
    const lido = (await api.query<{ origem_bug: string | null }>(`SELECT origem_bug FROM ${E.bm}.dim_card WHERE card_id = $1`, [bugRel])).rows[0]!;
    expect(lido.origem_bug).toBe(entrega);
  });

  it('H-7: card de workflow fora de todo cálculo fica na base e nos fatos, sem granularidade nem equipe', async () => {
    const id = await staging(novo({ workflow_id: Number(WX), column_id: COL.FX }), [transicao(COL.FX, t(2), null, WX)]);
    await projetar();
    expect(await dim(id)).toMatchObject({ granularidade: null, equipe: null, tipo: 'Bug interno' });
    expect(await n('fato_transicao', 'card_id = $1', [id])).toBe(1);
  });

  it('H-11: entrada em Descartado descarta (mesmo na seção 4), não entrega, e a biblioteca lê como descartado; descarte nativo vale pelo instante', async () => {
    const coluna = await staging(novo(), [transicao(COL.F, t(2)), transicao(COL.D, t(5))]);
    const nativo = await staging(novo({ discarded_at: '2026-09-03T10:00:00Z' }), [transicao(COL.F, t(2))]);
    await projetar();
    const c = await dim(coluna);
    expect(c).toMatchObject({ motivo_descarte: 'coluna_descartado', concluido_em: null });
    expect(iso(c.arquivado_em)).toBe(`${t(5).replace(' ', 'T')}.000Z`);
    expect(await dim(nativo)).toMatchObject({ motivo_descarte: 'descarte_nativo' });
    expect((await dono.query(`SELECT tipo_coluna, direcao FROM ${E.bm}.fato_transicao WHERE card_id = $1 AND coluna_destino_id = $2`, [coluna, String(COL.D)])).rows).toEqual([{ tipo_coluna: null, direcao: 'avanco' }]);
  });

  it('H-23: sem seção 2 o compromisso é a primeira entrada na seção 3; sem seção 4 a entrega é a primeira na seção 5', async () => {
    const id = await staging(novo(), [transicao(COL.B, t(0)), transicao(COL.F, t(2)), transicao(COL.A, t(7))]);
    await projetar();
    const c = await dim(id);
    expect([iso(c.comprometido_em), iso(c.concluido_em)]).toEqual([`${t(2).replace(' ', 'T')}.000Z`, `${t(7).replace(' ', 'T')}.000Z`]);
  });

  it('card sem data de criação fica só no staging; transição sem instante é contada; nenhum valor vai ao controle', async () => {
    const sem = await staging(novo({ created_at: 'sem data' }), [transicao(COL.F, t(2))]);
    const ruim = await staging(novo(), [transicao(COL.F, 'quando?'), transicao(COL.E, t(3))]);
    const r = await projetar();
    expect(await n('dim_card', 'card_id = $1', [sem])).toBe(0);
    expect(r.semCriacao).toBeGreaterThanOrEqual(1);
    expect(r.transicoes.semInstante).toBeGreaterThanOrEqual(1);
    expect(await n('fato_transicao', 'card_id = $1', [ruim])).toBe(1);
    const texto = JSON.stringify((await dono.query(`SELECT * FROM ${E.bm}.ctl_coleta_contagem WHERE coleta_id = $1`, [r.coletaId])).rows);
    expect(texto).not.toMatch(/quando\?|sem data/);
  });

  it('grants: dspd_api lê a projeção, mas não os responsáveis de dim_card nem de dim_card_versao, nem por SELECT *', async () => {
    const id = await staging(novo(), [transicao(COL.F, t(2))]);
    await projetar({ responsaveis: new Map([[id, ['7001', '7002']]]) });
    expect((await api.query(`SELECT card_id, tipo, granularidade, equipe FROM ${E.bm}.dim_card WHERE card_id = $1`, [id])).rows).toHaveLength(1);
    // colunas de pessoa vêm de COLUNAS_PESSOA (K-282): a lista acompanha o esquema e uma coluna inexistente (42703) falha a prova
    for (const tab of ['dim_card', 'dim_card_versao', 'dim_responsavel']) await provarSemPessoa(api, dono, `dspd_bm.${tab}`, E.bm);
    for (const sql of [`SELECT * FROM ${E.bm}.dim_card`, `SELECT * FROM ${E.bm}.dim_card_versao`, `SELECT * FROM ${E.bm}.dim_responsavel`]) expect(await falha(api, sql)).toMatchObject({ code: '42501' });
    expect(await unico<{ responsaveis: string[] }>(`SELECT responsaveis FROM ${E.bm}.dim_card WHERE card_id = $1`, [id])).toEqual({ responsaveis: ['7001', '7002'] });
    expect(await unico<{ responsaveis: string[] }>(`SELECT responsaveis FROM ${E.bm}.dim_card_versao WHERE card_id = $1`, [id])).toEqual({ responsaveis: ['7001', '7002'] });
  });

  it('o coletor só insere nos fatos e nas versões: UPDATE e DELETE de evt_card, fato_transicao e dim_card_versao são negados', async () => {
    for (const sql of [
      `DELETE FROM ${E.bm}.fato_transicao`, `UPDATE ${E.bm}.fato_transicao SET direcao = 'avanco'`, `DELETE FROM ${E.bm}.evt_card`, `UPDATE ${E.bm}.evt_card SET tipo = 'criado'`,
      `DELETE FROM ${E.bm}.dim_card_versao`, `UPDATE ${E.bm}.dim_card_versao SET titulo = 'x'`, `TRUNCATE ${E.bm}.dim_card_versao`,
    ]) expect(await falha(coletor, sql)).toMatchObject({ code: '42501' });
  });

  it('I-2: os responsáveis lidos pela coleta da mesma execução entram em dim_card e na versão; mudança de dono sem mudar o staging gera versão nova pelo gravarResponsaveis', async () => {
    const servidor = await subirServidorBm({
      ...cenarioVazio(),
      cards: { [`${Q}|active`]: [{ card_id: 800_100_001, title: 'Card I2', type_id: TIPO.bug, created_at: '2026-08-20T10:00:00Z', board_id: Number(Q), workflow_id: Number(W1), column_id: COL.F, owner_user_id: 5, co_owner_ids: [6], last_modified: '2026-10-30T10:00:00Z' }] },
    });
    try {
      const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-f4-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
      const lerEProjetar = async (inicio: string): Promise<void> => {
        const responsaveis = new Map<string, string[]>();
        avancar();
        await coletarCards({ cliente, pool: coletor, S: E, quadros: [Number(Q)], hostBase: 'bm.f4.test', agora, responsaveis }, { tipo: 'carga_inicial', inicio });
        await projetar({ responsaveis });
      };
      await lerEProjetar('2025-11-01');
      expect(await unico(`SELECT responsaveis FROM ${E.bm}.dim_card WHERE card_id = '800100001'`)).toEqual({ responsaveis: ['5', '6'] });
      expect(await n('dim_card_versao', "card_id = '800100001'")).toBe(1);
      // outro dono, mesmo staging (o responsável nunca está no staging): entra versão nova, a anterior fica
      (servidor.cenario.cards[`${Q}|active`]![0] as Cartao).owner_user_id = 8;
      await lerEProjetar('2025-11-02');
      expect(await n('stg_card', "id_origem = '800100001'")).toBe(1);
      expect((await dono.query(`SELECT responsaveis FROM ${E.bm}.dim_card_versao WHERE card_id = '800100001' ORDER BY vigente_de`)).rows).toEqual([{ responsaveis: ['5', '6'] }, { responsaveis: ['6', '8'] }]);
      expect(await unico(`SELECT responsaveis FROM ${E.bm}.dim_card WHERE card_id = '800100001'`)).toEqual({ responsaveis: ['6', '8'] });
      // projetar sem a coleta (sem mapa) nunca apaga o conjunto gravado
      await projetar();
      expect(await unico(`SELECT responsaveis FROM ${E.bm}.dim_card WHERE card_id = '800100001'`)).toEqual({ responsaveis: ['6', '8'] });
    } finally {
      await servidor.fechar();
    }
  });

  it('DT-1: reconstruir a projeção preserva dim_responsavel (mesmas linhas, nomes e atualizado_em) e os responsáveis do card, com zero chamadas a /users', async () => {
    const id = await staging(novo(), [transicao(COL.F, t(2)), transicao(COL.E, t(3))]);
    await projetar({ responsaveis: new Map([[id, ['7101']]]) });
    await coletor.query(`INSERT INTO ${E.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ('7101', 'NOME-MARCADOR-F4', '2026-09-30T08:00:00Z'), ('7102', 'OUTRO-NOME-MARCADOR', '2026-10-15T08:00:00Z')`);
    const resp = () => dono.query(`SELECT responsavel_id, responsavel_nome, atualizado_em FROM ${E.bm}.dim_responsavel ORDER BY responsavel_id`).then((r) => r.rows);
    const antes = { resp: await resp(), fatos: await n('fato_transicao'), versoes: await n('dim_card_versao'), cards: await n('dim_card') };
    const servidor = await subirServidorBm(cenarioVazio());
    try {
      const r = await projetar({ reconstruir: true });
      expect(r.cards).toBeGreaterThan(0);
      expect(await resp()).toEqual(antes.resp);
      expect(await n('dim_responsavel')).toBe(2);
      expect(await unico(`SELECT responsaveis FROM ${E.bm}.dim_card WHERE card_id = $1`, [id])).toEqual({ responsaveis: ['7101'] });
      expect([await n('fato_transicao'), await n('dim_card_versao'), await n('dim_card')]).toEqual([antes.fatos, antes.versoes, antes.cards]);
      // o projetor não tem cliente HTTP: o servidor falso não recebe nada, e a lista de tabelas limpas não tem dim_responsavel
      expect(servidor.pedidos).toHaveLength(0);
      expect([...TABELAS_LIMPAS_NA_RECONSTRUCAO]).not.toContain('dim_responsavel');
    } finally {
      await servidor.fechar();
    }
  });

  it('L2-b: o mapa field_id -> coluna do ref_dominio preenche as colunas de lista; desconhecido vira nulo; versão nova só onde o atributo mudou; sem mapa, nulas', async () => {
    const mapa = new Map([['91201', new Map([['Alta', 'alta']])], ['91202', new Map([['Sis', 'sis-1']])]]);
    const bruto = (valor: string, extra: Cartao = {}): Cartao => novo({ custom_fields: [{ field_id: 91201, value: valor }, { field_id: 91202, value: 'Sis' }], ...extra });
    const grava = (c: Cartao, quando = relogio): Promise<void> => gravarStgCard(
      coletor, { idOrigem: String(c.card_id), card: c, dominios: mapa, coletaId: coletaDeTeste, agora: quando, quadroId: Q, arquivado: false, excluidoDetectado: false }, E).then(() => undefined);
    const semMapa = bruto('Alta');
    await grava(semMapa);
    await projetar();
    expect(await dim(String(semMapa.card_id))).toMatchObject({ area_solicitante: null, sistema: null });
    const vAntes = await n('dim_card_versao', 'card_id = $1', [String(semMapa.card_id)]);

    const ligacoes: [string, string][] = [['91201', 'area_solicitante'], ['91202', 'sistema']];
    for (const [codigo, coluna] of ligacoes) {
      await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('campo_customizado', $1, '2020-01-01', $2, 0)`, [codigo, coluna]);
    }
    try {
      const desc = bruto('Fora do dominio');
      await grava(desc, new Date(relogio.getTime() + 1000));
      await projetar();
      // o card antigo ganha as colunas e uma versão nova (atributo mudou); o novo tem o desconhecido como nulo
      expect(await dim(String(semMapa.card_id))).toMatchObject({ area_solicitante: 'alta', sistema: 'sis-1' });
      expect(await n('dim_card_versao', 'card_id = $1', [String(semMapa.card_id)])).toBe(vAntes + 1);
      expect(await dim(String(desc.card_id))).toMatchObject({ area_solicitante: null, sistema: 'sis-1' });
      const r = await projetar();
      expect(r.versoes).toBe(0);
      expect(r.notas.campo_fora_do_dominio).toBeGreaterThanOrEqual(1);
      expect(await n('dim_card_versao', 'card_id = $1', [String(semMapa.card_id)])).toBe(vAntes + 1);
    } finally {
      await dono.query(`DELETE FROM ${E.bm}.ref_dominio WHERE campo = 'campo_customizado' AND codigo = ANY($1::text[])`, [['91201', '91202']]);
    }
  });

  it('C2a: o deadline nativo preenche data_acordada em dim_card e dim_card_versao; segunda projeção sem mudança não cria versão; prazo mudado gera versão; prazo removido volta a nulo sem apagar versão', async () => {
    const versoes = (id: string) => dono.query<{ data_acordada: string | null }>(`SELECT data_acordada::text AS data_acordada FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [id]).then((r) => r.rows.map((x) => x.data_acordada));
    const prazo = async (id: string): Promise<string | null> => (await unico<{ d: string | null }>(`SELECT data_acordada::text AS d FROM ${E.bm}.dim_card WHERE card_id = $1`, [id])).d;
    const base = novo({ deadline: '2026-10-30' });
    const id = await staging(base);
    await projetar();
    expect(await prazo(id)).toBe('2026-10-30');
    expect(await versoes(id)).toEqual(['2026-10-30']);

    const r = await projetar();
    expect(r.versoes).toBe(0);
    expect(await versoes(id)).toEqual(['2026-10-30']);

    await staging({ ...base, deadline: '2026-11-15' }, [], new Date(relogio.getTime() + 60_000));
    await projetar();
    expect(await prazo(id)).toBe('2026-11-15');
    expect(await versoes(id)).toEqual(['2026-10-30', '2026-11-15']);

    const semPrazo: Cartao = { ...base };
    delete semPrazo.deadline;
    await staging(semPrazo, [], new Date(relogio.getTime() + 120_000));
    await projetar();
    expect(await prazo(id)).toBeNull();
    expect(await versoes(id)).toEqual(['2026-10-30', '2026-11-15', null]);

    // Q-RO-6c e L13 (c): data e hora com deslocamento grava o dia civil de Brasília (meia-noite UTC em ponto fica no dia gravado); sem deslocamento fica nulo com a nota.
    const comHora = novo({ deadline: '2026-10-30T01:00:00Z' });
    await staging(comHora);
    await projetar();
    expect(await prazo(String(comHora.card_id))).toBe('2026-10-29');
    const ruim = novo({ deadline: '2026-10-30 10:00:00' });
    await staging(ruim);
    const rr = await projetar();
    expect(await prazo(String(ruim.card_id))).toBeNull();
    expect(rr.notas.deadline_fora_da_forma).toBeGreaterThanOrEqual(1);
  });

  it('C8a (K-306): priority do staging vira severidade em dim_card pelo mapa vigente do ref_dominio; fora do mapa e nulo ficam sem severidade; sem mapa, nenhuma', async () => {
    const com = (priority: unknown): Cartao => novo({ priority });
    const crit = await staging(com(1));
    const baixa = await staging(com(4));
    const fora = await staging(com(5));
    const nulo = await staging(novo());
    await projetar();
    for (const id of [crit, baixa, fora, nulo]) expect((await dim(id)).severidade).toBeNull();

    const mapa: [string, string][] = [['1', 'Crítica'], ['2', 'Alta'], ['3', 'Média'], ['4', 'Baixa']];
    for (const [codigo, rotulo] of mapa) {
      await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('prioridade_severidade', $1, '2020-01-01', $2, 0)`, [codigo, rotulo]);
    }
    try {
      const r = await projetar();
      expect((await dim(crit)).severidade).toBe('Crítica');
      expect((await dim(baixa)).severidade).toBe('Baixa');
      expect((await dim(fora)).severidade).toBeNull();
      expect((await dim(nulo)).severidade).toBeNull();
      expect(r.notas.priority_fora_do_mapa).toBeGreaterThanOrEqual(1);
    } finally {
      await dono.query(`DELETE FROM ${E.bm}.ref_dominio WHERE campo = 'prioridade_severidade'`);
    }
  });

  it('105 (E7.5): fase de detecção do bug pela coluna do pai na criação do bug, pela tabela fase_deteccao_coluna; história preservada (versão nova, nunca sobrescrita); sem tabela, nenhuma', async () => {
    // pai: backlog em t(2), desenvolvimento em t(4), revisão em t(7); pai2: desenvolvimento em t(2) e entrega em t(4)
    const pai = await staging(novo({ type_id: TIPO.produto, column_id: COL.P }), [transicao(COL.B, t(2)), transicao(COL.F, t(4)), transicao(COL.P, t(7))]);
    const pai2 = await staging(novo({ type_id: TIPO.produto, column_id: COL.E }), [transicao(COL.F, t(2)), transicao(COL.E, t(4))]);
    const filhoDe = (idPai: string | number, quando: string): Cartao => novo({ created_at: quando, linked_cards: [{ card_id: Number(idPai), link_type: 'parent' }] });
    const antesDoDev = await staging(filhoDe(pai, t(3)));
    const emDev = await staging(filhoDe(pai, t(5)));
    const emRevisao = await staging(filhoDe(pai, t(8)));
    const naInicial = await staging(filhoDe(pai, t(1)));
    const emDevDoPai2 = await staging(filhoDe(pai2, t(3)));
    const depoisDeEntregue = await staging(filhoDe(pai2, t(5)));
    const semPai = await staging(novo());
    const paiForaDaBase = await staging(filhoDe(700_000_001, t(5)));
    const naoBug = await staging(novo({ type_id: TIPO.produto, created_at: t(5), linked_cards: [{ card_id: Number(pai), link_type: 'parent' }] }));
    const todos = [antesDoDev, emDev, emRevisao, naInicial, emDevDoPai2, depoisDeEntregue, semPai, paiForaDaBase, naoBug];
    const fases = async (): Promise<(string | null)[]> => Promise.all(todos.map(async (id) => (await dim(id)).fase_deteccao as string | null));
    const versoes = (id: string): Promise<number> => n('dim_card_versao', 'card_id = $1', [id]);

    // sem tabela: nenhuma fase e nenhuma contagem de fase
    const sem = await projetar();
    expect(await fases()).toEqual(todos.map(() => null));
    expect(sem.deteccoesGravadas).toBe(0);
    expect(sem.notas.fase_sem_mapa).toBeUndefined();
    const v0 = await versoes(emDev);

    const tabela: [string, string][] = [[String(COL.F), 'Desenvolvimento'], [String(COL.P), 'Revisão de código'], [String(COL.E), 'Produção']];
    for (const [codigo, rotulo] of tabela) {
      await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('fase_deteccao_coluna', $1, '2020-01-01', $2, 0)`, [codigo, rotulo]);
    }
    try {
      const r = await projetar();
      // antesDoDev: pai ainda em backlog em t(3) -> sem fase (P-2); emDev: Desenvolvimento; emRevisao: Revisão de código; naInicial: coluna inicial do pai (backlog) -> sem fase
      expect(await fases()).toEqual([null, 'Desenvolvimento', 'Revisão de código', null, 'Desenvolvimento', 'Produção', null, null, null]);
      expect(r.notas.fase_pai_antes_do_desenvolvimento).toBeGreaterThanOrEqual(2);
      expect(r.notas.bug_pai_fora_da_base).toBeGreaterThanOrEqual(1);
      expect(r.notas.bug_sem_card_pai).toBeGreaterThanOrEqual(1);
      expect(r.deteccoesGravadas).toBeGreaterThanOrEqual(3);
      // a história fica: a versão sem fase continua, e entra uma nova com a fase
      expect(await versoes(emDev)).toBe(v0 + 1);
      expect((await dono.query(`SELECT fase_deteccao FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [emDev])).rows).toEqual([{ fase_deteccao: null }, { fase_deteccao: 'Desenvolvimento' }]);
      expect(await versoes(semPai)).toBe(1);

      // idempotente: nada novo
      const depois = await projetar();
      expect(depois.deteccoesGravadas).toBe(0);
      expect(depois.versoes).toBe(0);
      expect(await versoes(emDev)).toBe(v0 + 1);

      // troca de linha da tabela (D-x do dono): a fase muda, a anterior fica na versão antiga
      await dono.query(`UPDATE ${E.bm}.ref_dominio SET vigente_ate = '2020-06-01' WHERE campo = 'fase_deteccao_coluna' AND codigo = $1`, [String(COL.F)]);
      await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('fase_deteccao_coluna', $1, '2020-06-01', 'Teste interno', 0)`, [String(COL.F)]);
      await projetar();
      expect((await dim(emDev)).fase_deteccao).toBe('Teste interno');
      expect((await dono.query(`SELECT fase_deteccao FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [emDev])).rows)
        .toEqual([{ fase_deteccao: null }, { fase_deteccao: 'Desenvolvimento' }, { fase_deteccao: 'Teste interno' }]);

      // reconstruir a projeção a partir da staging não apaga a fase (vem da versão vigente)
      await projetar({ reconstruir: true });
      expect((await dim(emDev)).fase_deteccao).toBe('Teste interno');
      expect((await dim(emRevisao)).fase_deteccao).toBe('Revisão de código');
    } finally {
      await dono.query(`DELETE FROM ${E.bm}.ref_dominio WHERE campo = 'fase_deteccao_coluna'`);
    }
  });

  it('113 (K-623b L2b): etapa do bug pela mesma coluna do pai, pela tabela etapa_deteccao_coluna; grava junto da fase, com versão nova e sem alterar versão antiga; sem tabela de etapas, nenhuma', async () => {
    const pai = await staging(novo({ type_id: TIPO.produto, column_id: COL.P }), [transicao(COL.B, t(2)), transicao(COL.F, t(4)), transicao(COL.P, t(7))]);
    const pai2 = await staging(novo({ type_id: TIPO.produto, column_id: COL.E }), [transicao(COL.F, t(2)), transicao(COL.E, t(4))]);
    const filhoDe = (idPai: string | number, quando: string): Cartao => novo({ created_at: quando, linked_cards: [{ card_id: Number(idPai), link_type: 'parent' }] });
    const emDev = await staging(filhoDe(pai, t(5)));
    const emRevisao = await staging(filhoDe(pai, t(8)));
    const depoisDeEntregue = await staging(filhoDe(pai2, t(5)));
    const semPai = await staging(novo());
    const todos = [emDev, emRevisao, depoisDeEntregue, semPai];
    const etapas = async (): Promise<(string | null)[]> => Promise.all(todos.map(async (id) => (await dim(id)).etapa_deteccao as string | null));
    const versoes = (id: string): Promise<number> => n('dim_card_versao', 'card_id = $1', [id]);
    const insere = (campo: string, codigo: string, rotulo: string, de = '2020-01-01'): Promise<unknown> =>
      dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ($1, $2, $3, $4, 0)`, [campo, codigo, de, rotulo]);

    for (const [codigo, rotulo] of [[String(COL.F), 'Desenvolvimento'], [String(COL.P), 'Revisão de código'], [String(COL.E), 'Produção']] as const) await insere('fase_deteccao_coluna', codigo, rotulo);
    try {
      // só a tabela de fases: a fase é gravada e a etapa fica nula, sem nota de etapa
      const sem = await projetar();
      expect(await etapas()).toEqual([null, null, null, null]);
      expect(sem.notas.etapa_sem_mapa).toBeUndefined();
      expect((await dim(emDev)).fase_deteccao).toBe('Desenvolvimento');
      const v0 = await versoes(emDev);

      for (const [codigo, rotulo] of [[String(COL.F), 'Desenvolvimento'], [String(COL.P), 'Revisão pronta'], [String(COL.E), 'Em produção']] as const) await insere('etapa_deteccao_coluna', codigo, rotulo);
      const r = await projetar();
      expect(await etapas()).toEqual(['Desenvolvimento', 'Revisão pronta', 'Em produção', null]);
      expect(r.deteccoesGravadas).toBeGreaterThanOrEqual(3);
      // a história fica: a versão sem etapa continua, e entra uma nova com a etapa
      expect(await versoes(emDev)).toBe(v0 + 1);
      expect((await dono.query(`SELECT etapa_deteccao FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [emDev])).rows.at(-1)).toEqual({ etapa_deteccao: 'Desenvolvimento' });
      expect((await dono.query(`SELECT etapa_deteccao FROM ${E.bm}.dim_card_versao WHERE card_id = $1 ORDER BY vigente_de`, [emDev])).rows.slice(0, -1).every((x) => x.etapa_deteccao === null)).toBe(true);
      expect(await versoes(semPai)).toBe(1);

      // idempotente: nada novo
      const depois = await projetar();
      expect(depois.deteccoesGravadas).toBe(0);
      expect(depois.versoes).toBe(0);
      expect(await versoes(emDev)).toBe(v0 + 1);

      // reconstruir a projeção a partir da staging não apaga a etapa (vem da versão vigente)
      await projetar({ reconstruir: true });
      expect(await etapas()).toEqual(['Desenvolvimento', 'Revisão pronta', 'Em produção', null]);
    } finally {
      await dono.query(`DELETE FROM ${E.bm}.ref_dominio WHERE campo IN ('fase_deteccao_coluna', 'etapa_deteccao_coluna')`);
    }
  });
});
