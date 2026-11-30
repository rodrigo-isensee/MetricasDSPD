import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  classificarCategoria, lerCategorias, type ArquivoCategorias,
} from '../src/modulos/businessmap/apontamento/categorias.js';
import { carregarRegrasCategoria, sincronizarCategorias } from '../src/modulos/businessmap/apontamento/categorias-carga.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';
import { quantasDesde } from './pg/migracoes-por-numero.js';

// Pedido 119, E1.20 (L4, K-898): ref_capacidade_categoria (0055) contra o PostgreSQL local, com os papéis reais: dspd_ref abre e fecha vigência, dspd_coletor lê, dspd_api não vê
// nada, o gatilho de vigência recusa apagar, e a down volta ao esquema anterior (e recusa se houver vigência fechada). Schemas próprios deste arquivo, derrubados no fim.
const d = describe.skipIf(!url);
const NUM = 55;
const T = 'ref_capacidade_categoria';

d('0055, L4: categorias de investimento da aba Capacidade contra o PostgreSQL', () => {
  const prefixo = prefixoDeTeste();
  const S = montarEsquemas(prefixo);
  let dono: pg.Pool, ref: pg.Pool, coletor: pg.Pool, api: pg.Pool;
  const como = (p: pg.Pool): PoolLike => p as unknown as PoolLike;
  const arquivo = (extra: Partial<ArquivoCategorias> = {}): ArquivoCategorias => ({
    versao: 'v1', regras: [{ id: 'reg-obrigacao-legal', ordem: 10, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' }], ...extra,
  });
  const lido = (a: ArquivoCategorias, sha = 'a') => ({ arquivo: a, sha256: sha.repeat(64) });
  const tabelaExiste = async (): Promise<boolean> =>
    (await dono.query(`SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = $2`, [S.bm, T])).rows.length === 1;
  const vigentes = async () => (await dono.query<Record<string, string>>(
    `SELECT regra_id, ordem::int AS ordem, categoria, vigente_de::text FROM ${S.bm}.${T} WHERE vigente_ate IS NULL ORDER BY ordem`)).rows;
  const falha = async (p: pg.Pool, sql: string): Promise<{ code?: string }> => {
    try { await p.query(sql); } catch (e) { return e as { code?: string }; }
    throw new Error(`esperava falha do banco: ${sql.slice(0, 80)}`);
  };
  // Os gatilhos de vigência proíbem DELETE até do dono; a limpeza do teste os desliga e liga de novo (só no schema de teste).
  const limpar = async (): Promise<void> => {
    if (!(await tabelaExiste())) return;
    await dono.query(`ALTER TABLE ${S.bm}.${T} DISABLE TRIGGER USER`);
    await dono.query(`DELETE FROM ${S.bm}.${T}`);
    await dono.query(`ALTER TABLE ${S.bm}.${T} ENABLE TRIGGER USER`);
    await dono.query(`DELETE FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia LIKE '119:ref-capacidade-categorias:%'`);
  };

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe(); ref = poolDe('dspd_ref'); coletor = poolDe('dspd_coletor'); api = poolDe('dspd_api');
  }, 120_000);
  beforeEach(limpar);
  afterAll(async () => {
    await limpar();
    for (const e of [S.bm, S.ac, S.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await Promise.all([dono, ref, coletor, api].map((p) => p.end()));
  });

  it('o arquivo do repositório (v3) é carregado pelo dspd_ref: as 8 regras abrem com a versão de critério T2.6, o ref:sync repetido é idempotente, e o coletor lê e classifica', async () => {
    const arq = lerCategorias();
    const r = await sincronizarCategorias(como(ref), S, arq, '2026-11-28', new Date('2026-11-28T12:00:00Z'));
    expect(arq.arquivo.regras).toHaveLength(8);
    expect(r).toMatchObject({ abertas: 8, fechadas: 0, versaoRegistrada: true });
    const v = (await dono.query<{ versao_id: string; referencia: string }>(
      `SELECT versao_id, referencia FROM ${S.core}.ref_versao_criterio WHERE referencia LIKE '119:ref-capacidade-categorias:%'`)).rows;
    expect(v).toHaveLength(1);
    const linhas = (await dono.query<{ regra_id: string; incluido_por_versao_id: string; vigente_de: string; vigente_ate: string | null }>(
      `SELECT regra_id, incluido_por_versao_id, vigente_de::text, vigente_ate::text FROM ${S.bm}.${T} ORDER BY ordem`)).rows;
    expect(linhas.map((l) => l.regra_id)).toEqual([...arq.arquivo.regras].sort((a, b) => a.ordem - b.ordem).map((x) => x.id));
    expect(linhas.every((l) => l.incluido_por_versao_id === v[0]!.versao_id && l.vigente_de === '2026-11-28' && l.vigente_ate === null)).toBe(true);
    // aceite 9: o mesmo arquivo de novo não abre, não fecha e não registra versão outra vez
    expect(await sincronizarCategorias(como(ref), S, lerCategorias(), '2026-11-29', new Date('2026-11-29T12:00:00Z'))).toMatchObject({ abertas: 0, fechadas: 0, versaoRegistrada: false });
    expect(Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.bm}.${T}`)).rows[0]!.n)).toBe(8);
    const regras = await carregarRegrasCategoria(como(coletor), S);
    expect(classificarCategoria({ objetivo: 'Obrigação legal' }, regras).categoria).toBe('regulatorio');
    expect(classificarCategoria({ tipo: 'gestao' }, regras).categoria).toBe('administrativo');
    expect(classificarCategoria({ objetivo: 'Outro' }, regras).categoria).toBe('nao-classificado');
  });

  it('idempotente; mudança fecha e abre (inclusive no mesmo dia) sem apagar; regra retirada só fecha', async () => {
    await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date());
    expect(await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date())).toMatchObject({ abertas: 0, fechadas: 0, versaoRegistrada: false });
    const muda = arquivo({ versao: 'v2', regras: [{ id: 'reg-obrigacao-legal', ordem: 10, tipoRegra: 'objetivo', valor: 'obrigacao-legal', categoria: 'discovery' }] });
    await sincronizarCategorias(como(ref), S, lido(muda, 'b'), '2026-11-28', new Date());
    expect(await vigentes()).toEqual([{ regra_id: 'reg-obrigacao-legal', ordem: 10, categoria: 'discovery', vigente_de: '2026-11-28' }]);
    expect(Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.bm}.${T}`)).rows[0]!.n)).toBe(2);
    await sincronizarCategorias(como(ref), S, lido(arquivo({ versao: 'v3', regras: [] }), 'c'), '2026-11-29', new Date());
    expect(await vigentes()).toEqual([]);
    expect(Number((await dono.query<{ n: string }>(`SELECT count(*) AS n FROM ${S.bm}.${T}`)).rows[0]!.n)).toBe(2);
  });

  it('versão com outro conteúdo e a mesma versão do arquivo é recusada, e nada é gravado (tudo ou nada)', async () => {
    await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date());
    const outra = arquivo({ regras: [{ id: 'reg-x', ordem: 11, tipoRegra: 'tipo', valor: 'kaizen', categoria: 'administrativo' }] });
    await expect(sincronizarCategorias(como(ref), S, lido(outra, 'b'), '2026-11-29', new Date())).rejects.toThrow(/já foi carregada com outro conteúdo/);
    expect((await vigentes()).map((r) => r.regra_id)).toEqual(['reg-obrigacao-legal']);
  });

  it('o banco recusa regra inválida (categoria, tipo, ordem repetida e regra repetida entre as vigentes) e a vigência não volta nem é apagada', async () => {
    await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date());
    const ins = (id: string, ordem: number, tipo: string, cat: string) =>
      `INSERT INTO ${S.bm}.${T} (regra_id, ordem, tipo_regra, valor, categoria, incluido_por_versao_id, vigente_de) VALUES ('${id}', ${ordem}, '${tipo}', 'x', '${cat}', 1, '2026-11-28')`;
    expect((await falha(ref, ins('a', 1, 'objetivo', 'inventada'))).code).toBe('23514');
    expect((await falha(ref, ins('a', 1, 'pessoa', 'regulatorio'))).code).toBe('23514');
    expect((await falha(ref, ins('a', 10, 'objetivo', 'regulatorio'))).code).toBe('23505');
    expect((await falha(ref, ins('reg-obrigacao-legal', 2, 'objetivo', 'regulatorio'))).code).toBe('23505');
    expect((await falha(dono, `DELETE FROM ${S.bm}.${T}`)).code).toBe('55000');
    expect((await falha(dono, `TRUNCATE ${S.bm}.${T}`)).code).toBe('55000');
    expect((await falha(ref, `UPDATE ${S.bm}.${T} SET categoria = 'discovery'`)).code).toBe('42501');
    expect((await falha(dono, `UPDATE ${S.bm}.${T} SET categoria = 'discovery'`)).code).toBe('55000');
    expect((await vigentes()).map((r) => r.categoria)).toEqual(['regulatorio']);
  });

  it('privilégios: dspd_ref só insere e fecha; dspd_coletor só lê; dspd_api não lê (fora da API)', async () => {
    await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date());
    expect((await falha(coletor, `INSERT INTO ${S.bm}.${T} (regra_id, ordem, tipo_regra, valor, categoria, incluido_por_versao_id, vigente_de) VALUES ('z', 3, 'tipo', 'k', 'discovery', 1, '2026-11-28')`)).code).toBe('42501');
    expect((await falha(api, `SELECT regra_id FROM ${S.bm}.${T}`)).code).toBe('42501');
    expect((await falha(ref, `DELETE FROM ${S.bm}.${T}`)).code).toBe('42501');
    expect((await coletor.query(`SELECT regra_id FROM ${S.bm}.${T}`)).rows).toHaveLength(1);
  });

  it('down: com vigência fechada recusa e nada muda; só com vigentes desfaz (a tabela sai) e o up seguinte a devolve', async () => {
    await sincronizarCategorias(como(ref), S, lido(arquivo()), '2026-11-28', new Date());
    await sincronizarCategorias(como(ref), S, lido(arquivo({ versao: 'v2', regras: [] }), 'b'), '2026-11-29', new Date());
    await expect(migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) })).rejects.toThrow(/tem vigência fechada/);
    expect(await tabelaExiste()).toBe(true);
    await limpar();
    await sincronizarCategorias(como(ref), S, lido(arquivo(), 'c'), '2026-11-30', new Date());
    await migrar(url!, { prefixo, direcao: 'down', quantas: quantasDesde(NUM) });
    expect(await tabelaExiste()).toBe(false);
    await migrar(url!, { prefixo });
    expect(await tabelaExiste()).toBe(true);
    expect(await vigentes()).toEqual([]);
  }, 120_000);
});
