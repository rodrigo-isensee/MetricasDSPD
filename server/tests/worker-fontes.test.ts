import { afterEach, describe, expect, it, vi } from 'vitest';

// Pedido 110 (E2.112, K-422): o worker só roda as fontes de WORKER_FONTES que têm consumidor registrado; o Acelerato não publica
// coleta.concluida, então listá-lo gera um aviso na partida e ele é ignorado.
describe('entrada worker: WORKER_FONTES', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    vi.doUnmock('pino');
    vi.doUnmock('../src/plataforma/config.js');
    vi.doUnmock('../src/plataforma/db/pool.js');
    vi.doUnmock('../src/plataforma/worker.js');
    vi.doUnmock('../src/modulos/operacao/index.js');
  });

  async function partir(fontesCfg: string[]) {
    const warn = vi.fn();
    const criarWorker = vi.fn(() => ({ rodar: () => Promise.resolve() }));
    const tipos = (f: string) => (f === 'businessmap' ? ['coleta.concluida'] : []);
    vi.doMock('pino', () => ({ pino: () => ({ warn, info: vi.fn(), error: vi.fn() }) }));
    vi.doMock('../src/plataforma/config.js', () => ({
      carregarConfigWorker: () => ({
        LOG_LEVEL: 'silent',
        PG_COLETOR_URL: 'postgres://segredo@host/db',
        WORKER_FONTES: fontesCfg,
        WORKER_INTERVALO_MS: 1000,
        DSPD_SCHEMA_PREFIXO: 'teste',
      }),
    }));
    vi.doMock('../src/plataforma/db/pool.js', () => ({ criarPool: () => ({ end: () => Promise.resolve() }) }));
    vi.doMock('../src/plataforma/worker.js', () => ({ criarWorker, dormir: vi.fn() }));
    vi.doMock('../src/modulos/operacao/index.js', () => ({ consumidoresBusinessMap: () => ({ tipos }) }));
    await import('../src/entradas/worker.js');
    return { warn, criarWorker };
  }

  it('businessmap,acelerato: o worker recebe só businessmap e sai um warn citando acelerato', async () => {
    const { warn, criarWorker } = await partir(['businessmap', 'acelerato']);
    const deps = (criarWorker.mock.calls[0] as unknown as [{ fontes: string[] }])[0];
    expect(deps.fontes).toEqual(['businessmap']);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toEqual({ fonte: 'acelerato' });
    expect(String(warn.mock.calls[0]?.[1])).toContain('acelerato');
  });

  it('só businessmap: nenhum aviso', async () => {
    const { warn, criarWorker } = await partir(['businessmap']);
    const deps = (criarWorker.mock.calls[0] as unknown as [{ fontes: string[] }])[0];
    expect(deps.fontes).toEqual(['businessmap']);
    expect(warn).not.toHaveBeenCalled();
  });
});
