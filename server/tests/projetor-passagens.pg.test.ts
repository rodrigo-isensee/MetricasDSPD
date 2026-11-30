import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { revisionIdDaTransicao } from '../src/modulos/businessmap/allow-list.js';
import { projetarPassagens } from '../src/modulos/businessmap/projetar-passagens.js';
import { projetarBusinessMap, type ResponsaveisDoCard } from '../src/modulos/businessmap/projetor.js';
import { gravarStgCard, gravarStgRevision } from '../src/modulos/businessmap/staging.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel, type ClienteLike, type Consultavel, type PoolLike } from '../src/plataforma/db/pool.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { poolDe, url } from './pg/ctx.js';

// Pedido 121 (K-549 F1c, E1.568; plano 112 seções 5 e 8, itens 4 e 5): o passo `projetarPassagens` no fim do lote do projetor, contra PostgreSQL real.
// Os ids de responsável são marcadores inventados (PESSOA-*). Nenhuma chamada ao BusinessMap: o servidor falso só existe para provar que a reprojeção não o chama.
const d = describe.skipIf(!url);
const Q = '9501';
const W = '95001';
const COL = { B: 95011, C: 95012, F: 95013, E: 95015 };
const TIPO = 95101;
const ATE = (v: unknown): string | null => (v === null ? null : (v as Date).toISOString());
const DIA = (dia: number, hora = 12): Date => new Date(Date.UTC(2026, 10, dia, hora));

d('K-549 F1c: projetarPassagens no fim do lote do projetor', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool, coletor: pg.Pool, falso: ServidorBm;
  let relogio = DIA(20);
  let coletaDeTeste = 0;
  let seq = 0;

  const dim = async (id: string) => (await dono.query<Record<string, unknown>>(`SELECT * FROM ${E.bm}.dim_card WHERE card_id = $1`, [id])).rows[0]!;
  const passagens = async (ids: readonly string[]): Promise<Record<string, number | null>> =>
    Object.fromEntries((await dono.query<{ card_id: string; passagens: number | null }>(
      `SELECT card_id, passagens FROM ${E.bm}.dim_card WHERE card_id = ANY($1) ORDER BY card_id`, [ids])).rows.map((r) => [r.card_id, r.passagens]));
  const versoes = async () => (await dono.query(`SELECT card_id, vigente_de, responsaveis, coleta_id FROM ${E.bm}.dim_card_versao ORDER BY card_id, vigente_de`)).rows;
  const projetar = (quando: Date, extra: Record<string, unknown> = {}, pool: PoolLike = coletor) => {
    relogio = quando;
    return projetarBusinessMap({ pool, S: E, agora: () => quando, ...extra });
  };
  const mapa = (porCard: Record<string, string[] | null>): ResponsaveisDoCard => new Map(Object.entries(porCard));
  const card = (extra: Cartao = {}): Cartao => ({
    card_id: 950_000_000 + ++seq, title: 'Card de F1c', type_id: TIPO, created_at: '2026-10-01T10:00:00Z', board_id: Number(Q), workflow_id: Number(W), column_id: COL.F, ...extra,
  });
  const tr = (coluna: number, inicio: string): Cartao => ({ board_id: Number(Q), workflow_id: Number(W), lane_id: 1, column_id: coluna, section: 3, start: inicio, end: null });
  async function staging(c: Cartao, transicoes: Cartao[]): Promise<string> {
    const id = String(c.card_id);
    await gravarStgCard(coletor, { idOrigem: id, card: c, coletaId: coletaDeTeste, agora: relogio, quadroId: Q, arquivado: false, excluidoDetectado: false }, E);
    for (const x of transicoes) await gravarStgRevision(coletor, { cardId: id, revisionId: revisionIdDaTransicao(x)!, revisao: x, tipo: 'transicao', coletaId: coletaDeTeste, agora: relogio }, E);
    return id;
  }
  /** Entregue entre 19/11 e 27/11 (instantes UTC), a menos que se diga outra coisa. */
  const entregue = (compromisso = '2026-11-19 10:00:00', entrega: string | null = '2026-11-27 10:00:00') =>
    staging(card(), [tr(COL.C, compromisso), ...(entrega === null ? [] : [tr(COL.E, entrega)])]);
  /** Cliente que conta, por tipo, as consultas do passo (a leitura das versões e a gravação de `passagens`). */
  const contador = (base: Consultavel) => {
    const c = { leituras: 0, gravacoes: 0 };
    const db: Consultavel = {
      query: (texto, valores) => {
        if (/FROM \S+\.dim_card c LEFT JOIN \S+\.dim_card_versao v/.test(texto)) c.leituras += 1;
        if (/UPDATE \S+\.dim_card AS c SET passagens/.test(texto)) c.gravacoes += 1;
        return base.query(texto, valores);
      },
    };
    return { c, db };
  };

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 4 });
    falso = await subirServidorBm();
    const versao = (await dono.query<{ versao_id: string }>(
      `INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ('2020-01-01', 'businessmap', 'f1c', 'f1c', 'qa-f1c', now()) RETURNING versao_id`)).rows[0]!.versao_id;
    const rastro = [`'carga_inicial'`, versao, `'qa'`].join(', ');
    await dono.query(`INSERT INTO ${E.bm}.ref_time (time_id, vigente_de, nome, ativo, motivo, versao_id, registrado_por) VALUES (9501, '2020-01-01', 'Time F1c', true, ${rastro})`);
    await dono.query(
      `INSERT INTO ${E.bm}.ref_time_workflow (workflow_id, vigente_de, vigente_ate, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por)
       VALUES ('${W}', '2020-01-01', NULL, '${Q}', 9501, 'time', NULL, ${rastro})`);
    await dono.query(`INSERT INTO ${E.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, nome, tipo_api, nivel) VALUES ('${Q}', '${W}', '2020-01-01', 'WF F1c', 0, 'story')`);
    const coluna = (id: number, section: number, papel: string | null, tipo: string | null, ordem: number) => dono.query(
      `INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
       VALUES ($1, $2, '2020-01-01', $3, $4, $5, $6, $7, $8, $9, true, false)`, [Q, String(id), `Coluna ${id}`, tipo, papel, ordem, W, section, tipo === 'fila' ? 2 : tipo === 'execucao' ? 1 : null]);
    await coluna(COL.B, 1, 'backlog', 'fila', 1); await coluna(COL.C, 2, 'compromisso', 'fila', 2); await coluna(COL.F, 3, 'trabalho', 'execucao', 3);
    await coluna(COL.E, 4, 'entrega', 'execucao', 5);
    await dono.query(`INSERT INTO ${E.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', 'Story', true, 'produto')`, [String(TIPO)]);
    coletaDeTeste = Number((await dono.query<{ coleta_id: string }>(
      `INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'f1c') RETURNING coleta_id`)).rows[0]!.coleta_id);
  });
  afterAll(async () => {
    await Promise.all([coletor.end(), falso.fechar()]);
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  // Estes cenários dividem o mesmo banco; o grupo de cards abaixo é projetado em três coletas (20/11, 23/11 e 29/11).
  const cenario: Record<string, string> = {};
  const MARCADOR = 'PESSOA';

  it('item 4 em pg: A para B dá 1; {A,B} para {C,D} dá 1; A para A+B dá 0; troca depois da entrega não conta; o resto fica nulo, nunca 0', async () => {
    cenario.aParaB = await entregue();
    cenario.conjuntos = await entregue();
    cenario.acrescimo = await entregue();
    cenario.depoisDaEntrega = await entregue();
    cenario.semResponsavel = await entregue();
    cenario.naoEntregue = await entregue('2026-11-19 10:00:00', null);
    cenario.antesDoHistorico = await entregue('2026-11-17 10:00:00');
    // fronteira (R9-3, fonte única no contratos): comprometido exatamente no início do histórico (18/11 00:00 em -03:00 = 03:00 UTC) conta; um segundo antes não; comprometido em 17/11 fica nulo
    cenario.naFronteira = await entregue('2026-11-18 03:00:00');
    cenario.umSegundoAntes = await entregue('2026-11-18 02:59:59');
    const ids = Object.values(cenario);
    // coleta 1 (20/11): primeira versão de cada card, com o conjunto lido naquela coleta
    await projetar(DIA(20), { responsaveis: mapa({
      [cenario.aParaB!]: [`${MARCADOR}-A`], [cenario.conjuntos!]: [`${MARCADOR}-A`, `${MARCADOR}-B`], [cenario.acrescimo!]: [`${MARCADOR}-A`],
      [cenario.depoisDaEntrega!]: [`${MARCADOR}-A`], [cenario.semResponsavel!]: [], [cenario.naoEntregue!]: [`${MARCADOR}-A`],
      [cenario.antesDoHistorico!]: [`${MARCADOR}-A`], [cenario.naFronteira!]: [`${MARCADOR}-A`], [cenario.umSegundoAntes!]: [`${MARCADOR}-A`],
    }) });
    // coleta 2 (23/11): o conjunto muda
    await projetar(DIA(23), { responsaveis: mapa({
      [cenario.aParaB!]: [`${MARCADOR}-B`], [cenario.conjuntos!]: [`${MARCADOR}-C`, `${MARCADOR}-D`], [cenario.acrescimo!]: [`${MARCADOR}-A`, `${MARCADOR}-B`],
      [cenario.naoEntregue!]: [`${MARCADOR}-B`], [cenario.antesDoHistorico!]: [`${MARCADOR}-B`], [cenario.naFronteira!]: [`${MARCADOR}-B`], [cenario.umSegundoAntes!]: [`${MARCADOR}-B`],
    }) });
    // coleta 3 (29/11): a troca vem depois de `concluido_em` (27/11)
    await projetar(DIA(29), { responsaveis: mapa({ [cenario.depoisDaEntrega!]: [`${MARCADOR}-B`] }) });
    expect(await passagens(ids)).toEqual({
      [cenario.aParaB!]: 1, [cenario.conjuntos!]: 1, [cenario.acrescimo!]: 0, [cenario.depoisDaEntrega!]: 0,
      [cenario.semResponsavel!]: null, [cenario.naoEntregue!]: null, [cenario.antesDoHistorico!]: null, [cenario.naFronteira!]: 1, [cenario.umSegundoAntes!]: null,
    });
    expect(ATE((await dim(cenario.naFronteira!)).comprometido_em)).toBe('2026-11-18T03:00:00.000Z');
  });

  it('resultado independe do TimeZone da sessão do banco (a fronteira é entre instantes)', async () => {
    const cliente = await coletor.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query(`SET LOCAL TIME ZONE 'UTC'`);
      await projetarPassagens(cliente, E, Object.values(cenario));
      await cliente.query('COMMIT');
    } finally { cliente.release(); }
    const p = await passagens(Object.values(cenario));
    expect([p[cenario.naFronteira!], p[cenario.umSegundoAntes!]]).toEqual([1, null]);
  });

  it('a mesma quantidade de consultas com 1 card ou com 50: uma leitura e uma gravação por lote', async () => {
    const cinquenta: string[] = [];
    const donos: Record<string, string[]> = {};
    relogio = DIA(20); // a primeira versão nasce antes da entrega (27/11)
    for (let i = 0; i < 50; i++) { const id = await entregue(); cinquenta.push(id); donos[id] = [`${MARCADOR}-X${i}`]; }
    await projetar(DIA(21), { responsaveis: mapa(donos) });
    await projetar(DIA(24), { responsaveis: mapa(Object.fromEntries(cinquenta.map((id, i) => [id, [`${MARCADOR}-Y${i}`]]))) });
    const um = contador(coletor);
    const todos = contador(coletor);
    await projetarPassagens(um.db, E, [cinquenta[0]!]);
    const r = await projetarPassagens(todos.db, E, cinquenta);
    expect(um.c).toEqual({ leituras: 1, gravacoes: 1 });
    expect(todos.c).toEqual({ leituras: 1, gravacoes: 1 });
    expect(r).toEqual({ comDado: 50, semDado: 0 });
    expect(Object.values(await passagens(cinquenta))).toEqual(Array(50).fill(1));
  });

  it('no projetor o passo roda uma vez por lote, depois da gravação de dim_card, e `ctl_coleta_contagem` recebe só números', async () => {
    const conta = { leituras: 0, gravacoes: 0 };
    const cliente = (c: pg.PoolClient): ClienteLike => ({
      query: ((texto: string, valores?: unknown[]) => {
        if (/FROM \S+\.dim_card c LEFT JOIN \S+\.dim_card_versao v/.test(texto)) conta.leituras += 1;
        if (/UPDATE \S+\.dim_card AS c SET passagens/.test(texto)) conta.gravacoes += 1;
        return c.query(texto, valores);
      }) as ClienteLike['query'],
      release: (x) => c.release(x as boolean | undefined),
    });
    const contado: PoolLike = { query: (t, v) => coletor.query(t, v), end: async () => undefined, connect: async () => cliente(await coletor.connect()) };
    const total = Number((await dono.query<{ n: string }>(`SELECT count(DISTINCT id_origem) AS n FROM ${E.bm}.stg_card`)).rows[0]!.n);
    expect(total).toBeLessThanOrEqual(500); // um lote só
    const r = await projetar(DIA(30, 10), {}, contado);
    expect(conta).toEqual({ leituras: 1, gravacoes: 1 });
    expect(r.passagens.comDado + r.passagens.semDado).toBe(r.cards - r.semCriacao);
    const linhas = (await dono.query<{ entidade: string; lidos: unknown; inseridos: unknown; ja_existentes: unknown; falhas: unknown }>(
      `SELECT entidade, lidos, inseridos, ja_existentes, falhas FROM ${E.bm}.ctl_coleta_contagem WHERE coleta_id = $1 AND entidade LIKE 'projecao_passagens%' ORDER BY entidade`, [r.coletaId])).rows;
    expect(linhas.map((l) => l.entidade)).toEqual(['projecao_passagens_com_dado', 'projecao_passagens_sem_dado']);
    for (const l of linhas) for (const v of [l.lidos, l.inseridos, l.ja_existentes, l.falhas]) expect(Number.isInteger(Number(v))).toBe(true);
    expect(linhas.map((l) => Number(l.lidos))).toEqual([r.passagens.comDado, r.passagens.semDado]);
    // nenhum id de responsável (marcador) em nenhuma contagem nem falha do controle
    for (const t of ['ctl_coleta_contagem', 'ctl_coleta_falha', 'ctl_coleta']) {
      expect(Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.${t} x WHERE x::text LIKE $1`, [`%${MARCADOR}%`])).rows[0]!.n)).toBe(0);
    }
  });

  it('item 5: reprojetar tudo (comum e com reconstrução, sem coleta) dá os mesmos valores, deixa dim_card_versao igual e faz zero chamadas ao servidor falso', async () => {
    const ids = Object.values(cenario);
    const antes = { p: await passagens(ids), v: await versoes() };
    expect(Object.values(antes.p).some((v) => v === 1)).toBe(true);
    const pedidos = falso.pedidos.length;
    await projetar(DIA(30, 11));
    expect(await passagens(ids)).toEqual(antes.p);
    // reconstrução: `dim_card` é apagada e regravada; a coluna volta do banco, não da API
    const r = await projetar(DIA(30, 13), { reconstruir: true });
    expect(await passagens(ids)).toEqual(antes.p);
    expect(await versoes()).toEqual(antes.v);
    expect(r.versoes).toBe(0);
    expect(falso.pedidos.length - pedidos).toBe(0);
    expect(falso.pedidos).toHaveLength(0);
  });
});
