import { afterEach, describe, expect, it, vi } from 'vitest';

// F4 (lote 3, seção 3.4): `coleta ac` instala os sinais e projeta sob a trava da fonte, numa chamada própria depois do coletor.
let ocupada = false;

afterEach(() => {
  process.exitCode = undefined;
  ocupada = false;
  vi.restoreAllMocks();
  vi.resetModules();
  for (const m of ['plataforma/config.js', 'plataforma/db/pool.js', 'plataforma/db/trava.js', 'plataforma/job.js', 'modulos/acelerato/index.js']) vi.doUnmock(`../src/${m}`);
});

async function rodar(estado: 'ok' | 'em-uso') {
  const end = vi.fn(() => Promise.resolve());
  const projetarAcelerato = vi.fn(() => Promise.resolve({ chamados: 1 }));
  const coletarAcelerato = vi.fn(() => Promise.resolve(estado === 'ok' ? { estado, foraOrganizacoes: 0 } : { estado }));
  const instalarSinais = vi.fn(() => new AbortController().signal);
  const travas: string[] = [];
  vi.doMock('../src/plataforma/db/pool.js', () => ({ criarPool: () => ({ end }) }));
  vi.doMock('../src/plataforma/job.js', () => ({ CODIGO: { OK: 0, USO: 2, PARCIAL: 3 }, instalarSinais }));
  vi.doMock('../src/plataforma/db/trava.js', () => ({
    comTravaDaFonte: async (_p: unknown, fonte: string, fn: () => Promise<unknown>) => {
      travas.push(fonte);
      return ocupada ? { executou: false } : { executou: true, valor: await fn() };
    },
  }));
  vi.doMock('../src/modulos/acelerato/index.js', () => ({
    carregarConfigColetaAcelerato: () => ({ worker: { DSPD_SCHEMA_PREFIXO: 't', LOG_LEVEL: 'silent', PG_COLETOR_URL: 'postgres://x@h/d' }, config: { tlsSha256: 'a' } }),
    prepararTlsDaConfig: () => ({}),
    ErroColeta: class extends Error {},
    coletarAcelerato,
    projetarAcelerato,
  }));
  vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
  const argv = process.argv;
  process.argv = [argv[0]!, 'coleta.ts', 'ac'];
  try {
    await import('../src/entradas/coleta.js');
  } finally {
    process.argv = argv;
  }
  return { end, projetarAcelerato, instalarSinais, travas };
}

describe('entrada coleta ac: sinais e trava da projeção', () => {
  it('sem concorrência: instala os sinais, projeta sob a trava da fonte e sai 0', async () => {
    const r = await rodar('ok');
    expect(r.instalarSinais).toHaveBeenCalledWith('coleta-ac', expect.any(Function));
    expect(r.travas).toEqual(['acelerato']);
    expect(r.projetarAcelerato).toHaveBeenCalledOnce();
    expect(process.exitCode).toBe(0);
    expect(r.end).toHaveBeenCalledOnce();
  });

  it('reprojeção em curso (trava ocupada): não projeta e sai 3', async () => {
    ocupada = true;
    const r = await rodar('ok');
    expect(r.projetarAcelerato).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(3);
  });

  it('coletor com a trava ocupada (em-uso): nem tenta a trava da projeção e sai 3', async () => {
    const r = await rodar('em-uso');
    expect(r.travas).toEqual([]);
    expect(r.projetarAcelerato).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(3);
  });
});
