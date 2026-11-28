import { gerarBaseMock } from '@metricas-dspd/mock';
import { slug } from '@metricas-dspd/metricas';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { semear } from '../src/plataforma/db/seed.js';
import { poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);
const AGORA = new Date('2026-10-10T15:00:00Z');
const SETOR_A = 'Sistemas Corporativos', SETOR_B = 'Plataformas';

/** K-866 (pedido 116, B3b): o setor da Sustentação pela rota, ponta a ponta no PostgreSQL, lido pelo papel `dspd_api`. */
d('rota da Sustentação com setor contra PostgreSQL (K-866)', () => {
  const base = gerarBaseMock({ escala: 0.3 });
  const p = prefixoDeTeste();
  const E = montarEsquemas(p);
  let mig: pg.Pool, api: pg.Pool;
  let app: Awaited<ReturnType<typeof buildApp>>;
  let equipes: string[] = [], daA: string[] = [], daB: string[] = [];
  const consultas: string[] = [];

  const get = (rota: string) => app.inject(`/api/v1/metricas/${rota}`);
  const nS3 = async (qs: string): Promise<number> => {
    const r = await get(`S3?periodo=12m${qs}`);
    expect(r.statusCode, qs).toBe(200);
    return r.json().base.n as number;
  };

  beforeAll(async () => {
    mig = poolDe();
    await migrar(url!, { prefixo: p });
    await semear(mig, base, E);
    equipes = [...new Set(base.ac.chamados.map((c) => c.equipe))].sort();
    expect(equipes.length).toBeGreaterThanOrEqual(2);
    // Cada equipe do Acelerato recebe um setor (metade em cada); `setor_equipe` casa com `equipe` pelo codigo, os dois vigentes.
    const metade = Math.ceil(equipes.length / 2);
    daA = equipes.slice(0, metade); daB = equipes.slice(metade);
    for (const [i, e] of equipes.entries()) {
      await mig.query(`INSERT INTO ${E.ac}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('equipe', $1, '2020-01-01', $2, $3)`, [slug(e), e, i]);
      await mig.query(`INSERT INTO ${E.ac}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('setor_equipe', $1, '2020-01-01', $2, $3)`, [slug(e), daA.includes(e) ? SETOR_A : SETOR_B, i]);
    }
    api = poolDe('dspd_api');
    const original = api.query.bind(api) as (...a: unknown[]) => unknown;
    vi.spyOn(api, 'query').mockImplementation(((...a: unknown[]) => {
      const t = a[0];
      consultas.push(typeof t === 'string' ? t : String((t as { text?: string }).text ?? ''));
      return original(...a);
    }) as never);
    app = await buildApp({ modoMock: true, db: api, S: E, agora: () => AGORA, nivelLog: 'silent' });
  }, 120_000);
  afterAll(async () => {
    vi.restoreAllMocks();
    for (const s of [E.bm, E.ac, E.core]) await mig.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await api.end();
    await mig.end();
  });

  it('setor ausente (ou vazio) é igual a sem filtro, e a base tem chamados nas duas metades', async () => {
    const todos = await nS3('');
    expect(todos).toBeGreaterThan(0);
    expect(await nS3('&setor=')).toBe(todos);
    expect(daA.length).toBeGreaterThan(0);
    expect(daB.length).toBeGreaterThan(0);
  });

  it('um setor conta só as equipes dele, e os dois setores somam o todos', async () => {
    const todos = await nS3('');
    const a = await nS3(`&setor=${slug(SETOR_A)}`);
    const b = await nS3(`&setor=${slug(SETOR_B)}`);
    const porEquipes = async (es: string[]): Promise<number> => nS3(`&equipe=${es.map(slug).join(',')}`);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(0);
    expect(a).toBe(await porEquipes(daA));
    expect(b).toBe(await porEquipes(daB));
    expect(a + b).toBe(todos);
    expect(await nS3(`&setor=${slug(SETOR_A)},${slug(SETOR_B)}`)).toBe(todos);
  });

  it('setor desconhecido dá zero', async () => {
    expect(await nS3('&setor=inexistente')).toBe(0);
  });

  it('51 setores dão 400 em S3 e na tendência (50 passam)', async () => {
    const lista = (n: number): string => Array.from({ length: n }, (_, i) => `setor-${i}`).join(',');
    for (const rota of ['S3', 'TENDENCIA_SUST']) {
      const r = await get(`${rota}?setor=${lista(51)}`);
      expect(r.statusCode, rota).toBe(400);
      expect(r.json().error.code).toBe('VALIDATION_ERROR');
      expect((await get(`${rota}?setor=${lista(50)}`)).statusCode, `${rota} com 50`).toBe(200);
    }
  });

  it('nenhuma consulta junta dspd_bm com dspd_ac', async () => {
    await get(`S3?periodo=12m&setor=${slug(SETOR_A)}`);
    await get(`TENDENCIA_SUST?setor=${slug(SETOR_A)}`);
    expect(consultas.length).toBeGreaterThan(0);
    expect(consultas.some((t) => t.includes(E.ac))).toBe(true);
    for (const t of consultas) expect(t.includes(E.bm) && t.includes(E.ac), t.slice(0, 120)).toBe(false);
  });
});
