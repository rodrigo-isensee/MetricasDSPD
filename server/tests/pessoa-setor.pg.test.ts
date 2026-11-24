import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eliminarPessoa, type DepsEliminacao } from '../src/modulos/businessmap/apontamento/eliminacao.js';
import { hmacUsuario } from '../src/modulos/businessmap/apontamento/supressao.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, S, url } from './pg/ctx.js';

// Pedido 113 (K-600 L2) contra o PostgreSQL local: `ref_pessoa_setor` (0048). Casos AB9 a AB11 do modelo de ameaças (`docs/security/113-setor-da-pessoa-ameacas.md`)
// e M2.1 a M2.4: o gatilho de vigência próprio, a FK RESTRICT, o privilégio por coluna de cada papel e a eliminação a pedido na ordem certa. SÓ dados sintéticos
// (ids de faixa própria, nomes fictícios, centros de custo inventados): nenhuma lista do RH.
const d = describe.skipIf(!url);
const SAL = 'sal-de-teste-com-pelo-menos-32-bytes!!';
const COLUNAS = ['pessoa_ref', 'centro_custo', 'vigente_de', 'vigente_ate', 'incluido_por_versao_id'];

d('113: ref_pessoa_setor no PostgreSQL (K-600 L2)', () => {
  let dono: pg.Pool, ref: pg.Pool, api: pg.Pool, coletor: pg.Pool;
  const usuarios: string[] = [];
  const hashes: string[] = [];
  let faixa = 0;
  const base = (): number => 9_770_000_000 + ++faixa * 100;
  beforeAll(() => { dono = poolDe(); ref = poolDe('dspd_ref'); api = poolDe('dspd_api'); coletor = poolDe('dspd_coletor'); });
  afterAll(async () => {
    // limpeza como dono (o único que apaga): setor primeiro, depois a pessoa (FK RESTRICT)
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref IN (SELECT pessoa_ref FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[]))`, [usuarios]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [usuarios]);
    await dono.query(`DELETE FROM ${S.bm}.cfg_pessoa_eliminada WHERE hash_usuario = ANY(SELECT decode(h, 'hex') FROM unnest($1::text[]) AS h)`, [hashes]);
    await Promise.all([dono, ref, api, coletor].map((p) => p.end()));
  });

  const pessoa = async (id: number): Promise<string> => {
    usuarios.push(String(id));
    return (await dono.query<{ pessoa_ref: string }>(
      `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'PESSOA-FICTICIA-SETOR', now()) RETURNING pessoa_ref`, [String(id)])).rows[0]!.pessoa_ref;
  };
  const abrir = (papel: pg.Pool, pessoaRef: string, centro: string, de: string): Promise<pg.QueryResult> =>
    papel.query(`INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) VALUES ($1, $2, $3, 1)`, [pessoaRef, centro, de]);
  const codigo = async (p: Promise<unknown>): Promise<string | undefined> => p.then(() => undefined, (e: { code?: string }) => e.code);
  const n = async (sql: string, params: unknown[] = []): Promise<number> => Number((await dono.query<{ n: string }>(sql, params)).rows[0]!.n);

  it('o dspd_ref abre a vigência e fecha com data válida (o único UPDATE aceito); duas vigentes da mesma pessoa são recusadas', async () => {
    const r = await pessoa(base());
    await abrir(ref, r, '65302', '2026-11-01');
    expect(await codigo(abrir(ref, r, '65304', '2026-11-10'))).toBe('23505'); // índice único parcial: uma vigente por pessoa
    await ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-11-09' WHERE pessoa_ref = $1 AND vigente_ate IS NULL`, [r]);
    await abrir(ref, r, '65304', '2026-11-10'); // mudou de centro: nova linha, a antiga fica fechada
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [r])).toBe(2);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1 AND vigente_ate IS NULL`, [r])).toBe(1);
  });

  it('AB9: UPDATE de centro_custo e reabrir (vigente_ate = NULL) são recusados, pelo dspd_ref (sem privilégio) e até pelo dono (gatilho 55000)', async () => {
    const r = await pessoa(base());
    await abrir(ref, r, '65302', '2026-11-01');
    await ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-11-05' WHERE pessoa_ref = $1`, [r]);
    expect(await codigo(ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET centro_custo = '65304' WHERE pessoa_ref = $1`, [r]))).toBe('42501');
    // dspd_ref tem UPDATE (vigente_ate): reabrir chega ao gatilho, que recusa
    expect(await codigo(ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = NULL WHERE pessoa_ref = $1`, [r]))).toBe('55000');
    // o dono (que tem todo privilégio) também é barrado pelo gatilho: centro, reabrir, data antes do início, fechar de novo e mexer em outra coluna junto
    expect(await codigo(dono.query(`UPDATE ${S.bm}.ref_pessoa_setor SET centro_custo = '65304' WHERE pessoa_ref = $1`, [r]))).toBe('55000');
    expect(await codigo(dono.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = NULL WHERE pessoa_ref = $1`, [r]))).toBe('55000');
    expect(await codigo(dono.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-12-31' WHERE pessoa_ref = $1`, [r]))).toBe('55000'); // já fechada
    expect(await codigo(dono.query(`UPDATE ${S.bm}.ref_pessoa_setor SET incluido_por_versao_id = 2 WHERE pessoa_ref = $1`, [r]))).toBe('55000');
    const aberta = await pessoa(base());
    await abrir(ref, aberta, '65305', '2026-11-01');
    expect(await codigo(ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-10-31' WHERE pessoa_ref = $1`, [aberta]))).toBe('55000'); // antes de vigente_de
    expect(await codigo(dono.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-11-30', centro_custo = '65308' WHERE pessoa_ref = $1`, [aberta]))).toBe('55000');
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1 AND centro_custo = '65305' AND vigente_ate IS NULL`, [aberta])).toBe(1);
  });

  it('DELETE e TRUNCATE: negados ao dspd_ref e ao coletor (sem privilégio); o dspd_ref não tem DELETE, TRUNCATE nem TRIGGER na tabela', async () => {
    const r = await pessoa(base());
    await abrir(ref, r, '65302', '2026-11-01');
    for (const papel of [ref, coletor]) {
      expect(await codigo(papel.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [r]))).toBe('42501');
      expect(await codigo(papel.query(`TRUNCATE ${S.bm}.ref_pessoa_setor`))).toBe('42501');
    }
    expect(await codigo(coletor.query(`INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) VALUES ($1, '65302', '2026-12-01', 1)`, [r]))).toBe('42501');
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [r])).toBe(1);
  });

  it('A1 do review (M2.3): papel NÃO dono, mesmo COM privilégio de DELETE e TRUNCATE, é barrado pelo gatilho (55000); o dono passa e a linha de outro fica', async () => {
    const r = await pessoa(base());
    await abrir(ref, r, '65302', '2026-11-01');
    const tabela = `${S.bm}.ref_pessoa_setor`;
    // o dono concede o privilégio que hoje ninguém tem e o revoga no fim; sem o ramo `relowner` do gatilho, estes dois comandos passariam
    await dono.query(`GRANT DELETE, TRUNCATE ON ${tabela} TO dspd_ref`);
    try {
      expect((await dono.query<{ ok: boolean }>(`SELECT has_table_privilege('dspd_ref', $1, 'DELETE') AND has_table_privilege('dspd_ref', $1, 'TRUNCATE') AS ok`, [tabela])).rows[0]!.ok).toBe(true);
      expect(await codigo(ref.query(`DELETE FROM ${tabela} WHERE pessoa_ref = $1`, [r]))).toBe('55000');
      expect(await codigo(ref.query(`TRUNCATE ${tabela}`))).toBe('55000');
    } finally {
      await dono.query(`REVOKE DELETE, TRUNCATE ON ${tabela} FROM dspd_ref`);
    }
    expect(await n(`SELECT count(*) AS n FROM ${tabela} WHERE pessoa_ref = $1`, [r])).toBe(1);
    // o dono, sim, passa pelo gatilho nos dois comandos (TRUNCATE dentro de transação desfeita, para não apagar a tabela dos demais casos)
    const c = await dono.connect();
    try {
      await c.query('BEGIN');
      await c.query(`TRUNCATE ${tabela}`);
      expect(Number((await c.query<{ n: string }>(`SELECT count(*) AS n FROM ${tabela}`)).rows[0]!.n)).toBe(0);
      await c.query('ROLLBACK');
    } finally { c.release(); }
    expect(await n(`SELECT count(*) AS n FROM ${tabela} WHERE pessoa_ref = $1`, [r])).toBe(1);
  });

  it('centro_custo só dígitos e vigência coerente (CHECK); pessoa inexistente é recusada pela FK', async () => {
    const r = await pessoa(base());
    expect(await codigo(abrir(ref, r, 'ABC', '2026-11-01'))).toBe('23514');
    expect(await codigo(abrir(ref, r, '', '2026-11-01'))).toBe('23514');
    expect(await codigo(abrir(ref, r, '65302 ', '2026-11-01'))).toBe('23514');
    expect(await codigo(abrir(ref, '987654321987', '65302', '2026-11-01'))).toBe('23503');
  });

  it('M2.4: a FK RESTRICT recusa apagar dim_responsavel com linha de setor, até para o dono; o dono apaga o setor e depois a pessoa', async () => {
    const r = await pessoa(base());
    await abrir(ref, r, '65302', '2026-11-01');
    expect(await codigo(dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = $1`, [r]))).toBe('23503');
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [r]); // o gatilho deixa o dono apagar (eliminação a pedido)
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = $1`, [r]);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = $1`, [r])).toBe(0);
  });

  it('AB11 (M2.1): o dspd_api não tem privilégio de tabela nem de coluna em ref_pessoa_setor, e a leitura real dá 42501', async () => {
    const tabela = `${S.bm}.ref_pessoa_setor`;
    expect((await dono.query<{ ok: boolean }>(`SELECT has_table_privilege('dspd_api', $1, 'SELECT') AS ok`, [tabela])).rows[0]!.ok).toBe(false);
    for (const c of COLUNAS) {
      expect((await dono.query<{ ok: boolean }>(`SELECT has_column_privilege('dspd_api', $1, $2, 'SELECT') AS ok`, [tabela, c])).rows[0]!.ok, c).toBe(false);
      expect(await codigo(api.query(`SELECT ${c} FROM ${tabela} LIMIT 1`)), c).toBe('42501');
    }
    expect(await codigo(api.query(`SELECT count(*) FROM ${tabela}`))).toBe('42501');
    expect((await dono.query(`SELECT 1 FROM information_schema.column_privileges WHERE grantee = 'dspd_api' AND table_schema = $1 AND table_name = 'ref_pessoa_setor'`, [S.bm])).rows).toEqual([]);
  });

  it('M2.2: o papel da aba lê só pessoa_ref, centro_custo, vigente_de e vigente_ate (nunca a versão de critério) e nunca escreve', async () => {
    const tabela = `${S.bm}.ref_pessoa_setor`;
    const ok = async (papel: string, c: string, priv = 'SELECT'): Promise<boolean> =>
      (await dono.query<{ ok: boolean }>(`SELECT has_column_privilege($1, $2, $3, $4) AS ok`, [papel, tabela, c, priv])).rows[0]!.ok;
    for (const c of ['pessoa_ref', 'centro_custo', 'vigente_de', 'vigente_ate']) expect(await ok('dspd_api_apontamento', c), c).toBe(true);
    expect(await ok('dspd_api_apontamento', 'incluido_por_versao_id')).toBe(false);
    for (const c of COLUNAS) for (const priv of ['INSERT', 'UPDATE']) expect(await ok('dspd_api_apontamento', c, priv), `${c} ${priv}`).toBe(false);
    for (const papel of ['dspd_webhook', 'dspd_automacao', 'dspd_pesquisa']) expect(await ok(papel, 'pessoa_ref'), papel).toBe(false);
    // coletor só lê; dspd_ref insere e fecha a vigência (UPDATE só de vigente_ate)
    expect(await ok('dspd_coletor', 'centro_custo')).toBe(true);
    expect(await ok('dspd_coletor', 'centro_custo', 'UPDATE')).toBe(false);
    expect(await ok('dspd_ref', 'vigente_ate', 'UPDATE')).toBe(true);
    for (const c of ['pessoa_ref', 'centro_custo', 'vigente_de', 'incluido_por_versao_id']) expect(await ok('dspd_ref', c, 'UPDATE'), c).toBe(false);
  });

  it('AB10 (M2.4): a eliminação a pedido apaga o setor da pessoa (aberto e fechado) antes de dim_responsavel, na mesma transação, e a outra pessoa fica; depois, nenhuma linha nova da eliminada entra', async () => {
    const b = base();
    const eliminada = await pessoa(b + 1);
    const fica = await pessoa(b + 2);
    hashes.push(hmacUsuario(SAL, String(b + 1)));
    await abrir(ref, eliminada, '65302', '2026-10-01');
    await ref.query(`UPDATE ${S.bm}.ref_pessoa_setor SET vigente_ate = '2026-10-31' WHERE pessoa_ref = $1`, [eliminada]);
    await abrir(ref, eliminada, '65304', '2026-11-01');
    await abrir(ref, fica, '65305', '2026-11-01');
    const deps: DepsEliminacao = { pool: dono as unknown as PoolLike, S, sal: SAL, agora: () => new Date('2026-11-24T15:00:00Z') };

    // sem --confirmar nada muda
    await eliminarPessoa(deps, { usuarioId: String(b + 1), confirmar: false });
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [eliminada])).toBe(2);

    const r = await eliminarPessoa(deps, { usuarioId: String(b + 1), confirmar: true });
    expect(r).toMatchObject({ confirmado: true, linhaDePessoa: true });
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [eliminada])).toBe(0);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.dim_responsavel WHERE responsavel_id = $1`, [String(b + 1)])).toBe(0);
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1 AND centro_custo = '65305' AND vigente_ate IS NULL`, [fica])).toBe(1);
    // a carga seguinte não a recria: a pessoa não existe mais em dim_responsavel, e a FK recusa linha de setor para ela
    expect(await codigo(abrir(ref, eliminada, '65302', '2026-12-01'))).toBe('23503');
    // repetir é inofensivo
    expect(await eliminarPessoa(deps, { usuarioId: String(b + 1), confirmar: true })).toMatchObject({ jaSuprimida: true, linhaDePessoa: false });
    expect(await n(`SELECT count(*) AS n FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [fica])).toBe(1);
  });
});
