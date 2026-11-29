import { MOTIVOS_BLOQUEIO_PUBLICADOS } from '@metricas-dspd/contratos';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { projetarBusinessMap } from '../src/modulos/businessmap/projetor.js';
import { gravarStgCard } from '../src/modulos/businessmap/staging.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';

// Lote 4a do 075 (K-204): `evt_bloqueio` pela projeção, contra PostgreSQL real. Cards sem `created_at` ficam só no staging e nos eventos de bloqueio.
const d = describe.skipIf(!url);
const Q = '9201'; const COL_ENTREGA = '92011'; const COL_TRABALHO = '92012'; const COL_DESCARTE = '92013';
const MARCADOR = 'MARCADOR-PESSOA-075';
const H = (h: number): Date => new Date(Date.UTC(2026, 10, 1, h));

d('lote 4a do 075: projetor grava evt_bloqueio', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool, coletor: pg.Pool, coleta = 0, seq = 0;
  const n = async (onde = 'true', params: unknown[] = []): Promise<number> => Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.evt_bloqueio WHERE ${onde}`, params)).rows[0]!.n);
  const projetar = () => projetarBusinessMap({ pool: coletor, S: E, agora: () => new Date() });
  const dominios = new Map([['5001', new Map([['10', 'FORN_A']])]]);
  /** Uma versão do card no staging, pelo gravador da F3 (a allow-list vale), coletada na hora `h`. */
  const versao = (id: string, h: number, card: Record<string, unknown> = {}) => gravarStgCard(coletor, {
    idOrigem: id, card: { card_id: Number(id), board_id: Number(Q), column_id: Number(COL_TRABALHO), title: `v${h}`, is_blocked: false, ...card }, dominios, coletaId: coleta, agora: H(h), quadroId: Q, arquivado: false, excluidoDetectado: card.excluido === true,
  }, E);
  const novoId = (): string => String(920_000_000 + ++seq);

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 2 });
    await dono.query(`INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
      VALUES ($1, $2, '2020-01-01', 'Entrega', 'execucao', 'entrega', 2, '92002', 4, 1, true, false)`, [Q, COL_ENTREGA]);
    await dono.query(`INSERT INTO ${E.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, workflow_id, section, flow_type, eh_folha, eh_descarte)
      VALUES ($1, $2, '2020-01-01', 'Descarte', 'execucao', NULL, 3, '92002', 4, 1, true, true)`, [Q, COL_DESCARTE]);
    await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('campo_customizado', '5001', '2020-01-01', 'fornecedor', 0)`);
    coleta = Number((await dono.query<{ coleta_id: string }>(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
  });
  afterAll(async () => {
    await coletor.end();
    for (const s of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await dono.end();
  });

  it('CA-075-6 e CA-075-12: abre e fecha; reprojeção e coleta repetida não criam linha; fornecedor só do custom_fields do bm; motivo só dígitos', async () => {
    const id = novoId();
    await versao(id, 9); await versao(id, 10, { is_blocked: true, block_reason: { reason_id: 7 }, custom_fields: [{ field_id: 5001, value: 10 }] }); await versao(id, 11);
    await projetar();
    const eventos = (await dono.query(`SELECT tipo, motivo_codigo, coluna_id, fornecedor_codigo, ocorrido_em FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 ORDER BY tipo`, [id])).rows;
    expect(eventos).toEqual([
      { tipo: 'fim', motivo_codigo: null, coluna_id: COL_TRABALHO, fornecedor_codigo: null, ocorrido_em: H(11) },
      { tipo: 'inicio', motivo_codigo: '7', coluna_id: COL_TRABALHO, fornecedor_codigo: 'FORN_A', ocorrido_em: H(10) },
    ]);
    const total = await n();
    await projetar();
    await versao(id, 13, { title: 'coleta repetida, mesmo estado' }); await projetar();
    expect(await n()).toBe(total);
    expect(await n(`motivo_codigo IS NOT NULL AND motivo_codigo !~ '^[0-9]+$'`)).toBe(0);
  });

  it('CA-075-7 e SEG-A1: card arquivado (data depois da coleta), excluído e entregue fecham o bloqueio e os eventos ficam depois de nova projeção', async () => {
    const [a, x, e, ds] = [novoId(), novoId(), novoId(), novoId()];
    const bloq = { is_blocked: true, block_reason: { reason_id: 3 } };
    await versao(a, 10, bloq); await versao(a, 12, { ...bloq, archived_at: '2099-01-01T00:00:00Z' });
    await versao(x, 10, bloq); await versao(x, 12, { ...bloq, excluido: true });
    await versao(e, 10, bloq); await versao(e, 12, { ...bloq, column_id: Number(COL_ENTREGA) });
    await versao(ds, 10, bloq); await versao(ds, 12, { ...bloq, column_id: Number(COL_DESCARTE) });
    await projetar();
    for (const id of [a, x, e, ds]) expect((await dono.query(`SELECT tipo, ocorrido_em FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 ORDER BY tipo DESC`, [id])).rows).toEqual([{ tipo: 'inicio', ocorrido_em: H(10) }, { tipo: 'fim', ocorrido_em: H(12) }]);
    const total = await n();
    await projetar();
    expect(await n()).toBe(total);
  });

  it('CA-075-8: UPDATE e DELETE em evt_bloqueio negados pelo gatilho append-only', async () => {
    await expect(dono.query(`UPDATE ${E.bm}.evt_bloqueio SET motivo_codigo = '1'`)).rejects.toThrow(/append-only/);
    await expect(dono.query(`DELETE FROM ${E.bm}.evt_bloqueio`)).rejects.toThrow(/append-only/);
  });

  it('CA-075-10: motivo com marcador vira nulo e nota por código; o marcador não vai a evt_bloqueio, contagem nem falha', async () => {
    const id = novoId();
    await versao(id, 10, { is_blocked: true, block_reason: { reason_id: MARCADOR } });
    const r = await projetar();
    expect((await dono.query(`SELECT motivo_codigo FROM ${E.bm}.evt_bloqueio WHERE card_id = $1`, [id])).rows).toEqual([{ motivo_codigo: null }]);
    const nota = await dono.query(`SELECT lidos FROM ${E.bm}.ctl_coleta_contagem WHERE coleta_id = $1 AND entidade = 'nota_bloqueio_motivo_codigo_invalido'`, [r.coletaId]);
    expect(nota.rows.length).toBe(1);
    for (const t of ['evt_bloqueio', 'ctl_coleta_contagem', 'ctl_coleta_falha']) expect(Number((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.${t} x WHERE x::text LIKE '%${MARCADOR}%'`)).rows[0].n)).toBe(0);
  });

  it('lote 4b: mapa vazio dá "não classificado"; mapa e calendário novos reclassificam o passado com evt_bloqueio idêntico; aberto sem fim; fim = início com duração 0', async () => {
    const [a, b, z] = [novoId(), novoId(), novoId()];
    const bloq = { is_blocked: true, block_reason: { reason_id: 7 } };
    await versao(a, 60, bloq); await versao(a, 62); await versao(b, 60, bloq); await versao(z, 60, bloq); await versao(z, 62, { ...bloq, archived_at: '2020-01-01T00:00:00Z' });
    const fatos = async () => (await dono.query(`SELECT motivo, fim, duracao_horas_uteis::float AS h FROM ${E.bm}.fato_bloqueio WHERE card_id = ANY($1) ORDER BY card_id`, [[a, b, z]])).rows.map((r) => [r.motivo, r.fim, r.h]);
    const eventos = async () => (await dono.query(`SELECT * FROM ${E.bm}.evt_bloqueio ORDER BY evt_sk`)).rows;
    await projetar();
    const antes = await eventos();
    expect(await fatos()).toEqual([['não classificado', H(62), 2], ['não classificado', null, null], ['não classificado', H(60), 0]]);
    await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('motivo_bloqueio', '7', '2020-01-01', 'Aguardando publicação GMUD', 0)`);
    await dono.query(`INSERT INTO ${E.core}.ref_calendario (nome, offset_minutos) VALUES ('4b', 0)`);
    await dono.query(`INSERT INTO ${E.core}.ref_calendario_aplicacao (dominio, classe, vigente_de, calendario_id) SELECT 'businessmap', 'fluxo', '2020-01-01', calendario_id FROM ${E.core}.ref_calendario WHERE nome = '4b'`);
    await projetar();
    expect(await eventos()).toEqual(antes);
    expect(await fatos()).toEqual([['Aguardando publicação GMUD', H(62), 1], ['Aguardando publicação GMUD', null, null], ['Aguardando publicação GMUD', H(60), 0]]);
    expect((await projetar()).fatosBloqueio.inseridos).toBe(0);
    expect(Number((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.fato_bloqueio WHERE motivo <> ALL($1)`, [[...MOTIVOS_BLOQUEIO_PUBLICADOS]])).rows[0].n)).toBe(0);
  });

  it('E7.210: o id 14 do mapa projeta Aguardando fornecedor no fato_bloqueio', async () => {
    const a = novoId();
    await versao(a, 60, { is_blocked: true, block_reason: { reason_id: 14 } }); await versao(a, 62);
    await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('motivo_bloqueio', '14', '2020-01-01', 'Aguardando fornecedor', 0)`);
    await projetar();
    expect((await dono.query(`SELECT motivo FROM ${E.bm}.fato_bloqueio WHERE card_id = $1`, [a])).rows.map((r) => r.motivo)).toEqual(['Aguardando fornecedor']);
  });

  it('CA-075-1 ponta a ponta (SEG-A3): label, comment e user_id do block_reason não chegam a nenhuma tabela, ao log nem à falha', async () => {
    const id = novoId(); const saida: string[] = [];
    const espia = [process.stdout, process.stderr].map((s) => vi.spyOn(s, 'write').mockImplementation((c: unknown) => { saida.push(String(c)); return true; }));
    try {
      await versao(id, 10, { is_blocked: true, block_reason: { reason_id: 7, label: MARCADOR, comment: MARCADOR, user_id: 888 } });
      await projetar();
    } finally { espia.forEach((e) => e.mockRestore()); }
    const tabelas = (await dono.query<{ t: string }>(`SELECT tablename AS t FROM pg_tables WHERE schemaname = $1 AND (tablename LIKE 'stg\\_%' OR tablename IN ('evt_bloqueio', 'fato_bloqueio', 'ctl_coleta_falha', 'ctl_coleta_contagem'))`, [E.bm])).rows;
    expect(tabelas.length).toBeGreaterThan(8);
    for (const { t } of tabelas) expect(Number((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.${t} x WHERE x::text LIKE '%${MARCADOR}%' AND ($1::text IS NULL OR x::text LIKE '%${id}%')`, [t === 'stg_card' ? id : null])).rows[0].n), t).toBe(0);
    expect((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.stg_card WHERE id_origem = $1 AND payload::text LIKE '%user_id%'`, [id])).rows[0].n).toBe('0');
    expect(saida.join('')).not.toContain(MARCADOR);
    expect((await dono.query(`SELECT motivo_codigo FROM ${E.bm}.evt_bloqueio WHERE card_id = $1`, [id])).rows).toEqual([{ motivo_codigo: '7' }]);
  });

  it('A2 do review do 4b: bloqueio aberto fecha numa projeção seguinte; atualizado_por_coleta_id muda só na linha mudada', async () => {
    const [a, b] = [novoId(), novoId()];
    const bloq = { is_blocked: true, block_reason: { reason_id: 7 } };
    await versao(a, 70, bloq); await versao(b, 70, bloq);
    const r1 = await projetar();
    const fato = async (id: string) => (await dono.query(`SELECT fim, duracao_horas_uteis, atualizado_por_coleta_id::int AS c FROM ${E.bm}.fato_bloqueio WHERE card_id = $1`, [id])).rows[0];
    expect(await fato(a)).toEqual({ fim: null, duracao_horas_uteis: null, c: r1.coletaId });
    await versao(a, 72); const r2 = await projetar();
    expect(await fato(a)).toMatchObject({ fim: H(72), c: r2.coletaId });
    expect((await fato(a)).duracao_horas_uteis).not.toBeNull();
    expect(await fato(b)).toEqual({ fim: null, duracao_horas_uteis: null, c: r1.coletaId });
  });

  describe('K-757 L3 (ADR 0041): via B pela lista block_times, fonte tempos', () => {
    const bt = (start: string, end: string | null, extra: object = {}) => ({ reason_id: 7, start, end, column_id: Number(COL_TRABALHO), lane_id: 1, ...extra });
    const evts = async (id: string) => (await dono.query(`SELECT tipo, fonte, motivo_codigo, ocorrido_em FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 ORDER BY fonte, ocorrido_em, tipo DESC`, [id])).rows;

    it('grava início e fim reais com fonte tempos ao lado da via A (comparacao); fato leva a fonte; reprojeção não cria linha', async () => {
      const id = novoId();
      await versao(id, 9); await versao(id, 10, { is_blocked: true, block_reason: { reason_id: 7 }, block_times: [bt('2026-11-01T09:30:00Z', null)] });
      await versao(id, 12, { is_blocked: false, block_times: [bt('2026-11-01T09:30:00Z', '2026-11-01T10:15:00Z')] });
      await projetar();
      expect(await evts(id)).toEqual([
        { tipo: 'inicio', fonte: 'comparacao', motivo_codigo: '7', ocorrido_em: H(10) }, { tipo: 'fim', fonte: 'comparacao', motivo_codigo: null, ocorrido_em: H(12) },
        { tipo: 'inicio', fonte: 'tempos', motivo_codigo: '7', ocorrido_em: new Date('2026-11-01T09:30:00Z') }, { tipo: 'fim', fonte: 'tempos', motivo_codigo: null, ocorrido_em: new Date('2026-11-01T10:15:00Z') },
      ]);
      const fatos = (await dono.query(`SELECT fonte, inicio, fim FROM ${E.bm}.fato_bloqueio WHERE card_id = $1 ORDER BY fonte`, [id])).rows;
      expect(fatos).toEqual([{ fonte: 'comparacao', inicio: H(10), fim: H(12) }, { fonte: 'tempos', inicio: new Date('2026-11-01T09:30:00Z'), fim: new Date('2026-11-01T10:15:00Z') }]);
      const total = await n();
      expect((await projetar()).fatosBloqueio.inseridos).toBe(0);
      expect(await n()).toBe(total);
    });

    it('bloqueio curto entre duas coletas só existe na via B; item em aberto fecha numa projeção seguinte sem sobrescrever o evento de início', async () => {
      const [curto, aberto] = [novoId(), novoId()];
      await versao(curto, 9, { block_times: [bt('2026-11-01T09:10:00Z', '2026-11-01T09:20:00Z')] });
      await versao(aberto, 9, { is_blocked: true, block_times: [bt('2026-11-01T08:00:00Z', null)] });
      await projetar();
      expect((await dono.query(`SELECT fonte FROM ${E.bm}.evt_bloqueio WHERE card_id = $1`, [curto])).rows.map((r) => r.fonte)).toEqual(['tempos', 'tempos']);
      expect((await dono.query(`SELECT fim FROM ${E.bm}.fato_bloqueio WHERE card_id = $1 AND fonte = 'tempos'`, [aberto])).rows).toEqual([{ fim: null }]);
      await versao(aberto, 11, { is_blocked: false, block_times: [bt('2026-11-01T08:00:00Z', '2026-11-01T10:30:00Z')] });
      await projetar();
      expect((await dono.query(`SELECT fim, duracao_horas_uteis FROM ${E.bm}.fato_bloqueio WHERE card_id = $1 AND fonte = 'tempos'`, [aberto])).rows[0]).toMatchObject({ fim: new Date('2026-11-01T10:30:00Z') });
      expect((await dono.query(`SELECT tipo FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 AND fonte = 'tempos' ORDER BY tipo DESC`, [aberto])).rows.map((r) => r.tipo)).toEqual(['inicio', 'fim']);
    });

    it('card arquivado com item em aberto fecha no marco; item que some da lista não fecha e conta bloqueio_sumiu_da_lista', async () => {
      const [arq, sumiu] = [novoId(), novoId()];
      await versao(arq, 10, { is_blocked: true, block_times: [bt('2026-11-01T08:00:00Z', null)] });
      await versao(arq, 12, { is_blocked: true, archived_at: '2099-01-01T00:00:00Z', block_times: [bt('2026-11-01T08:00:00Z', null)] });
      await versao(sumiu, 10, { is_blocked: true, block_times: [bt('2026-11-01T08:00:00Z', null)] });
      await versao(sumiu, 12, { is_blocked: false, block_times: [] });
      const r = await projetar();
      expect((await dono.query(`SELECT ocorrido_em FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 AND fonte = 'tempos' AND tipo = 'fim'`, [arq])).rows).toEqual([{ ocorrido_em: H(12) }]);
      expect((await dono.query(`SELECT tipo FROM ${E.bm}.evt_bloqueio WHERE card_id = $1 AND fonte = 'tempos'`, [sumiu])).rows).toEqual([{ tipo: 'inicio' }]);
      expect(r.notas.bloqueio_sumiu_da_lista).toBeGreaterThanOrEqual(1);
    });

    it('o marcador do comment não chega a evt_bloqueio, fato, contagem nem falha; notas saem em contadores bloqueio_<nota>', async () => {
      const id = novoId();
      await versao(id, 10, { is_blocked: true, block_times: [bt('2026-11-01T08:00:00Z', null, { comment: MARCADOR, user_id: 888 }), bt('2026-11-01T08:00:00Z', null, { column_id: 1 })] });
      const r = await projetar();
      expect(r.notas.bloqueio_inicio_repetido).toBeGreaterThanOrEqual(1);
      for (const t of ['evt_bloqueio', 'fato_bloqueio', 'ctl_coleta_contagem', 'ctl_coleta_falha']) expect(Number((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.${t} x WHERE x::text LIKE '%${MARCADOR}%'`)).rows[0].n)).toBe(0);
    });
  });

  it('CA-075-9: com coleta seed-mock no esquema a projeção recusa antes de escrever evento de bloqueio', async () => {
    await dono.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('coleta_incremental', now(), 'sucesso', 'seed-mock')`);
    const antes = await n();
    await versao(novoId(), 10, { is_blocked: true });
    await expect(projetar()).rejects.toMatchObject({ codigo: 'esquema-com-seed' });
    expect(await n()).toBe(antes);
  });
});
