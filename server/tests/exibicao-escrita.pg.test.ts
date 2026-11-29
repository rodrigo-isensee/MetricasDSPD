import { CATALOGO_CARTOES, marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { inserirVersao } from '../src/modulos/exibicao/index.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';

// Pedidos 117 e 122, B3b-2 (E1.101; CA-S7, S6): `PUT /api/v1/exibicao` contra o PostgreSQL local, com o papel real da API (`dspd_api`), que lê e grava (INSERT só de `conteudo` e `revisao_base`; decisão do dono de 10:26, sem papel nem código de edição novos). A corrida de
// duas gravações com a mesma revisão é de verdade (duas conexões, duas transações). Schemas próprios, derrubados no fim.
const d = describe.skipIf(!url);
const T = 'pref_exibicao_versao';
const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!;
const nucleo2 = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo' && c.painel === nucleo.painel && c.id !== nucleo.id)!;
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar' && c.painel === nucleo.painel)!;

d('B3b-2: PUT /exibicao contra o PostgreSQL', () => {
  const prefixo = prefixoDeTeste();
  const S = montarEsquemas(prefixo);
  let dono: pg.Pool, api: pg.Pool;
  let app: Awaited<ReturnType<typeof buildApp>>;
  const linhas = async () => (await dono.query<{ versao_id: string; revisao_base: string; origem: string; conteudo: unknown }>(
    `SELECT versao_id, revisao_base, origem, conteudo FROM ${S.core}.${T} ORDER BY versao_id`)).rows;
  const put = (revisao: number, paineis: object) => app.inject({
    method: 'PUT', url: '/api/v1/exibicao', payload: JSON.stringify({ revisao, paineis }), headers: { 'content-type': 'application/json' },
  });
  const limpar = async (): Promise<void> => {
    await dono.query(`ALTER TABLE ${S.core}.${T} DISABLE TRIGGER USER`);
    await dono.query(`DELETE FROM ${S.core}.${T}`);
    await dono.query(`ALTER TABLE ${S.core}.${T} ENABLE TRIGGER USER`);
  };
  const desabilitar = (...ids: string[]) => ({ [nucleo.painel]: { lugar: {}, desabilitar: ids } });

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe(); api = poolDe('dspd_api');
    app = await buildApp({
      db: api as unknown as PoolLike, S, agora: () => new Date(), modoMock: true, nivelLog: 'silent',
      exibicao: { pool: api as unknown as PoolLike },
    });
  }, 120_000);
  beforeEach(limpar);
  afterAll(async () => {
    await limpar();
    for (const e of [S.bm, S.ac, S.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await Promise.all([dono, api].map((p) => p.end()));
  });

  it('grava pelo papel dspd_api (origem padrão tela, base 0) e o GET pela API lê a versão nova, com revisão e data das colunas', async () => {
    const r = await put(0, { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: [nucleo.id] } });
    expect(r.statusCode).toBe(200);
    expect(marcacaoExibicaoSchema.safeParse(r.json()).success).toBe(true);
    const gravadas = await linhas();
    expect(gravadas).toHaveLength(1);
    expect(gravadas[0]).toMatchObject({ revisao_base: '0', origem: 'tela', conteudo: { versao: 2, paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: [nucleo.id] } } } });
    expect(r.json().revisao).toBe(Number(gravadas[0]!.versao_id));
    const lida = await app.inject('/api/v1/exibicao');
    expect(lida.json()).toEqual(r.json());
  });

  it('CA-S7: duas gravações simultâneas com a mesma revisão: uma 200 e uma 409, e uma linha nova só (várias rodadas)', async () => {
    for (let rodada = 0; rodada < 6; rodada++) {
      const base = (await linhas()).length === 0 ? 0 : Number((await linhas()).at(-1)!.versao_id);
      const antes = (await linhas()).length;
      const [a, b] = await Promise.all([
        put(base, desabilitar(rodada % 2 === 0 ? nucleo.id : nucleo2.id)),
        put(base, desabilitar(rodada % 2 === 0 ? nucleo2.id : nucleo.id, compl.id)),
      ]);
      expect([a.statusCode, b.statusCode].sort(), `rodada ${rodada}`).toEqual([200, 409]);
      expect(await linhas(), `rodada ${rodada}`).toHaveLength(antes + 1);
    }
  });

  it('base velha dá 409 sem linha nova; base que não existe também; a cadeia fica linear (revisao_base única)', async () => {
    expect((await put(0, desabilitar(nucleo.id))).statusCode).toBe(200);
    const primeira = Number((await linhas())[0]!.versao_id);
    expect((await put(0, desabilitar(nucleo2.id))).statusCode).toBe(409);
    expect((await put(primeira + 100, desabilitar(nucleo2.id))).statusCode).toBe(409);
    expect((await put(primeira, desabilitar(nucleo2.id))).statusCode).toBe(200);
    expect((await linhas()).map((l) => Number(l.revisao_base))).toEqual([0, primeira]);
  });

  it('o INSERT em si: base que não é a vigente não grava (WHERE), base já usada não grava (ON CONFLICT) e nenhum erro sobe', async () => {
    expect(await inserirVersao(api as unknown as PoolLike, { versao: 2, paineis: {} }, 7, S)).toBeNull();
    expect(await linhas()).toHaveLength(0);
    const ok = await inserirVersao(api as unknown as PoolLike, { versao: 2, paineis: {} }, 0, S);
    expect(ok).not.toBeNull();
    expect(await inserirVersao(api as unknown as PoolLike, { versao: 2, paineis: {} }, 0, S)).toBeNull();
    expect(await linhas()).toHaveLength(1);
  });

  it('corpo igual à vigente não cria versão; desfazer é gravar a anterior de novo (nova versão, mesma marcação)', async () => {
    const m = desabilitar(nucleo.id);
    const a = await put(0, m);
    const igual = await put(a.json().revisao, m);
    expect(igual.statusCode).toBe(200);
    expect(igual.json()).toEqual(a.json());
    expect(await linhas()).toHaveLength(1);
    const b = await put(a.json().revisao, {});
    expect(b.statusCode).toBe(200);
    const c = await put(b.json().revisao, m);
    expect(c.statusCode).toBe(200);
    expect(c.json().paineis).toEqual(a.json().paineis);
    expect(await linhas()).toHaveLength(3);
  });

  it('A1 do B3a: vigente com conteúdo inválido ou de versão 3 lê com a revisão da coluna e o PUT sobre ela grava', async () => {
    await dono.query(`INSERT INTO ${S.core}.${T} (revisao_base, conteudo) VALUES (0, $1)`, [JSON.stringify({ versao: 3, paineis: { x: 1 } })]);
    const lida = (await app.inject('/api/v1/exibicao')).json();
    expect(lida.revisao).toBeGreaterThan(0);
    expect(lida.paineis).toEqual({});
    expect((await put(0, desabilitar(nucleo.id))).statusCode).toBe(409);
    const ok = await put(lida.revisao, desabilitar(nucleo.id));
    expect(ok.statusCode).toBe(200);
    expect(ok.json().revisao).toBeGreaterThan(lida.revisao);
  });

  it('sem a escrita injetada o PUT não existe (404); corpo fora do contrato dá 400; nenhum dos dois grava', async () => {
    const semEscrita = await buildApp({ db: api as unknown as PoolLike, S, agora: () => new Date(), modoMock: true, nivelLog: 'silent' });
    const r = await semEscrita.inject({ method: 'PUT', url: '/api/v1/exibicao', payload: JSON.stringify({ revisao: 0, paineis: {} }), headers: { 'content-type': 'application/json' } });
    expect(r.statusCode).toBe(404);
    const ruim = await put(0, { fantasma: { lugar: {} } });
    expect(ruim.statusCode).toBe(400);
    expect(await linhas()).toHaveLength(0);
  });
});
