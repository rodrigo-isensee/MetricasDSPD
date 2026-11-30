import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { COLUNAS_FORA_DA_API, TABELAS_FORA_DA_API } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA, EXCECOES_PESSOA, colunaDePessoa } from '../src/plataforma/db/lgpd.js';
import { poolDe, prefixo, url } from './pg/ctx.js';

// K-236: teste geral, coluna a coluna, de TUDO o que o `dspd_api` consegue ler nos schemas bm, ac e core do banco migrado. Não depende de lista de tabelas
// escrita à mão: tabela nova com GRANT entra sozinha. O teste de pessoa por tabela (`provarSemPessoa`) só casa colunas já listadas; este fecha o resto.
const d = describe.skipIf(!url);

/** Listadas em `grants.ts` antes de a tabela existir (a documentação da própria lista diz isso: "entra aqui quando a tabela existir"). Remover a linha quando a tabela chegar. */
const AINDA_SEM_TABELA = new Set(['dspd_bm.agg_conhecimento_sistema.entregas']);

/** Únicas tabelas com coluna de pessoa em que a API lê as demais colunas (GRANT por coluna). Qualquer outra tabela com coluna de pessoa fica inteira fora da API. */
const LEITURA_PARCIAL_PERMITIDA = new Set(['dspd_bm.dim_card', 'dspd_bm.dim_card_versao']);

/** Leitura parcial com colunas explícitas (K-471), lista FIXA aqui e não tirada do mapa (K-478: alargar o mapa reprova): a API lê dessas tabelas SÓ estas colunas; qualquer outra legível reprova. `dim_card` é coberta pelas demais guardas. */
const COLUNAS_LIBERADAS_PARCIAL: Readonly<Record<string, readonly string[]>> = { 'dspd_bm.dim_card_versao': ['card_id', 'data_acordada', 'vigente_de'] };

type Coluna = { schema: string; tabela: string; coluna: string; legivel: boolean };

d('K-236: nenhuma tabela com GRANT ao dspd_api deixa coluna de pessoa ou não liberada legível', () => {
  let dono: pg.Pool, api: pg.Pool;
  let colunas: Coluna[] = [];
  const logico = (schema: string): string => (prefixo && schema.startsWith(prefixo) ? schema.slice(prefixo.length) : schema);
  const id = (c: Pick<Coluna, 'schema' | 'tabela'> & { coluna?: string }): string => `${logico(c.schema)}.${c.tabela}${c.coluna === undefined ? '' : `.${c.coluna}`}`;

  beforeAll(async () => {
    dono = poolDe(); api = poolDe('dspd_api');
    const r = await dono.query<{ schema: string; tabela: string; coluna: string; legivel: boolean }>(
      `SELECT c.table_schema AS schema, c.table_name AS tabela, c.column_name AS coluna,
              has_column_privilege('dspd_api', format('%I.%I', c.table_schema, c.table_name), c.column_name, 'SELECT') AS legivel
         FROM information_schema.columns c
        WHERE c.table_schema = ANY($1::text[]) ORDER BY c.table_schema, c.table_name, c.ordinal_position`,
      [[`${prefixo}dspd_bm`, `${prefixo}dspd_ac`, `${prefixo}dspd_core`]]);
    colunas = r.rows;
  });
  afterAll(async () => { await Promise.all([dono.end(), api.end()]); });

  it('o catálogo lido não está vazio e a API lê pelo menos uma tabela (o teste não passa por vazio)', () => {
    expect(colunas.length).toBeGreaterThan(0);
    expect(colunas.some((c) => c.legivel)).toBe(true);
  });

  it('nenhuma coluna legível pela API está em COLUNAS_PESSOA ou COLUNAS_FORA_DA_API', () => {
    const proibidas = new Set([...COLUNAS_PESSOA, ...COLUNAS_FORA_DA_API]);
    expect(colunas.filter((c) => c.legivel && proibidas.has(id(c))).map((c) => id(c))).toEqual([]);
  });

  it('as colunas de COLUNAS_PESSOA e COLUNAS_FORA_DA_API existem de fato (lista desatualizada não passa em silêncio)', () => {
    const existentes = new Set(colunas.map((c) => id(c)));
    expect([...COLUNAS_PESSOA, ...COLUNAS_FORA_DA_API].filter((x) => !existentes.has(x) && !AINDA_SEM_TABELA.has(x))).toEqual([]);
  });

  it('nenhuma tabela de TABELAS_FORA_DA_API tem coluna legível pela API', () => {
    const fora = new Set(TABELAS_FORA_DA_API);
    expect(colunas.filter((c) => c.legivel && fora.has(id({ schema: c.schema, tabela: c.tabela }))).map((c) => id(c))).toEqual([]);
  });

  it('tabela com coluna de pessoa só é legível pela API nas tabelas de leitura parcial permitidas; as demais ficam inteiras fora', () => {
    const comPessoa = new Set(COLUNAS_PESSOA.map((x) => x.split('.').slice(0, 2).join('.')));
    expect([...new Set(colunas.filter((c) => c.legivel && comPessoa.has(id({ schema: c.schema, tabela: c.tabela })) && !LEITURA_PARCIAL_PERMITIDA.has(id({ schema: c.schema, tabela: c.tabela }))).map((c) => id({ schema: c.schema, tabela: c.tabela })))]).toEqual([]);
  });

  it('nas tabelas de leitura parcial com colunas explícitas, a API lê exatamente as colunas liberadas, nem mais nem menos', () => {
    for (const [tabela, liberadas] of Object.entries(COLUNAS_LIBERADAS_PARCIAL)) {
      const legiveis = colunas.filter((c) => c.legivel && id({ schema: c.schema, tabela: c.tabela }) === tabela).map((c) => c.coluna).sort();
      expect(legiveis, tabela).toEqual([...liberadas].sort());
    }
  });

  it('nenhuma coluna com nome de pessoa é legível pela API, salvo exceção justificada (EXCECOES_PESSOA)', () => {
    expect(colunas.filter((c) => c.legivel && colunaDePessoa(c.coluna) && !(id(c) in EXCECOES_PESSOA)).map((c) => id(c))).toEqual([]);
  });

  it('o privilégio efetivo confere com a leitura real: coluna ilegível dá 42501 e legível não dá (cada tabela com GRANT parcial)', async () => {
    const porTabela = new Map<string, Coluna[]>();
    for (const c of colunas) porTabela.set(`${c.schema}.${c.tabela}`, [...(porTabela.get(`${c.schema}.${c.tabela}`) ?? []), c]);
    for (const [tabela, cols] of porTabela) {
      const bloqueadas = cols.filter((c) => !c.legivel);
      if (bloqueadas.length === 0 || bloqueadas.length === cols.length) continue; // sem GRANT algum ou integral: coberto pelas provas de tabela
      for (const c of bloqueadas) {
        const codigo = await api.query(`SELECT "${c.coluna}" FROM "${c.schema}"."${c.tabela}" LIMIT 0`).then(() => 'permitido', (e: { code?: string }) => e.code);
        expect(codigo, `${id(c)} bloqueada deve dar 42501`).toBe('42501');
      }
      const liberadas = cols.filter((c) => c.legivel).map((c) => `"${c.coluna}"`).join(', ');
      await expect(api.query(`SELECT ${liberadas} FROM "${cols[0]!.schema}"."${cols[0]!.tabela}" LIMIT 0`), `${tabela}: colunas liberadas`).resolves.toBeDefined();
    }
  });

  // Pedido 123 (RHC-B1, E1.322; O-B1b, A5): `ref_pessoa_grupo` é o vínculo exato entre contas da mesma pessoa. O `dspd_api` e o papel do Apontamento não leem nem uma coluna;
  // o papel da aba lê as 4 colunas e a versão de critério lhe é negada. Coletor e `dspd_ref` seguem a regra de `ref_` (leitura; inserir e fechar a vigência).
  it('123 (A5): ref_pessoa_grupo fica fora do dspd_api e do dspd_api_apontamento nas 5 colunas, e o papel da aba lê só as 4 colunas', async () => {
    const tabela = `${prefixo}dspd_bm.ref_pessoa_grupo`;
    const todas = ['pessoa_ref', 'pessoa_ref_principal', 'vigente_de', 'vigente_ate', 'incluido_por_versao_id'];
    const priv = async (papel: string, coluna: string): Promise<boolean> => (await dono.query<{ ok: boolean }>(`SELECT has_column_privilege($1, $2, $3, 'SELECT') AS ok`, [papel, tabela, coluna])).rows[0]!.ok;
    for (const papel of ['dspd_api', 'dspd_api_apontamento']) {
      expect((await dono.query<{ ok: boolean }>(`SELECT has_table_privilege($1, $2, 'SELECT') AS ok`, [papel, tabela])).rows[0]!.ok, `${papel}: tabela`).toBe(false);
      for (const c of todas) expect(await priv(papel, c), `${papel}.${c}`).toBe(false);
    }
    expect((await dono.query<{ ok: boolean }>(`SELECT has_table_privilege('dspd_api_capacidade', $1, 'SELECT') AS ok`, [tabela])).rows[0]!.ok, 'capacidade: tabela inteira').toBe(false);
    for (const c of todas.slice(0, 4)) expect(await priv('dspd_api_capacidade', c), `capacidade.${c}`).toBe(true);
    expect(await priv('dspd_api_capacidade', 'incluido_por_versao_id'), 'capacidade.incluido_por_versao_id').toBe(false);
    // leitura real: o papel da aba lê as 4; a versão de critério e a tabela por inteira dão 42501; o dspd_api não lê nem uma coluna
    const capacidade = poolDe('dspd_api_capacidade'), apontamento = poolDe('dspd_api_apontamento');
    try {
      const codigo = (p: Promise<unknown>): Promise<string | undefined> => p.then(() => undefined, (e: { code?: string }) => e.code);
      await expect(capacidade.query(`SELECT pessoa_ref, pessoa_ref_principal, vigente_de, vigente_ate FROM ${tabela} LIMIT 0`)).resolves.toBeDefined();
      expect(await codigo(capacidade.query(`SELECT incluido_por_versao_id FROM ${tabela} LIMIT 0`))).toBe('42501');
      expect(await codigo(capacidade.query(`SELECT * FROM ${tabela} LIMIT 0`))).toBe('42501');
      expect(await codigo(capacidade.query(`INSERT INTO ${tabela} (pessoa_ref, pessoa_ref_principal, vigente_de, incluido_por_versao_id) VALUES (1, 1, '2026-11-01', 1)`))).toBe('42501');
      for (const c of todas.slice(0, 4)) {
        expect(await codigo(api.query(`SELECT ${c} FROM ${tabela} LIMIT 0`)), `dspd_api.${c}`).toBe('42501');
        expect(await codigo(apontamento.query(`SELECT ${c} FROM ${tabela} LIMIT 0`)), `dspd_api_apontamento.${c}`).toBe('42501');
      }
    } finally {
      await Promise.all([capacidade.end(), apontamento.end()]);
    }
  });
  it('123 (A5): coletor só lê ref_pessoa_grupo; dspd_ref insere e só fecha a vigência (UPDATE só de vigente_ate); ninguém tem DELETE nem TRUNCATE', async () => {
    const tabela = `${prefixo}dspd_bm.ref_pessoa_grupo`;
    const ok = async (papel: string, p: string): Promise<boolean> => (await dono.query<{ ok: boolean }>(`SELECT has_table_privilege($1, $2, $3) AS ok`, [papel, tabela, p])).rows[0]!.ok;
    expect([await ok('dspd_coletor', 'SELECT'), await ok('dspd_coletor', 'INSERT'), await ok('dspd_coletor', 'UPDATE'), await ok('dspd_coletor', 'DELETE')]).toEqual([true, false, false, false]);
    expect([await ok('dspd_ref', 'SELECT'), await ok('dspd_ref', 'INSERT'), await ok('dspd_ref', 'UPDATE'), await ok('dspd_ref', 'DELETE'), await ok('dspd_ref', 'TRUNCATE')]).toEqual([true, true, false, false, false]);
    const col = async (c: string): Promise<boolean> => (await dono.query<{ ok: boolean }>(`SELECT has_column_privilege('dspd_ref', $1, $2, 'UPDATE') AS ok`, [tabela, c])).rows[0]!.ok;
    expect(await col('vigente_ate')).toBe(true);
    for (const c of ['pessoa_ref', 'pessoa_ref_principal', 'vigente_de', 'incluido_por_versao_id']) expect(await col(c), c).toBe(false);
  });
});
