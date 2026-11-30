import { describe, expect, it } from 'vitest';
import { carregarPessoaSetor, REFERENCIA_CRITERIO } from '../src/modulos/businessmap/pessoa-setor/index.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { carregarConfigPessoaSetor } from '../src/plataforma/config.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';

// Pedido 113 (K-600 L4): a carga com banco de mentira. Prova M4.2 (nenhuma consulta leva nome ou cadastro), a transação READ ONLY, M4.4 (só grava com --gravar e todos pareados),
// o texto fixo da versão de critério (M2.5) e a saída só com contagens. SÓ dados sintéticos.
const S = montarEsquemas('');
const NOME = 'Pessoa Sintetica Alfa';
const CADASTRO = '000777';
type Consulta = { sql: string; params: unknown[] };
const banco = (opcoes: { centros?: string[]; existentes?: object[]; versao?: string } = {}): { coletor: PoolLike; ref: PoolLike; coletorSql: Consulta[]; refSql: Consulta[] } => {
  const montar = (registro: Consulta[]): PoolLike => {
    const query = (sql: string, params: unknown[] = []): Promise<{ rows: object[] }> => {
      registro.push({ sql, params });
      let rows: object[] = [];
      if (sql.includes('FROM dspd_bm.dim_responsavel')) rows = [{ pessoa_ref: '1', responsavel_id: '101', responsavel_nome: NOME }];
      else if (sql.includes('FROM dspd_bm.ref_dominio')) rows = (opcoes.centros ?? ['65302']).map((codigo) => ({ codigo }));
      else if (sql.includes('FROM dspd_bm.ref_pessoa_setor')) rows = opcoes.existentes ?? [];
      else if (sql.includes('INSERT INTO dspd_core.ref_versao_criterio (')) rows = [{ versao_id: '7' }];
      else if (sql.includes('FROM dspd_core.ref_versao_criterio') && opcoes.versao !== undefined) rows = [{ versao_id: opcoes.versao }];
      return Promise.resolve({ rows });
    };
    return { query, connect: () => Promise.resolve({ query, release: () => undefined }), end: () => Promise.resolve() } as unknown as PoolLike;
  };
  const coletorSql: Consulta[] = [];
  const refSql: Consulta[] = [];
  return { coletor: montar(coletorSql), ref: montar(refSql), coletorSql, refSql };
};
const args = (gravar: boolean) => ({ arquivo: 'x', vigenteDe: '2026-11-23', gravar });
const lista = (nome = NOME): string => `centro_custo;setor;cadastro;nome\n65302;Rotulo;${CADASTRO};${nome}`;

describe('113 K-600 L4: carga', () => {
  it('simula por padrão: lê em READ ONLY, nada é escrito e a saída só tem contagens', async () => {
    const b = banco();
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista(), args(false));
    expect(r).toEqual({ lidas: 1, casadas: 1, semPar: 0, ambiguas: 0, abertas: 1, fechadas: 0, iguais: 0, grupos: 0, contasAgrupadas: 0, abertasGrupo: 0, fechadasGrupo: 0, iguaisGrupo: 0, gravou: false });
    expect(b.coletorSql.map((c) => c.sql)).toContain('SET TRANSACTION READ ONLY');
    expect(b.refSql).toEqual([]);
    expect(JSON.stringify(b.coletorSql)).not.toContain(NOME);
    expect(JSON.stringify(b.coletorSql)).not.toContain(CADASTRO);
    expect(JSON.stringify(r)).not.toContain(NOME);
  });
  it('com --gravar e todos pareados: versão de critério com texto fixo, fecha antes de abrir, parâmetros só com chave opaca e centro', async () => {
    const b = banco({ existentes: [{ pessoa_ref: '9', centro_custo: '65302', vigente_de: '2026-11-01', vigente_ate: null }] });
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista(), args(true));
    expect(r).toMatchObject({ abertas: 1, fechadas: 1, gravou: true });
    const sqls = b.refSql.map((c) => c.sql);
    expect(sqls[0]).toBe('BEGIN');
    expect(sqls.at(-1)).toBe('COMMIT');
    expect(sqls.some((q) => /DELETE|TRUNCATE/i.test(q))).toBe(false);
    expect(sqls.findIndex((q) => q.startsWith('UPDATE'))).toBeLessThan(sqls.findIndex((q) => q.includes('INSERT INTO dspd_bm.ref_pessoa_setor')));
    const versao = b.refSql.find((c) => c.sql.includes('INSERT INTO dspd_core.ref_versao_criterio ('))!;
    expect(versao.params).toContain(REFERENCIA_CRITERIO);
    expect(versao.params).toHaveLength(4); // data, descrição fixa, motivo fixo, referência: sem contagem, hash nem arquivo
    const gravacao = JSON.stringify(b.refSql.map((c) => c.params));
    expect(gravacao).not.toContain(NOME);
    expect(gravacao).not.toContain(CADASTRO);
    expect(b.refSql.find((c) => c.sql.includes('INSERT INTO dspd_bm.ref_pessoa_setor'))!.params).toEqual([['1'], ['65302'], '2026-11-23', '7']);
  });
  it('segunda carga reaproveita a versão de critério já registrada (não cria outra)', async () => {
    const b = banco({ versao: '5' });
    await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista(), args(true));
    expect(b.refSql.some((c) => c.sql.includes('INSERT INTO dspd_core.ref_versao_criterio'))).toBe(false);
    expect(b.refSql.find((c) => c.sql.includes('INSERT INTO dspd_bm.ref_pessoa_setor'))!.params.at(-1)).toBe('5');
  });
  it('lista igual ao gravado: nada a fazer, não abre transação de escrita', async () => {
    const b = banco({ existentes: [{ pessoa_ref: '1', centro_custo: '65302', vigente_de: '2026-11-01', vigente_ate: null }] });
    expect(await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista(), args(true))).toMatchObject({ iguais: 1, abertas: 0, fechadas: 0, gravou: false });
    expect(b.refSql).toEqual([]);
  });
  it('AB6/AB7: sem par não grava, mesmo com --gravar', async () => {
    const b = banco();
    const r = await carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista('Outro Nome Sintetico'), args(true));
    expect(r).toMatchObject({ semPar: 1, casadas: 0, abertas: 0, gravou: false });
    expect(b.refSql).toEqual([]);
  });
  it('mapa de centros vazio recusa com texto fixo', async () => {
    const b = banco({ centros: [] });
    await expect(carregarPessoaSetor({ coletor: b.coletor, ref: b.ref, S }, lista(), args(true))).rejects.toThrow(/bm:ref-sync/);
  });
  it('configuração: exige as duas URLs (coletor e dspd_ref) e nada da API do BusinessMap', () => {
    const ok = carregarConfigPessoaSetor({ PG_COLETOR_URL: 'postgres://dspd_coletor:x@h:5432/d', PG_REF_URL: 'postgres://dspd_ref:x@h:5432/d' });
    expect(Object.keys(ok)).toEqual(expect.arrayContaining(['PG_COLETOR_URL', 'PG_REF_URL']));
    expect(Object.keys(ok).some((k) => k.startsWith('BUSINESSMAP'))).toBe(false);
    expect(() => carregarConfigPessoaSetor({ PG_REF_URL: 'postgres://dspd_ref:x@h:5432/d' })).toThrow();
  });
});
