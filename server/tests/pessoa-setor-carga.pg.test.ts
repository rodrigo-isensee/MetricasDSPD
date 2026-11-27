import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { carregarPessoaSetor, ErroPessoaSetor, REFERENCIA_CRITERIO } from '../src/modulos/businessmap/pessoa-setor/index.js';
import { poolDe, S, unico, url } from './pg/ctx.js';

// Pedido 113 (K-600 L4) contra o PostgreSQL local: a carga com os papéis reais (`dspd_coletor` lê, `dspd_ref` grava). Casos AB6 a AB8 e AB10 do modelo de ameaças.
// SÓ dados sintéticos: nomes gerados aqui, ids de faixa própria, centros inventados do mapa que o próprio teste grava no domínio.
const d = describe.skipIf(!url);
const ROTULO = 'Sintetico L4';

d('113: carga do setor da pessoa no PostgreSQL (K-600 L4)', () => {
  let dono: pg.Pool, ref: pg.Pool, coletor: pg.Pool;
  const ids: string[] = [];
  let faixa = 0;
  const pessoa = async (nome: string): Promise<string> => {
    const id = String(9_780_000_000 + ++faixa);
    ids.push(id);
    return (await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, $2, now()) RETURNING pessoa_ref`, [id, nome])).rows[0]!.pessoa_ref;
  };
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
  beforeEach(async () => {
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref IN (SELECT pessoa_ref FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[]))`, [ids]);
  });
  afterAll(async () => {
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
});
