import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerUltimasColetas } from '../src/modulos/apontamento/repositorio.js';
import { preencherTipoPassado, type ResultadoTipoPassado } from '../src/modulos/businessmap/apontamento/tipo-passado.js';
import type { Consultavel, PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, S, url } from './pg/ctx.js';

// K-599 L3 (pedido 113), T-A1 a T-A7 contra o PostgreSQL local. Tudo roda numa transação do dono que termina em ROLLBACK (o comando vale para o
// schema inteiro: nada do que ele grava pode sobrar para os outros arquivos de teste). O BEGIN e o COMMIT do comando viram SAVEPOINT.
const d = describe.skipIf(!url);
const B = 9_810_000_000; // faixa própria de ids
const SHA = (c: string): string => c.repeat(64).slice(0, 64);
const AGORA = new Date('2031-06-01T12:00:00Z');

d('113 K-599 L3: bm:apontamento-tipo-passado no PostgreSQL', () => {
  let dono: pg.Pool;
  let c: pg.PoolClient;
  let coleta = 0;
  let pessoa = '';
  const ids: Record<string, string> = {};
  const executar = (apl: boolean): Promise<ResultadoTipoPassado> => {
    const traduz = (sql: string): string => (sql === 'BEGIN' ? 'SAVEPOINT tp' : sql === 'COMMIT' ? 'RELEASE SAVEPOINT tp' : sql === 'ROLLBACK' ? 'ROLLBACK TO SAVEPOINT tp' : sql);
    const query = ((sql: string, v?: unknown[]) => c.query(traduz(sql), v)) as Consultavel['query'];
    const cliente = { query, release: () => undefined };
    const pool = { query, connect: () => Promise.resolve(cliente), end: () => Promise.resolve() } as unknown as PoolLike;
    return preencherTipoPassado({ pool, S, agora: () => AGORA, aplicar: apl });
  };
  const aplicar = (): Promise<ResultadoTipoPassado> => executar(true);
  const tipo = async (k: string): Promise<string | null> => (await c.query<{ type_id: string | null }>(`SELECT type_id FROM ${S.bm}.fato_apontamento WHERE logged_time_id = $1`, [ids[k]])).rows[0]!.type_id;
  const instantaneo = async (): Promise<unknown> => (await c.query(
    `SELECT f.logged_time_id, f.card_id, f.parent_card_id, f.subgrupo_codigo, f.segundos, f.pessoa_ref, f.excluido_em, f.versoes, f.data_apontamento, encode(f.registro_sha256, 'hex') AS h
       FROM ${S.bm}.fato_apontamento f WHERE f.logged_time_id = ANY($1::text[]) ORDER BY 1`, [Object.values(ids)])).rows;
  const staging = async (): Promise<unknown> => (await c.query(
    `SELECT count(*)::int AS n, md5(string_agg(logged_time_id || ':' || versao || ':' || encode(registro_sha256, 'hex'), ',' ORDER BY logged_time_id, versao)) AS h
       FROM ${S.bm}.stg_apontamento WHERE logged_time_id = ANY($1::text[])`, [Object.values(ids)])).rows[0];
  const controles = async (): Promise<number> =>
    Number((await c.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.bm}.ctl_coleta WHERE parametros ->> 'tipo' = 'tipo_passado'`)).rows[0]!.n);

  beforeAll(async () => {
    dono = poolDe();
    c = await dono.connect();
    await c.query('BEGIN');
    coleta = Number((await c.query<{ coleta_id: string }>(
      `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste-113') RETURNING coleta_id`)).rows[0]!.coleta_id);
    pessoa = (await c.query<{ pessoa_ref: string }>(
      `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'Pessoa Ficticia 113', now()) RETURNING pessoa_ref`, [String(B + 900)])).rows[0]!.pessoa_ref;
    const card = async (id: string, payload: Record<string, unknown>): Promise<void> => {
      await c.query(`INSERT INTO ${S.bm}.dim_card (card_id, coletado_em, atualizado_por_coleta_id) VALUES ($1, now(), $2)`, [id, coleta]);
      const a = (await c.query<{ stg_sk: string }>(
        `INSERT INTO ${S.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, coletado_em, coleta_id)
         VALUES ($1, NULL, decode($2, 'hex'), $3::jsonb, '1', false, false, now(), $4) RETURNING stg_sk`, [id, SHA('a'), JSON.stringify({ type_id: 1, workflow_id: '1' }), coleta])).rows[0]!.stg_sk;
      // a última versão é a que vale (a anterior traz outro tipo)
      await c.query(
        `INSERT INTO ${S.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, coletado_em, coleta_id)
         VALUES ($1, $2, decode($3, 'hex'), $4::jsonb, '1', false, false, now(), $5)`, [id, a, SHA('b'), JSON.stringify(payload), coleta]);
    };
    const wf = `9${B}`;
    const versao = (await c.query<{ versao_id: string }>(
      `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em) VALUES ('2031-01-01', 'businessmap', 'teste 113', 'teste', $1, now()) RETURNING versao_id`, [`teste-113-${B}`])).rows[0]!.versao_id;
    await c.query(
      `INSERT INTO ${S.bm}.ref_time_workflow (workflow_id, vigente_de, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por) VALUES ($1, '2026-01-01', '1', NULL, 'fora', 'fora_de_todo_calculo', 'carga_inicial', $2, 'teste-113')`, [wf, versao]);
    const cartoes: Record<string, [string, Record<string, unknown>]> = {
      c1: [String(B + 1), { type_id: 7, workflow_id: '1' }], // tem tipo
      c2: [String(B + 2), { workflow_id: '1' }], // sem tipo na staging: vale o do pai
      p2: [String(B + 3), { type_id: 8, workflow_id: '1' }],
      c5: [String(B + 5), { type_id: 9, workflow_id: wf }], // workflow fora de todo cálculo
      c6: [String(B + 6), { type_id: 'abc', workflow_id: '1' }], // não é só dígitos
      c7: [String(B + 7), { type_id: '012', workflow_id: '1' }], // zero à esquerda (id do BusinessMap nunca começa em 0)
      c8: [String(B + 8), { type_id: '5; DROP TABLE x', workflow_id: '1' }],
    };
    for (const [id, payload] of Object.values(cartoes)) await card(id, payload);
    let n = 0;
    const fato = async (k: string, cardId: string, pai: string | null, tipoAtual: string | null, extra: { excluido?: boolean } = {}): Promise<void> => {
      ids[k] = String(B + 1000 + ++n);
      await c.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario,
           registro_sha256, pessoa_ref, type_id, versoes, excluido_em, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, $3, '2024-03-04', 3600, 'desenvolvimento', 0, 5, 'dic-teste', decode($4, 'hex'), $5, $6, 1, $7, now(), $8)`,
        [ids[k], cardId, pai, SHA('d'), pessoa, tipoAtual, extra.excluido === true ? new Date() : null, coleta]);
      await c.query(
        `INSERT INTO ${S.bm}.stg_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario, registro_sha256, coletado_em, coleta_id, versao)
         VALUES ($1, $2, '2024-03-04', 3600, 'desenvolvimento', 0, 5, 'dic-teste', decode($3, 'hex'), now(), $4, 1)`, [ids[k], cardId, SHA('d'), coleta]);
    };
    await fato('pelo_card', cartoes.c1![0], null, null);
    await fato('pelo_pai', cartoes.c2![0], cartoes.p2![0], null); // T-A1: sem tipo no card, vale o do pai
    await fato('subtarefa', String(B + 4), cartoes.c1![0], null); // card fora de dim_card, pai com tipo: vale o do pai
    await fato('ja_tem', cartoes.c1![0], null, '5'); // T-A2: a staging diz 7, o valor existente fica
    await fato('fora_de_calculo', cartoes.c5![0], null, null); // T-A5
    await fato('nao_digito', cartoes.c6![0], null, null); // T-A6
    await fato('zero_esquerda', cartoes.c7![0], null, null);
    await fato('injecao', cartoes.c8![0], null, null);
    await fato('sem_card', String(B + 99), null, null); // fora de dim_card
    await fato('excluida', cartoes.c1![0], null, null, { excluido: true });
    await fato('card_vence_pai', cartoes.c1![0], cartoes.p2![0], null); // o card tem tipo: o dele vence o do pai
  });
  afterAll(async () => {
    await c.query('ROLLBACK');
    c.release();
    await dono.end();
  });

  it('T-A4: sem --aplicar só conta e não grava nada (nem controle nem fato)', async () => {
    const f = await instantaneo();
    const s = await staging();
    const t = await Promise.all(Object.keys(ids).map(tipo));
    const antes = await controles();
    const r = await executar(false);
    expect(r.modo).toBe('contagem');
    expect(r.preenchidas).toBe(0);
    expect(r.coletaId).toBeNull();
    expect(r.preenchiveis).toBeGreaterThanOrEqual(5); // pelo_card, pelo_pai, subtarefa, excluida, card_vence_pai
    expect(await controles()).toBe(antes);
    expect(await instantaneo()).toEqual(f);
    expect(await staging()).toEqual(s);
    expect(await Promise.all(Object.keys(ids).map(tipo))).toEqual(t);
  });

  it('T-A1, T-A2, T-A3, T-A5 e T-A6: preenche pelo card e, sem ele, pelo pai; nunca troca valor existente; staging e demais colunas intactas; fora de escopo e id inválido ficam nulos', async () => {
    const fatoAntes = await instantaneo();
    const stgAntes = await staging();
    const r = await aplicar();
    expect(r.modo).toBe('aplicado');
    expect(r.preenchidas).toBe(r.preenchiveis);
    expect(await tipo('pelo_card')).toBe('7'); // T-A1 (a última versão da staging vale: a anterior trazia 1)
    expect(await tipo('pelo_pai')).toBe('8'); // T-A1
    expect(await tipo('subtarefa')).toBe('7'); // card fora de dim_card: pai
    expect(await tipo('card_vence_pai')).toBe('7');
    expect(await tipo('excluida')).toBe('7');
    expect(await tipo('ja_tem')).toBe('5'); // T-A2
    expect(await tipo('fora_de_calculo')).toBeNull(); // T-A5
    expect(await tipo('nao_digito')).toBeNull(); // T-A6
    expect(await tipo('zero_esquerda')).toBeNull();
    expect(await tipo('injecao')).toBeNull();
    expect(await tipo('sem_card')).toBeNull();
    expect(await instantaneo()).toEqual(fatoAntes); // T-A3: só type_id mudou (o instantâneo não o inclui)
    expect(await staging()).toEqual(stgAntes); // T-A3
    // o carimbo aponta a coleta do comando (revisão pelo critério de reversão); a linha que já tinha tipo não é carimbada
    const carimbo = async (k: string): Promise<number> =>
      Number((await c.query<{ atualizado_por_coleta_id: string }>(`SELECT atualizado_por_coleta_id FROM ${S.bm}.fato_apontamento WHERE logged_time_id = $1`, [ids[k]])).rows[0]!.atualizado_por_coleta_id);
    expect(await carimbo('pelo_card')).toBe(r.coletaId);
    expect(await carimbo('ja_tem')).toBe(coleta);
  });

  it('T-A4: a segunda execução grava 0', async () => {
    const r = await aplicar();
    expect(r.preenchiveis).toBe(0);
    expect(r.preenchidas).toBe(0);
    expect(r.semTipoNaStaging).toBeGreaterThanOrEqual(5);
  });

  it('T-A7: a saída e a linha de controle têm só números e a marca do tipo: nenhum id de card, de apontamento nem pessoa_ref', async () => {
    const r = await aplicar();
    expect(Object.keys(r).sort()).toEqual(['coletaId', 'modo', 'preenchidas', 'preenchiveis', 'semTipoNaStaging']);
    const saida = JSON.stringify(r);
    for (const id of Object.values(ids)) expect(saida).not.toContain(id);
    expect(saida).not.toMatch(/pessoa|card_id|logged/);
    const ctl = (await c.query<{ tarefa: string; status: string; marca_dagua_ate: Date | null; marca_dagua_de: Date | null; parametros: unknown }>(
      `SELECT tarefa, status, marca_dagua_ate, marca_dagua_de, parametros FROM ${S.bm}.ctl_coleta WHERE coleta_id = $1`, [r.coletaId])).rows[0]!;
    expect(ctl).toEqual({ tarefa: 'apontamento', status: 'sucesso', marca_dagua_ate: null, marca_dagua_de: null, parametros: { tipo: 'tipo_passado' } });
    const cont = (await c.query<{ entidade: string; lidos: number; inseridos: number }>(`SELECT entidade, lidos, inseridos FROM ${S.bm}.ctl_coleta_contagem WHERE coleta_id = $1`, [r.coletaId])).rows;
    expect(cont).toEqual([{ entidade: 'apontamento_tipo_preenchido', lidos: r.preenchiveis, inseridos: r.preenchidas }]);
    expect(pessoa).not.toBe('');
    // a linha tipo_passado não é "última coleta" da aba (R4): lerUltimasColetas a ignora
    const ult = await lerUltimasColetas(c as unknown as Consultavel, S);
    expect(ult.ultima?.id).not.toBe(String(r.coletaId));
    expect(ult.ultimaOk?.id).not.toBe(String(r.coletaId));
  });
});
