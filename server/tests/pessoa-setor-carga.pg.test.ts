import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { carregarPessoaSetor, ErroPessoaSetor, REFERENCIA_CRITERIO, REFERENCIA_CRITERIO_GRUPO } from '../src/modulos/businessmap/pessoa-setor/index.js';
import { poolDe, S, unico, url } from './pg/ctx.js';

// Pedido 113 (K-600 L4) contra o PostgreSQL local: a carga com os papéis reais (`dspd_coletor` lê, `dspd_ref` grava). Casos AB6 a AB8 e AB10 do modelo de ameaças.
// SÓ dados sintéticos: nomes gerados aqui, ids de faixa própria, centros inventados do mapa que o próprio teste grava no domínio.
const d = describe.skipIf(!url);
const ROTULO = 'Sintetico L4';

d('113: carga do setor da pessoa no PostgreSQL (K-600 L4)', () => {
  let dono: pg.Pool, ref: pg.Pool, coletor: pg.Pool;
  const ids: string[] = [];
  const refs: string[] = [];
  let faixa = 0;
  const pessoa = async (nome: string): Promise<string> => {
    const id = String(9_780_000_000 + ++faixa);
    ids.push(id);
    const r = (await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, $2, now()) RETURNING pessoa_ref`, [id, nome])).rows[0]!.pessoa_ref;
    refs.push(r);
    return r;
  };
  const apontou = async (ref: string, data: string, excluido = false): Promise<void> => {
    const lid = String(9_790_000_000 + logged.length);
    logged.push(lid);
    await dono.query(
      `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario, registro_sha256, pessoa_ref, versoes, atualizado_em, atualizado_por_coleta_id, excluido_em)
       VALUES ($1, $1, $2, 3600, 'desenvolvimento', 0, 5, 'dic-teste', decode($3, 'hex'), $4, 1, now(), 1, CASE WHEN $5::boolean THEN now() END)`, [lid, data, 'd'.repeat(64), ref, excluido]);
  };
  const gruposDe = async (r: string[]) =>
    (await dono.query<{ pessoa_ref: string; pessoa_ref_principal: string; vigente_de: string; vigente_ate: string | null }>(
      `SELECT pessoa_ref, pessoa_ref_principal, vigente_de::text AS vigente_de, vigente_ate::text AS vigente_ate FROM ${S.bm}.ref_pessoa_grupo WHERE pessoa_ref = ANY($1::bigint[]) ORDER BY pessoa_ref, vigente_de`, [r])).rows;
  const carregar = (texto: string, vigenteDe: string, gravar: boolean) => carregarPessoaSetor({ coletor, ref, S }, texto, { arquivo: 'x', vigenteDe, gravar });
  const lista = (...linhas: string[]): string => ['centro_custo;setor;cadastro;nome', ...linhas].join('\n');
  const linhasDe = async (refs: string[]) =>
    (await dono.query<{ pessoa_ref: string; centro_custo: string; vigente_de: string; vigente_ate: string | null }>(
      `SELECT pessoa_ref, centro_custo, vigente_de, vigente_ate FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[]) ORDER BY pessoa_ref, vigente_de`, [refs])).rows;

  beforeAll(async () => {
    dono = poolDe(); ref = poolDe('dspd_ref'); coletor = poolDe('dspd_coletor');
    for (const [i, c] of ['65302', '65304'].entries())
      await dono.query(`INSERT INTO ${S.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('setor_centro_custo', $1, '2026-01-01', $2, $3) ON CONFLICT DO NOTHING`, [c, ROTULO, i]);
  });
  // cada caso parte sem linha de setor das pessoas dos casos anteriores (a lista nova é a verdade inteira: quem não está nela sai)
  const logged: string[] = [];
  beforeEach(async () => {
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_grupo WHERE pessoa_ref = ANY($1::bigint[]) OR pessoa_ref_principal = ANY($1::bigint[])`, [refs]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref IN (SELECT pessoa_ref FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[]))`, [ids]);
  });
  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_grupo WHERE pessoa_ref = ANY($1::bigint[]) OR pessoa_ref_principal = ANY($1::bigint[])`, [refs]);
    await dono.query(`DELETE FROM ${S.core}.ref_versao_criterio_metrica WHERE versao_id IN (SELECT versao_id FROM ${S.core}.ref_versao_criterio WHERE referencia = $1)`, [REFERENCIA_CRITERIO_GRUPO]);
    await dono.query(`DELETE FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [REFERENCIA_CRITERIO_GRUPO]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref IN (SELECT pessoa_ref FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[]))`, [ids]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [ids]);
    await dono.query(`DELETE FROM ${S.bm}.ref_dominio WHERE campo = 'setor_centro_custo' AND rotulo = $1`, [ROTULO]);
    await dono.query(`DELETE FROM ${S.core}.ref_versao_criterio_metrica WHERE versao_id IN (SELECT versao_id FROM ${S.core}.ref_versao_criterio WHERE referencia = $1)`, [REFERENCIA_CRITERIO]);
    await dono.query(`DELETE FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [REFERENCIA_CRITERIO]);
    await Promise.all([dono, ref, coletor].map((p) => p.end()));
  });

  it('simulação nunca grava; AB6 homônimo e AB7 sem par abortam mesmo com --gravar', async () => {
    const a = unico('Alfa '), h = unico('Homonimo ');
    const ra = await pessoa(a); const r1 = await pessoa(h); const r2 = await pessoa(h);
    const sim = await carregar(lista(`65302;x;1;${a}`), '2026-11-23', false);
    expect(sim).toMatchObject({ casadas: 1, abertas: 1, gravou: false });
    const ambigua = await carregar(lista(`65302;x;1;${a}`, `65302;x;2;${h}`), '2026-11-23', true);
    expect(ambigua).toMatchObject({ ambiguas: 1, gravou: false });
    const semPar = await carregar(lista(`65302;x;1;${a}`, `65302;x;2;${unico('Ninguem ')}`), '2026-11-23', true);
    expect(semPar).toMatchObject({ semPar: 1, gravou: false });
    expect(await linhasDe([ra, r1, r2])).toEqual([]);
  });

  it('grava, é idempotente e AB8: lista B depois da A só insere e fecha vigência, com versão de critério de texto fixo', async () => {
    const a = unico('Bravo '), b = unico('Charlie ');
    const ra = await pessoa(a); const rb = await pessoa(b);
    expect(await carregar(lista(`65302;x;1;${a}`, `65302;x;2;${b}`), '2026-11-23', true)).toMatchObject({ abertas: 2, fechadas: 0, gravou: true });
    expect(await carregar(lista(`65302;x;1;${a}`, `65302;x;2;${b}`), '2026-11-23', true)).toMatchObject({ iguais: 2, abertas: 0, fechadas: 0, gravou: false });
    const v = (await dono.query<{ descricao: string; vigente_desde: string }>(`SELECT descricao, vigente_desde FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [REFERENCIA_CRITERIO])).rows;
    expect(v).toHaveLength(1);
    expect(v[0]!.descricao).not.toMatch(/\d/);
    expect(await carregar(lista(`65304;x;1;${a}`), '2026-12-01', true)).toMatchObject({ abertas: 1, fechadas: 2, gravou: true });
    expect(await linhasDe([ra, rb])).toEqual([
      { pessoa_ref: ra, centro_custo: '65302', vigente_de: '2026-11-23', vigente_ate: '2026-11-30' },
      { pessoa_ref: ra, centro_custo: '65304', vigente_de: '2026-12-01', vigente_ate: null },
      { pessoa_ref: rb, centro_custo: '65302', vigente_de: '2026-11-23', vigente_ate: '2026-11-30' },
    ]);
    // vigência igual à já gravada de quem muda recusa cedo, sem mexer em nada
    await expect(carregar(lista(`65302;x;1;${a}`), '2026-12-01', true)).rejects.toThrow(ErroPessoaSetor);
    expect(await linhasDe([ra, rb])).toHaveLength(3);
  });

  it('AB10: pessoa eliminada (linha do setor e da pessoa apagadas pelo dono) vira sem par e a carga não grava', async () => {
    const n = unico('Delta ');
    const r = await pessoa(n);
    await carregar(lista(`65302;x;1;${n}`), '2026-11-23', true);
    expect(await linhasDe([r])).toHaveLength(1);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = $1`, [r]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = $1`, [r]);
    expect(await carregar(lista(`65302;x;1;${n}`), '2026-12-02', true)).toMatchObject({ semPar: 1, gravou: false });
    expect(await linhasDe([r])).toEqual([]);
  });

  // Pedido 123 (RHC-B2, O-B2b): o grupo de contas vai a ref_pessoa_grupo na mesma transação do setor; só o par de chaves, com a referência de critério própria.
  it('B2: grava o grupo (principal pelo último apontamento), a recarga igual não grava, a principal fica com o mesmo conjunto e muda com o conjunto novo', async () => {
    const nome = unico('Grupo '), outro = unico('Solo ');
    const a = await pessoa(nome); const b = await pessoa(nome); const c = await pessoa(outro);
    const ida = ids[ids.length - 3]!, idb = ids[ids.length - 2]!, idc = ids[ids.length - 1]!;
    const arq = (): string => ['centro_custo;setor;cadastro;nome;usuario_bm', `65302;x;MARCADOR-GRUPO;${nome};${ida}`, `65304;x;000009;${outro};${idc}`, `65302;x;MARCADOR-GRUPO;${nome};${idb}`].join('\n');
    await apontou(a, '2026-10-01'); await apontou(b, '2026-11-20');
    expect(await carregar(arq(), '2026-12-01', false)).toMatchObject({ grupos: 1, contasAgrupadas: 2, abertasGrupo: 2, gravou: false });
    expect(await gruposDe([a, b, c])).toEqual([]);
    expect(await carregar(arq(), '2026-12-01', true)).toMatchObject({ abertas: 3, abertasGrupo: 2, fechadasGrupo: 0, gravou: true });
    expect(await gruposDe([a, b, c])).toEqual([
      { pessoa_ref: a, pessoa_ref_principal: b, vigente_de: '2026-12-01', vigente_ate: null },
      { pessoa_ref: b, pessoa_ref_principal: b, vigente_de: '2026-12-01', vigente_ate: null },
    ]);
    const v = (await dono.query<{ descricao: string; referencia: string }>(`SELECT descricao, referencia FROM ${S.core}.ref_versao_criterio WHERE referencia = $1`, [REFERENCIA_CRITERIO_GRUPO])).rows;
    expect(v).toHaveLength(1);
    expect(v[0]!.descricao).not.toMatch(/\d/);
    expect(await carregar(arq(), '2026-12-01', true)).toMatchObject({ iguaisGrupo: 2, abertasGrupo: 0, fechadasGrupo: 0, gravou: false });
    // P-RHC2 (A: fixa): apontamento novo em outra conta, mesmo conjunto de contas: a principal gravada fica, mesmo na mesma data, sem vigência nova
    await apontou(a, '2026-11-25');
    expect(await carregar(arq(), '2026-12-01', true)).toMatchObject({ iguaisGrupo: 2, abertasGrupo: 0, fechadasGrupo: 0, gravou: false });
    expect((await gruposDe([a, b])).map((x) => x.pessoa_ref_principal)).toEqual([b, b]);
    // conjunto mudado (entra uma terceira conta): a principal é escolhida de novo, o histórico fecha e não é sobrescrito
    const dd = await pessoa(nome); const idd = ids[ids.length - 1]!;
    const arq3 = [arq(), `65302;x;MARCADOR-GRUPO;${nome};${idd}`].join('\n');
    expect(await carregar(arq3, '2026-12-10', true)).toMatchObject({ grupos: 1, contasAgrupadas: 3, abertasGrupo: 3, fechadasGrupo: 2, gravou: true });
    expect(await gruposDe([a, b, dd])).toEqual([
      { pessoa_ref: a, pessoa_ref_principal: b, vigente_de: '2026-12-01', vigente_ate: '2026-12-09' },
      { pessoa_ref: a, pessoa_ref_principal: a, vigente_de: '2026-12-10', vigente_ate: null },
      { pessoa_ref: b, pessoa_ref_principal: b, vigente_de: '2026-12-01', vigente_ate: '2026-12-09' },
      { pessoa_ref: b, pessoa_ref_principal: a, vigente_de: '2026-12-10', vigente_ate: null },
      { pessoa_ref: dd, pessoa_ref_principal: a, vigente_de: '2026-12-10', vigente_ate: null },
    ]);
  });

  it('B2: mesmo cadastro com centro diferente aborta sem gravar nada; lista sem grupo grava só o setor', async () => {
    const nome = unico('Hotel ');
    const a = await pessoa(nome); const b = await pessoa(nome);
    const ida = ids[ids.length - 2]!, idb = ids[ids.length - 1]!;
    const ruim = ['centro_custo;setor;cadastro;nome;usuario_bm', `65302;x;MARCADOR-RUIM;${nome};${ida}`, `65304;x;MARCADOR-RUIM;${nome};${idb}`].join('\n');
    await expect(carregar(ruim, '2026-12-01', true)).rejects.toThrow(/cadastro repetido com centro ou nome diferente/);
    expect(await linhasDe([a, b])).toEqual([]);
    expect(await gruposDe([a, b])).toEqual([]);
    const solo = ['centro_custo;setor;cadastro;nome;usuario_bm', `65302;x;000001;${nome};${ida}`, `65302;x;000002;${nome};${idb}`].join('\n');
    expect(await carregar(solo, '2026-12-01', true)).toMatchObject({ abertas: 2, grupos: 0, abertasGrupo: 0, gravou: true });
    expect(await gruposDe([a, b])).toEqual([]);
  });

  // Pedido 123 (RHC-B2, A1 do QA): o fechamento do grupo vigente e a abertura do novo são uma transação só. Falha forçada no INSERT do grupo desfaz o fechamento.
  it('B2: falha no INSERT do grupo desfaz o fechamento do grupo vigente (mesma transação)', async () => {
    const nome = unico('Atomico ');
    const a = await pessoa(nome); const b = await pessoa(nome);
    const ida = ids[ids.length - 2]!, idb = ids[ids.length - 1]!;
    const arq = ['centro_custo;setor;cadastro;nome;usuario_bm', `65302;x;MARCADOR-ATOMICO;${nome};${ida}`, `65302;x;MARCADOR-ATOMICO;${nome};${idb}`].join('\n');
    await apontou(a, '2026-10-01'); await apontou(b, '2026-11-20');
    expect(await carregar(arq, '2026-12-01', true)).toMatchObject({ abertasGrupo: 2, gravou: true });
    const antes = await gruposDe([a, b]);
    expect(antes.map((x) => x.vigente_ate)).toEqual([null, null]);
    // a principal só muda com o conjunto novo (P-RHC2, A: fixa): entra uma terceira conta, o que fecha o grupo vigente e abre outro
    await apontou(a, '2026-11-25');
    await pessoa(nome); const idc = ids[ids.length - 1]!;
    const arq3 = [arq, `65302;x;MARCADOR-ATOMICO;${nome};${idc}`].join('\n');
    const quebrado = { ...ref, connect: async () => {
      const c = await ref.connect();
      return { release: (e?: boolean) => c.release(e), query: (sql: unknown, ...r: unknown[]) => typeof sql === 'string' && sql.includes('INSERT INTO') && sql.includes('ref_pessoa_grupo')
        ? Promise.reject(new Error('falha forçada no INSERT do grupo')) : (c.query as (...x: unknown[]) => Promise<unknown>)(sql, ...r) };
    } } as unknown as pg.Pool;
    await expect(carregarPessoaSetor({ coletor, ref: quebrado, S }, arq3, { arquivo: 'x', vigenteDe: '2026-12-10', gravar: true })).rejects.toThrow(/falha forçada/);
    expect(await gruposDe([a, b])).toEqual(antes);
  });

  // A2 do QA: apontamento excluído, mesmo mais recente, não escolhe a principal.
  it('B2: apontamento excluído mais recente não muda a principal', async () => {
    const nome = unico('Excluido ');
    const a = await pessoa(nome); const b = await pessoa(nome);
    const ida = ids[ids.length - 2]!, idb = ids[ids.length - 1]!;
    const arq = ['centro_custo;setor;cadastro;nome;usuario_bm', `65302;x;MARCADOR-EXCL;${nome};${ida}`, `65302;x;MARCADOR-EXCL;${nome};${idb}`].join('\n');
    await apontou(a, '2026-10-01'); await apontou(b, '2026-11-20');
    await apontou(a, '2026-11-28', true);
    expect(await carregar(arq, '2026-12-01', true)).toMatchObject({ abertasGrupo: 2, gravou: true });
    expect((await gruposDe([a, b])).map((x) => x.pessoa_ref_principal)).toEqual([b, b]);
    expect(await carregar(arq, '2026-12-01', true)).toMatchObject({ iguaisGrupo: 2, abertasGrupo: 0, fechadasGrupo: 0, gravou: false });
  });
});
