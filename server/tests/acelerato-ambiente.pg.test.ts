import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { coletarAcelerato, type AmbienteColeta } from '../src/modulos/acelerato/index.js';
import { analisarDominio, referenciaDaVersao, sincronizarDominio } from '../src/modulos/referencia/dominio-acelerato.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { CONFIG, LISTAS_BANCO, TLS, criarMysqlFalso, linha } from './acelerato-duble.js';
import { poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

/** K-593 L3 (T3, T4, T7, T8) contra PostgreSQL real: o filtro de `ultimoSucesso` sobre `parametros->'reconhecimento'->>'modo'` (jsonb) e o registro do reconhecimento. */
d('K-593: DSPD_AMBIENTE contra PostgreSQL (ac:ref-sync muda a lista; produção trava, homologação reconhece)', () => {
  const P = prefixoDeTeste(), E = montarEsquemas(P);
  let dono: pg.Pool, coletor: pg.Pool, ref: pg.Pool;
  let relogio = new Date('2026-11-05T10:00:00Z');
  const mysql = criarMysqlFalso([linha({ ticket_key: 93 })]);
  const avisos: { obj: Record<string, unknown>; msg: string }[] = [];
  const coletar = (ambiente?: AmbienteColeta, reconhecerMudanca = false) => {
    relogio = new Date(relogio.getTime() + 3_600_000);
    return coletarAcelerato({
      pool: coletor, config: CONFIG, tls: TLS, S: E, agora: () => relogio, log: { info: () => undefined, error: () => undefined, warn: (obj, msg) => avisos.push({ obj, msg }) },
      cliente: { conectar: mysql.conectar }, dormir: () => Promise.resolve(), reconhecerMudanca, ...(ambiente ? { ambiente } : {}),
    }, 'incremental');
  };
  const prioridade = LISTAS_BANCO.find((l) => l.campo === 'prioridade')!;
  const arquivo = (extra: string, ref_: string) => analisarDominio(JSON.stringify({
    versao: 1, versao_criterio: { dominio: 'acelerato', descricao: `Teste K-593 ${ref_}`, motivo: 'Teste do K-593', referencia: ref_ },
    schema: 'dspd_ac', tabela: 'ref_dominio', regra: 'teste', dominios: { prioridade: [{ codigo: prioridade.codigo, rotulo: prioridade.rotulo }, { codigo: extra, rotulo: extra }] },
  }));
  const contagem = async (tabela: string): Promise<number> => Number((await dono.query(`SELECT count(*) AS n FROM ${E.ac}.${tabela}`)).rows[0].n);
  const ultimaLinha = async () => (await dono.query(`SELECT status, tarefa, parametros FROM ${E.ac}.ctl_coleta ORDER BY coleta_id DESC LIMIT 1`)).rows[0];
  const versoes = async (sha: string, dia: string): Promise<number> =>
    Number((await dono.query(`SELECT count(*) AS n FROM ${E.core}.ref_versao_criterio WHERE dominio = 'acelerato' AND referencia = $1`, [referenciaDaVersao(sha, dia)])).rows[0].n);

  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 2 });
    ref = criarPool(urlDoPapel(url!, 'dspd_ref', process.env.DSPD_PWD_REF ?? 'ref_dev'), { max: 2 });
    for (const [i, l] of LISTAS_BANCO.entries())
      await dono.query(`INSERT INTO ${E.ac}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ($1, $2, '2026-01-01', $3, $4)`, [l.campo, l.codigo, l.rotulo, i]);
  }, 120_000);
  afterAll(async () => {
    await Promise.all([coletor.end(), ref.end()]);
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('T3 produção: a lista muda pelo ac:ref-sync e a coleta (sem a variável e com producao) recusa, grava falha e não toca o staging', async () => {
    expect((await coletar()).estado).toBe('ok');
    const lido = arquivo('Critica', 'k593-1');
    expect(await sincronizarDominio(ref, E, lido, '2026-11-05', relogio)).toMatchObject({ versaoRegistrada: true });
    const [chamados, etapas] = [await contagem('stg_chamado'), await contagem('stg_etapa')];
    for (const amb of [undefined, 'producao' as const]) {
      await expect(coletar(amb)).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
      expect(await ultimaLinha()).toMatchObject({ status: 'falha' });
    }
    expect([await contagem('stg_chamado'), await contagem('stg_etapa')]).toEqual([chamados, etapas]);
  }, 60_000);

  it('T4 homologação: mesmo cenário, sucesso com reconhecimento automático gravado em jsonb, sem falha nova, staging só acrescenta, versão de critério com data presente e aviso sem hash', async () => {
    const falhasAntes = Number((await dono.query(`SELECT count(*) AS n FROM ${E.ac}.ctl_coleta WHERE status = 'falha'`)).rows[0].n);
    const chamadosAntes = await contagem('stg_chamado');
    const antigas = (await dono.query(`SELECT stg_sk FROM ${E.ac}.stg_chamado ORDER BY stg_sk`)).rows.map((r) => r.stg_sk);
    expect((await coletar('homologacao')).estado).toBe('ok');
    const u = await ultimaLinha();
    expect(u).toMatchObject({ status: 'sucesso' });
    expect(u.parametros.reconhecimento).toEqual({ modo: 'automatico-homologacao', chaves: ['vocabulario_sha256'] });
    expect(Number((await dono.query(`SELECT count(*) AS n FROM ${E.ac}.ctl_coleta WHERE status = 'falha'`)).rows[0].n)).toBe(falhasAntes);
    expect(await versoes(arquivo('Critica', 'k593-1').sha256, '2026-11-05')).toBe(1);
    expect(await contagem('stg_chamado')).toBeGreaterThanOrEqual(chamadosAntes);
    const depois = (await dono.query(`SELECT stg_sk FROM ${E.ac}.stg_chamado ORDER BY stg_sk`)).rows.map((r) => r.stg_sk);
    expect(depois.slice(0, antigas.length)).toEqual(antigas);
    expect(avisos.at(-1)).toEqual({ obj: { ambiente: 'homologacao', chaves: ['vocabulario_sha256'] }, msg: 'mudança de critério reconhecida automaticamente (homologação)' });
    expect(JSON.stringify(avisos)).not.toMatch(/[0-9a-f]{64}/);
  }, 60_000);

  it('T7 base compartilhada: com o sucesso automático da homologação como última linha, a produção volta a recusar (o filtro roda no SQL real)', async () => {
    await expect(coletar('producao')).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
    await expect(coletar()).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
    expect((await coletar('homologacao')).estado).toBe('ok'); // a homologação segue, pois a própria linha dela é a base
    // A1: segunda coleta da homologação, sem mudança: sem reconhecimento, mas a linha leva ambiente (jsonb) e a produção segue recusando (filtro por parametros.ambiente no SQL real)
    const u = await ultimaLinha();
    expect(u).toMatchObject({ status: 'sucesso' });
    expect(u.parametros.ambiente).toBe('homologacao');
    expect(u.parametros.reconhecimento).toBeUndefined();
    for (const amb of ['producao' as const, undefined])
      await expect(coletar(amb)).rejects.toMatchObject({ codigo: 'parametros-mudaram', coluna: 'vocabulario_sha256' });
  }, 60_000);

  it('T8 produção com --reconhecer-mudanca: segue, modo pessoa, e a linha passa a valer como base da produção', async () => {
    expect((await coletar('producao', true)).estado).toBe('ok');
    expect((await ultimaLinha()).parametros.reconhecimento).toEqual({ modo: 'pessoa', chaves: ['vocabulario_sha256'] });
    expect((await coletar('producao')).estado).toBe('ok');
  }, 60_000);
});
