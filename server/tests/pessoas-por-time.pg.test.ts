import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerPessoasPorTime } from '../src/modulos/metricas/repositorio.js';
import { novaColeta, poolDe, S, unico, url } from './pg/ctx.js';

// Pedido 118 (K-621 e K-670, A2 do QA): `vw_pessoas_por_time` com dado real no PostgreSQL. Cards, apontamentos e pessoas em faixa própria de ids (9_73x); os times levam
// um sufixo único por execução, então a view (global) não confunde este teste com os outros. A leitura vai pelo `dspd_api`, o papel que a rota usa.
const d = describe.skipIf(!url);
const FAIXA = 9_730_000_000;
const id = (n: number): string => String(FAIXA + n);
const HOJE_BRASILIA = `(now() AT TIME ZONE 'America/Sao_Paulo')::date`;

d('118: pessoas por time (vw_pessoas_por_time) com dado real', () => {
  let dono: pg.Pool, api: pg.Pool;
  const sufixo = unico('');
  const A = `Time A 118 ${sufixo}`;
  const B = `Time B 118 ${sufixo}`;
  const C = `Time C 118 ${sufixo}`; // time sem apontamento
  const D = `Time D 118 ${sufixo}`; // um lançamento no 28º dia (limite da janela, conta)
  const E = `Time E 118 ${sufixo}`; // um lançamento no 29º dia (fora da janela)
  const F = `Time F 118 ${sufixo}`; // o card do filho tem equipe própria; a do pai (A) não vale
  let seq = 0;

  const card = (c: string, pai: string | null, equipe: string | null, coleta: number) =>
    dono.query(`INSERT INTO ${S.bm}.dim_card (card_id, card_pai, titulo, equipe, coletado_em, atualizado_por_coleta_id) VALUES ($1, $2, 'card 118', $3, now(), $4)`, [c, pai, equipe, coleta]);
  const pessoa = async (n: number): Promise<string> =>
    (await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, $2, now()) RETURNING pessoa_ref`, [id(n), `Pessoa Ficticia 118-${n}`])).rows[0]!.pessoa_ref;
  const lanc = (cardId: string, pai: string | null, pessoaRef: string | null, diasAtras: number, excluido: boolean, coleta: number) => {
    seq += 1;
    return dono.query(
      `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario,
         registro_sha256, pessoa_ref, versoes, excluido_em, atualizado_em, atualizado_por_coleta_id)
       VALUES ($1, $2, $3, ${HOJE_BRASILIA} - $4::int, 3600, 'x', 0, 0, 'v118', decode(repeat('ab', 32), 'hex'), $5, 1, ${excluido ? 'now()' : 'NULL'}, now(), $6)`,
      [id(500 + seq), cardId, pai, diasAtras, pessoaRef, coleta]);
  };

  beforeAll(async () => {
    dono = poolDe();
    api = poolDe('dspd_api');
    const coleta = await novaColeta(dono, S.bm);
    const [p1, p2, p3, p4, p5, p6, p7] = [await pessoa(1), await pessoa(2), await pessoa(3), await pessoa(4), await pessoa(5), await pessoa(6), await pessoa(7)];
    // cards: a1 (time A), f1 sem equipe com pai a1 (herda A), g1 com equipe F e pai a1 (a própria prevalece), b1 (time B), d1 (D), e1 (E)
    await card(id(1), null, A, coleta);
    await card(id(2), id(1), null, coleta);
    await card(id(3), id(1), F, coleta);
    await card(id(4), null, B, coleta);
    await card(id(5), null, D, coleta);
    await card(id(6), null, E, coleta);
    await lanc(id(1), null, p1, 0, false, coleta); // A: p1
    await lanc(id(2), id(1), p2, 0, false, coleta); // A: p2, pela herança do pai
    await lanc(id(4), null, p1, 0, false, coleta); // B: p1 (a mesma pessoa em dois times conta em cada um)
    await lanc(id(1), null, p3, 0, true, coleta); // excluído: fora
    await lanc(id(1), null, p4, 29, false, coleta); // 29 dias atrás: fora da janela
    await lanc(id(1), null, null, 0, false, coleta); // sem pessoa: fora
    await lanc(id(3), id(1), p5, 1, false, coleta); // F, não A: a equipe do próprio card prevalece
    await lanc(id(1), null, p1, 3, false, coleta); // A de novo com p1: contagem distinta, não de lançamentos
    await lanc(id(5), null, p6, 28, false, coleta); // D: no limite da janela, conta
    await lanc(id(6), null, p7, 29, false, coleta); // E: um dia fora, não conta
  });
  afterAll(async () => { await dono.end(); await api.end(); });

  it('conta pessoas distintas por time: herança do pai, pessoa em dois times, excluído, sem pessoa e 29 dias fora; time sem apontamento não aparece', async () => {
    const m = await lerPessoasPorTime(api, S);
    expect(m[A]).toBe(2);
    expect(m[B]).toBe(1);
    expect(m[F]).toBe(1);
    expect(m[D]).toBe(1);
    expect(Object.keys(m)).not.toContain(C);
    expect(Object.keys(m)).not.toContain(E);
  });

  it('a chave é o nome da equipe do card, sem normalizar (é o que casa com ref_time.nome no limite do O1)', async () => {
    const m = await lerPessoasPorTime(api, S);
    expect(Object.keys(m).filter((k) => k.endsWith(sufixo)).sort()).toEqual([A, B, D, F].sort());
    expect(m[A.toLowerCase()]).toBeUndefined();
  });

  it('a janela de 28 dias é do dia civil de Brasília, igual com a sessão em outro fuso', async () => {
    const c = await dono.connect();
    try {
      await c.query('BEGIN');
      await c.query(`SET LOCAL TIME ZONE 'Pacific/Kiritimati'`);
      const r = await c.query<{ equipe: string; pessoas: number }>(`SELECT equipe, pessoas FROM ${S.bm}.vw_pessoas_por_time WHERE equipe = ANY($1) ORDER BY equipe`, [[A, D, E]]);
      await c.query('ROLLBACK');
      expect(r.rows.map((x) => [x.equipe, x.pessoas])).toEqual([[A, 2], [D, 1]]);
    } finally {
      c.release();
    }
  });

  it('o dspd_api lê a view e não lê fato_apontamento nem a coluna de pessoa', async () => {
    const r = await api.query<{ v: boolean; t: boolean; col: boolean }>(
      `SELECT has_table_privilege('dspd_api', $1, 'SELECT') AS v, has_table_privilege('dspd_api', $2, 'SELECT') AS t, has_column_privilege('dspd_api', $2, 'pessoa_ref', 'SELECT') AS col`,
      [`${S.bm}.vw_pessoas_por_time`, `${S.bm}.fato_apontamento`]);
    expect(r.rows[0]).toEqual({ v: true, t: false, col: false });
    await expect(api.query(`SELECT pessoa_ref FROM ${S.bm}.fato_apontamento LIMIT 1`)).rejects.toMatchObject({ code: '42501' });
    const cols = await api.query(`SELECT * FROM ${S.bm}.vw_pessoas_por_time LIMIT 1`);
    expect(cols.fields.map((f) => f.name)).toEqual(['equipe', 'pessoas']);
  });
});
