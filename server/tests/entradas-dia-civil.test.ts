import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hojeEmBrasilia } from '../src/plataforma/data.js';
import { hojeEmBrasilia as reexportada } from '../src/plataforma/db/trava-down.js';

// F6 do lote 3 (E2.100): a data padrão das entradas ref-sync-* e criterios-* é o dia civil de Brasília, igual com qualquer `TZ` do processo.
// Cada módulo de apoio vira um dublê que só registra as datas AAAA-MM-DD recebidas; nenhuma entrada toca banco, arquivo nem rede.
const { datas, dubles } = vi.hoisted(() => {
  const datas: string[] = [];
  const dubles = (): Record<string, unknown> =>
    new Proxy({} as Record<string, unknown>, {
      get: (_alvo, nome) => {
        if (nome === 'then') return undefined;
        if (nome === 'dataCivilValida') return () => true;
        if (typeof nome === 'string' && nome.startsWith('Erro')) return class extends Error {};
        return (...args: unknown[]) => {
          for (const a of args) if (typeof a === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a)) datas.push(a);
          return { PG_REF_URL: 'x', PG_MIGRADOR_URL: 'x', LOG_LEVEL: 'silent', DSPD_SCHEMA_PREFIXO: '', end: async () => undefined };
        };
      },
      has: () => true,
    });
  return { datas, dubles };
});

vi.mock('pino', () => ({ pino: () => ({ warn: () => undefined }) }));
vi.mock('../src/plataforma/config.js', dubles);
vi.mock('../src/plataforma/categoria-erro.js', dubles);
vi.mock('../src/plataforma/db/pool.js', dubles);
vi.mock('../src/plataforma/db/esquemas.js', dubles);
vi.mock('../src/plataforma/log.js', dubles);
vi.mock('../src/modulos/referencia/index.js', dubles);
vi.mock('../src/modulos/businessmap/index.js', dubles);

// Caminho literal em cada import(): o lint de fronteira recusa o import() calculado também nos testes (K-822).
const ENTRADAS: Record<string, () => Promise<unknown>> = {
  'ref-sync-businessmap': () => import('../src/entradas/ref-sync-businessmap.ts'),
  'ref-sync-ac': () => import('../src/entradas/ref-sync-ac.ts'),
  'ref-sync-calendario': () => import('../src/entradas/ref-sync-calendario.ts'),
  'ref-sync-apontamento': () => import('../src/entradas/ref-sync-apontamento.ts'),
  'ref-sync-sle': () => import('../src/entradas/ref-sync-sle.ts'),
  'criterios-ac': () => import('../src/entradas/criterios-ac.ts'),
  'criterios-apontamento': () => import('../src/entradas/criterios-apontamento.ts'),
  'criterios-classe-servico': () => import('../src/entradas/criterios-classe-servico.ts'),
  'criterios-limite-o1': () => import('../src/entradas/criterios-limite-o1.ts'),
};

describe('entradas: data padrão é o dia civil de Brasília (F6)', () => {
  const tzOriginal = process.env.TZ;
  const argvOriginal = process.argv;

  beforeEach(() => {
    datas.length = 0;
    vi.resetModules();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-18T02:30:00Z'));
    vi.spyOn(process, 'loadEnvFile').mockImplementation(() => undefined);
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    process.argv = argvOriginal.slice(0, 2);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    process.argv = argvOriginal;
    if (tzOriginal === undefined) delete process.env.TZ;
    else process.env.TZ = tzOriginal;
  });

  for (const tz of ['UTC', 'America/Sao_Paulo', 'Pacific/Kiritimati']) {
    for (const [entrada, importar] of Object.entries(ENTRADAS)) {
      it(`${entrada} com TZ=${tz}, às 02:30 UTC, usa o dia anterior ao do UTC`, async () => {
        process.env.TZ = tz;
        await importar();
        expect(datas.length).toBeGreaterThan(0);
        expect(new Set(datas)).toEqual(new Set(['2026-11-17']));
      });
    }
  }
});

describe('hojeEmBrasilia', () => {
  it('é a data de Date.now() menos 3 horas em todo instante de 2019 a 2026 (a troca não muda vigência alguma)', () => {
    const passo = 37 * 60_000 + 11_000; // passo que não casa com a hora cheia: varre minutos e segundos diferentes
    const ini = Date.UTC(2019, 1, 18); // o último horário de verão (-02:00) terminou em 17/02/2019
    const fim = Date.UTC(2027, 0, 1);
    for (let t = ini; t < fim; t += passo * 97) {
      expect(hojeEmBrasilia(new Date(t))).toBe(new Date(t - 3 * 3_600_000).toISOString().slice(0, 10));
    }
    for (const t of ['2019-12-31T02:59:59Z', '2019-12-31T03:00:00Z', '2026-03-01T02:59:59Z', '2026-03-01T03:00:00Z', '2020-02-29T23:59:59Z']) {
      expect(hojeEmBrasilia(new Date(t))).toBe(new Date(Date.parse(t) - 3 * 3_600_000).toISOString().slice(0, 10));
    }
  });

  it('a reexportação de trava-down é a mesma função', () => {
    expect(reexportada).toBe(hojeEmBrasilia);
  });
});
