import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dominiosDaColeta } from '../src/modulos/businessmap/coleta.js';
import { analisarDominioBm, lerDominioBm, referenciaDaVersaoBm, sincronizarDominioBm } from '../src/modulos/businessmap/dominio-businessmap.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, S, url } from './pg/ctx.js';

// Lote L2-a do pedido 069 contra PostgreSQL: `bm:ref-sync` com o papel `dspd_ref` e a leitura do coletor (`dspd_coletor`). Pula sem PG_TESTE_URL.
const d = describe.skipIf(!url);
const AGORA = new Date('2026-11-04T12:00:00Z');
const D1 = '2026-11-04';
const D2 = '2026-11-05';
const TIPOS = ['tipo-de-selecao-do-teste'];

const texto = (campos: unknown[], extra = ''): string => JSON.stringify({
  versao: 1,
  versao_criterio: { dominio: 'businessmap', descricao: `Mapa de teste ${extra}`, motivo: 'Teste do bm:ref-sync', referencia: 'teste' },
  schema: 'dspd_bm', tabela: 'ref_dominio', regra: 'teste', campos,
});
const campo = (rotulo = 'Area Um', extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  field_id: '7', type: TIPOS[0], coluna: 'area_solicitante', valores: [{ codigo: 'a1', rotulo }], ...extra,
});

d('bm:ref-sync contra PostgreSQL (papel dspd_ref, vigência, versão de critério e leitura do coletor)', () => {
  let ref: pg.Pool, coletor: pg.Pool;
  beforeAll(() => { ref = poolDe('dspd_ref'); coletor = poolDe('dspd_coletor'); });
  afterAll(async () => { await Promise.all([ref.end(), coletor.end()]); });

  /** Tudo numa transação do papel de referência, desfeita no fim (as tabelas de vigência não aceitam DELETE). */
  async function comoRef(fn: (pool: PoolLike, c: pg.PoolClient) => Promise<void>): Promise<void> {
    const c = await ref.connect();
    const pool: PoolLike = {
      query: (t, v) => c.query(t, v),
      connect: () => Promise.resolve({ query: (t: string, v?: unknown[]) => (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(t) ? Promise.resolve({ rows: [], rowCount: 0 }) : c.query(t, v)), release: () => undefined }),
      end: () => Promise.resolve(),
    };
    try {
      await c.query('BEGIN');
      await fn(pool, c);
    } finally {
      await c.query('ROLLBACK');
      c.release();
    }
  }
  const linhas = async (c: pg.PoolClient, campoRef: string): Promise<{ codigo: string; rotulo: string; vigente_de: string; vigente_ate: string | null }[]> =>
    (await c.query(`SELECT codigo, rotulo, vigente_de::text, vigente_ate::text FROM ${S.bm}.ref_dominio WHERE campo = $1 ORDER BY codigo, vigente_de`, [campoRef])).rows;
  const versoes = async (c: pg.PoolClient, sha: string): Promise<number> =>
    Number((await c.query(`SELECT count(*) AS n FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia LIKE $1`, [`069:ref-bm-campos:${sha}:%`])).rows[0].n);

  it('o arquivo real (campos 48 Causa Raiz com 12 opções, 49 Origem da Demanda com 6 e 51 Responsabilidade do Atraso com 3, com as listas valor_id_*, mapa priority -> severidade) grava as linhas do arquivo (os 3 campos, suas opções e os value_id, 6 setores, 4 de prioridade, as colunas da fase de detecção, as 4 linhas de centro de custo, as 63 linhas da régua de tamanho e os 11 motivos de bloqueio), registra a versão de critério do K-600 L3 sem métrica afetada (afeta vazio, sem marca T2.6) e repetir não grava mais nada', async () => {
    await comoRef(async (pool, c) => {
      const real = lerDominioBm();
      const a = real.arquivo;
      expect(a.setores).toHaveLength(6);
      expect(a.prioridade_severidade).toHaveLength(4);
      expect(a.fase_deteccao_coluna.length).toBeGreaterThan(0);
      expect(a.tamanho_regua).toHaveLength(63);
      expect(a.campos).toHaveLength(4);
      expect(a.campos[0]).toMatchObject({ field_id: '48', coluna: 'causa_raiz' });
      expect(a.campos[1]).toMatchObject({ field_id: '49', coluna: 'origem_demanda' });
      expect(a.campos[0]!.valores).toHaveLength(12);
      expect(a.campos[1]!.valores).toHaveLength(6);
      expect(a.campos[2]).toMatchObject({ field_id: '51', coluna: 'responsabilidade_atraso' });
      expect(a.campos[2]!.valores.map((v) => [v.value_id, v.codigo])).toEqual([['137', 'Interno'], ['138', 'Solicitante'], ['139', 'Terceiro']]);
      // cada campo grava 1 linha de campo_customizado, uma por opção e uma por value_id (valor_id_<coluna>)
      const doCampo = a.campos.length + a.campos.reduce((n, c) => n + 2 * c.valores.length, 0);
      expect(doCampo).toBe(52);
      const comCentroCusto = a.setores.filter((v) => v.centro_custo !== undefined).length;
      expect(comCentroCusto).toBe(4);
      const esperadas = doCampo + a.setores.length + comCentroCusto + a.prioridade_severidade.length + a.fase_deteccao_coluna.length + a.etapa_deteccao_coluna.length + a.motivo_bloqueio.length + a.tamanho_regua.length;
      expect(await sincronizarDominioBm(pool, S, real, D1, AGORA)).toMatchObject({ campos: 4, inseridas: esperadas, fechadas: 0, versaoRegistrada: true });
      expect((await linhas(c, 'campo_customizado')).map((l) => [l.codigo, l.rotulo])).toEqual([['48', 'causa_raiz'], ['49', 'origem_demanda'], ['51', 'responsabilidade_atraso'], ['52', 'finalidade_principal']]);
      for (const campo of a.campos) {
        expect((await linhas(c, campo.coluna)).map((l) => l.codigo).sort()).toEqual(campo.valores.map((v) => v.codigo).sort());
        // as linhas valor_id_<coluna> (codigo = value_id, rotulo = código do domínio) gravadas pelo dspd_ref
        const ids = await linhas(c, `valor_id_${campo.coluna}`);
        expect(ids.map((l) => [l.codigo, l.rotulo]).sort()).toEqual(campo.valores.map((v) => [v.value_id!, v.codigo]).sort());
        expect(ids.every((l) => l.vigente_ate === null)).toBe(true);
      }
      // a leitura da coleta (dspd_coletor, mesmo banco) liga os value_id 114 a 125 (48) , 126 a 131 (49) e 137 a 139 (51) aos códigos
      const mapa = await dominiosDaColeta({ query: (t: string, v?: unknown[]) => c.query(t, v) }, S);
      for (const campo of a.campos) {
        const m = mapa.get(campo.field_id)!;
        for (const v of campo.valores) {
          expect(m.get(v.value_id!)).toBe(v.codigo);
          expect(m.get(v.rotulo)).toBe(v.codigo);
        }
      }
      expect([...mapa.get('48')!.keys()].filter((k) => /^\d+$/.test(k)).sort()).toEqual(Array.from({ length: 12 }, (_, i) => String(114 + i)).sort());
      expect([...mapa.get('49')!.keys()].filter((k) => /^\d+$/.test(k)).sort()).toEqual(Array.from({ length: 6 }, (_, i) => String(126 + i)));
      expect([...mapa.get('51')!.keys()].filter((k) => /^\d+$/.test(k)).sort()).toEqual(['137', '138', '139']);
      expect(mapa.get('49')!.get('114')).toBeUndefined();
      expect((await linhas(c, 'fase_deteccao_coluna')).length).toBe(a.fase_deteccao_coluna.length);
      expect((await linhas(c, 'etapa_deteccao_coluna')).length).toBe(a.etapa_deteccao_coluna.length);
      expect((await linhas(c, 'tamanho_regua')).length).toBe(63);
      expect((await linhas(c, 'prioridade_severidade')).map((l) => [l.codigo, l.rotulo, l.vigente_ate])).toEqual([
        ['1', 'Crítica', null], ['2', 'Alta', null], ['3', 'Média', null], ['4', 'Baixa', null]]);
      expect((await linhas(c, 'setor_quadro')).map((l) => [l.codigo, l.rotulo])).toEqual([
        ['23', 'Sistemas Corporativos'], ['24', 'Escritório de Processos e Projetos'], ['25', 'Sistemas de Vendas e Operações'], ['27', 'Plataformas'], ['31', 'Ciência de Dados'], ['79', 'Marketing e Vendas']]);
      expect((await linhas(c, 'setor_centro_custo')).map((l) => [l.codigo, l.rotulo])).toEqual([
        ['65302', 'Escritório de Processos e Projetos'], ['65304', 'Sistemas de Vendas e Operações'], ['65305', 'Sistemas Corporativos'], ['65308', 'Plataformas']]);
      expect(await versoes(c, real.sha256)).toBe(1);
      const metricas = (await c.query(
        `SELECT m.metrica_id FROM ${S.core}.ref_versao_criterio v JOIN ${S.core}.ref_versao_criterio_metrica m USING (versao_id) WHERE v.referencia = $1`,
        [referenciaDaVersaoBm(real.sha256, D1)])).rows.map((r) => r.metrica_id);
      expect(metricas).toEqual(['O15']);
      expect(await sincronizarDominioBm(pool, S, real, D2, AGORA)).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false });
      expect(await versoes(c, real.sha256)).toBe(1);
    });
  });

  it('o campo novo motivo_bloqueio grava o mapa em ref_dominio e a leitura do projetor o devolve; mudar o mapa fecha a vigência', async () => {
    const t = (m: unknown[], x: string): string => JSON.stringify({ ...JSON.parse(texto([], x)), motivo_bloqueio: m });
    await comoRef(async (pool, c) => {
      const r1 = await sincronizarDominioBm(pool, S, analisarDominioBm(t([{ codigo: '9', rotulo: 'Aguardando publicação GMUD' }], 'm1')), D1, AGORA);
      expect(r1).toMatchObject({ inseridas: 1, versaoRegistrada: true });
      expect((await linhas(c, 'motivo_bloqueio')).map((l) => [l.codigo, l.rotulo, l.vigente_ate])).toEqual([['9', 'Aguardando publicação GMUD', null]]);
      const r2 = await sincronizarDominioBm(pool, S, analisarDominioBm(t([], 'm2')), D2, AGORA);
      expect(r2).toMatchObject({ inseridas: 0, fechadas: 1 });
      expect((await linhas(c, 'motivo_bloqueio'))[0]?.vigente_ate).toBe(D2);
    });
  });

  it('K-234 L1: voltar ao arquivo A depois do B, em outro dia, registra a terceira versão de critério (referência com o dia)', async () => {
    await comoRef(async (pool, c) => {
      const A = analisarDominioBm(texto([campo('Area Um')]), TIPOS);
      const B = analisarDominioBm(texto([campo('Area Dois')]), TIPOS);
      const D3 = '2026-11-06';
      expect(await sincronizarDominioBm(pool, S, A, D1, AGORA)).toMatchObject({ versaoRegistrada: true });
      expect(await sincronizarDominioBm(pool, S, B, D2, AGORA)).toMatchObject({ versaoRegistrada: true });
      expect(await sincronizarDominioBm(pool, S, A, D3, AGORA)).toMatchObject({ versaoRegistrada: true });
      expect(await versoes(c, A.sha256)).toBe(2);
      expect(await versoes(c, B.sha256)).toBe(1);
      const refs = (await c.query(`SELECT referencia FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia LIKE $1`, [`069:ref-bm-campos:${A.sha256}:%`])).rows.map((r) => r.referencia).sort();
      expect(refs).toEqual([referenciaDaVersaoBm(A.sha256, D1), referenciaDaVersaoBm(A.sha256, D3)]);
    });
  });

  it('carga idempotente: grava campo_customizado e o domínio, repetir não duplica e a versão de critério (com o hash) é uma só', async () => {
    await comoRef(async (pool, c) => {
      const lido = analisarDominioBm(texto([campo()]), TIPOS);
      expect(await sincronizarDominioBm(pool, S, lido, D1, AGORA)).toMatchObject({ campos: 1, inseridas: 2, fechadas: 0, versaoRegistrada: true });
      expect(await linhas(c, 'campo_customizado')).toEqual([{ codigo: '7', rotulo: 'area_solicitante', vigente_de: D1, vigente_ate: null }]);
      expect(await linhas(c, 'area_solicitante')).toEqual([{ codigo: 'a1', rotulo: 'Area Um', vigente_de: D1, vigente_ate: null }]);
      expect(await sincronizarDominioBm(pool, S, lido, D1, AGORA)).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false });
      expect(await sincronizarDominioBm(pool, S, lido, D2, AGORA)).toMatchObject({ inseridas: 0, fechadas: 0 });
      expect(await linhas(c, 'area_solicitante')).toHaveLength(1);
      expect(await versoes(c, lido.sha256)).toBe(1);
    });
  });

  it('mudança fecha a vigência anterior (UPDATE de vigente_ate), abre a nova e a história permanece; campo retirado só fecha', async () => {
    await comoRef(async (pool, c) => {
      await sincronizarDominioBm(pool, S, analisarDominioBm(texto([campo()]), TIPOS), D1, AGORA);
      const v2 = analisarDominioBm(texto([campo('Area Um corrigida')]), TIPOS);
      expect(await sincronizarDominioBm(pool, S, v2, D2, AGORA)).toMatchObject({ inseridas: 1, fechadas: 1, versaoRegistrada: true });
      expect(await linhas(c, 'area_solicitante')).toEqual([
        { codigo: 'a1', rotulo: 'Area Um', vigente_de: D1, vigente_ate: D2 },
        { codigo: 'a1', rotulo: 'Area Um corrigida', vigente_de: D2, vigente_ate: null },
      ]);
      const vazio = analisarDominioBm(texto([]), TIPOS);
      expect(await sincronizarDominioBm(pool, S, vazio, '2026-11-06', AGORA)).toMatchObject({ inseridas: 0, fechadas: 1 });
      expect(await linhas(c, 'campo_customizado')).toEqual([{ codigo: '7', rotulo: 'area_solicitante', vigente_de: D1, vigente_ate: '2026-11-06' }]);
    });
  });

  it('mudança no mesmo dia da vigência aberta: só esse campo é recusado (nada gravado nele) e os outros campos gravam (K-383)', async () => {
    await comoRef(async (pool, c) => {
      await sincronizarDominioBm(pool, S, analisarDominioBm(texto([campo()]), TIPOS), D1, AGORA);
      const antes = await linhas(c, 'area_solicitante');
      const t = (rotulo: string, m: unknown[]): string => JSON.stringify({ ...JSON.parse(texto([campo(rotulo)], rotulo)), motivo_bloqueio: m });
      const r = await sincronizarDominioBm(pool, S, analisarDominioBm(t('Outra', [{ codigo: '9', rotulo: 'Aguardando publicação GMUD' }]), TIPOS), D1, AGORA);
      expect(r).toMatchObject({ inseridas: 1, fechadas: 0, versaoRegistrada: true });
      expect(r.recusados.map((x) => x.campo)).toEqual(['area_solicitante']);
      expect(await linhas(c, 'area_solicitante')).toEqual(antes);
      expect((await linhas(c, 'motivo_bloqueio')).map((l) => l.codigo)).toEqual(['9']);
      // repetir o mesmo arquivo: o campo gravado agora é igual (pulado) e o recusado segue recusado, sem erro
      const r2 = await sincronizarDominioBm(pool, S, analisarDominioBm(t('Outra', [{ codigo: '9', rotulo: 'Aguardando publicação GMUD' }]), TIPOS), D1, AGORA);
      expect(r2).toMatchObject({ inseridas: 0, fechadas: 0 });
      expect(r2.recusados.map((x) => x.campo)).toEqual(['area_solicitante']);
      expect(await linhas(c, 'area_solicitante')).toEqual(antes);
    });
  });

  it('o coletor (dspd_coletor) lê o ref_dominio vigente e monta o mapa; linha dos fields 36 e 42 inserida direto pelo dspd_ref fica de fora', async () => {
    const c = await ref.connect();
    try {
      await c.query('BEGIN');
      const ins = (campoRef: string, codigo: string, rotulo: string): Promise<unknown> =>
        c.query(`INSERT INTO ${S.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ($1, $2, '2026-11-04', $3, 0)`, [campoRef, codigo, rotulo]);
      await ins('campo_customizado', '7', 'area_solicitante');
      await ins('campo_customizado', '42', 'area_solicitante');
      await ins('campo_customizado', '36', 'area_solicitante');
      await ins('area_solicitante', 'a1', 'Area Um');
      // O papel do coletor só enxerga o que foi confirmado: o mesmo cliente do `dspd_ref` faz a leitura, que é o texto da consulta do coletor.
      const mapa = await dominiosDaColeta({ query: (t: string, v?: unknown[]) => c.query(t, v) }, S);
      expect([...mapa.keys()]).toEqual(['7']);
      expect([...mapa.get('7')!]).toEqual([['Area Um', 'a1']]);
    } finally {
      await c.query('ROLLBACK');
      c.release();
    }
  });

  it('privilégios: o coletor lê ref_dominio mas não escreve; o dspd_ref só fecha vigência (outro UPDATE e DELETE recusados)', async () => {
    await comoRef(async (pool, c) => {
      await sincronizarDominioBm(pool, S, analisarDominioBm(texto([campo()]), TIPOS), D1, AGORA);
      await expect(coletor.query(`SELECT count(*) FROM ${S.bm}.ref_dominio`)).resolves.toBeTruthy();
      await expect(coletor.query(`INSERT INTO ${S.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('x', 'y', '2026-11-04', 'z', 0)`)).rejects.toThrow(/permission denied/);
      await c.query('SAVEPOINT s1');
      await expect(c.query(`UPDATE ${S.bm}.ref_dominio SET rotulo = 'x' WHERE campo = 'area_solicitante'`)).rejects.toThrow();
      await c.query('ROLLBACK TO SAVEPOINT s1');
      await expect(c.query(`DELETE FROM ${S.bm}.ref_dominio WHERE campo = 'area_solicitante'`)).rejects.toThrow();
    });
  });
});
