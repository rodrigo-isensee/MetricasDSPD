import { spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ambienteFilhoComTmp } from './ajuda-cli-filho.js';
import { descarregarApm, type AgenteFlush } from '../src/plataforma/apm.js';
import { CODIGO, arquivoDaEntrada, comandoDoFilho, entradaExiste, esperarFilho, executarEntrada, instalarSinais, passosPresentes } from '../src/plataforma/job.js';

const costura = (): string[] => ['--import', 'tsx', 'tests/fixtures/job-sinal.ts'];
const rodar = (args: string[], sinal?: AbortSignal, tetoMs?: number): Promise<number> => executarEntrada('fixture', args, sinal, tetoMs, costura);
const dir = mkdtempSync(join(tmpdir(), 'job-'));
const esperar = async (cond: () => boolean, prazoMs = 30_000): Promise<void> => {
  const fim = Date.now() + prazoMs;
  while (!cond()) {
    if (Date.now() > fim) throw new Error('prazo estourado');
    await new Promise((r) => setTimeout(r, 50));
  }
};
const nuncaAgente: AgenteFlush = { flush: () => undefined };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('CODIGO e comando do filho', () => {
  it('constantes do contrato e comando num lugar só', () => {
    expect(CODIGO).toEqual({ OK: 0, ERRO: 1, USO: 2, PARCIAL: 3, RECUSA: 4, SIGTERM: 143 });
    expect(comandoDoFilho('x', false)).toEqual(['--import', 'tsx', 'src/entradas/x.ts']);
    expect(comandoDoFilho('x', true)).toEqual(['dist/entradas/x.js']);
    expect(comandoDoFilho('x')).toEqual(['--import', 'tsx', 'src/entradas/x.ts']);
  });
  it('nome da entrada só com minúsculas, dígitos e hífen', async () => {
    expect(comandoDoFilho('ref-sync-2', false)[2]).toBe('src/entradas/ref-sync-2.ts');
    expect(comandoDoFilho('ref-sync-2', true)[0]).toBe('dist/entradas/ref-sync-2.js');
    for (const ruim of ['../x', 'a/b', 'A', 'x.y', '', 'a b']) for (const modo of [false, true]) expect(() => comandoDoFilho(ruim, modo)).toThrow(/inválido/);
    await expect(executarEntrada('../x')).rejects.toThrow(/inválido/);
  });
});

describe('arquivo da entrada e passos opcionais do preparo', () => {
  it('arquivo nos dois modos, com a mesma validação do nome', () => {
    expect(arquivoDaEntrada('x', true)).toBe('dist/entradas/x.js');
    expect(arquivoDaEntrada('x', false)).toBe('src/entradas/x.ts');
    for (const ruim of ['../x', 'A', '']) for (const modo of [false, true]) expect(() => arquivoDaEntrada(ruim, modo)).toThrow(/inválido/);
  });
  it('entradaExiste olha o arquivo do modo: a imagem compilada só tem dist', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'entrada-'));
    mkdirSync(join(raiz, 'dist/entradas'), { recursive: true });
    writeFileSync(join(raiz, 'dist/entradas/so-dist.js'), '');
    expect(entradaExiste('so-dist', true, `${raiz}/`)).toBe(true);
    expect(entradaExiste('so-dist', false, `${raiz}/`)).toBe(false);
    expect(entradaExiste('ausente', true, `${raiz}/`)).toBe(false);
  });
  it('passo opcional sem arquivo sai; com arquivo fica; o obrigatório fica sempre (a guarda)', () => {
    const passos = [{ entrada: 'a' }, { entrada: 'b', opcional: true }, { entrada: 'c', opcional: true }];
    expect(passosPresentes(passos, (e) => e === 'b').map((p) => p.entrada)).toEqual(['a', 'b']);
    expect(passosPresentes(passos, () => false).map((p) => p.entrada)).toEqual(['a']);
    expect(passosPresentes(passos, () => true)).toHaveLength(3);
  });
  it('o passo opcional real do preparo existe em src (desenvolvimento)', () => {
    expect(entradaExiste('reprojetar-escala-ac', false)).toBe(true);
  });
  it('passosPresentes sem verificador usa o disco: o opcional com arquivo fica, o sem arquivo sai', () => {
    const passos = [{ entrada: 'reprojetar-escala-ac', opcional: true }, { entrada: 'entrada-que-nao-existe', opcional: true }, { entrada: 'obrigatoria' }];
    expect(passosPresentes(passos).map((p) => p.entrada)).toEqual(['reprojetar-escala-ac', 'obrigatoria']);
  });
});

describe('descarregarApm', () => {
  it('sem ELASTIC_APM_SERVER_URL não importa o pacote', async () => {
    const carregar = vi.fn();
    expect(await descarregarApm({}, carregar)).toBe(false);
    expect(carregar).not.toHaveBeenCalled();
  });
  it('com agente falso chama flush uma vez', async () => {
    const flush = vi.fn((cb: (e?: Error | null) => void) => cb());
    expect(await descarregarApm({ ELASTIC_APM_SERVER_URL: 'http://x' }, async () => ({ default: { flush } }))).toBe(true);
    expect(flush).toHaveBeenCalledOnce();
  });
  it('flush que passa do teto devolve false sem passar de 2 s', async () => {
    const t0 = Date.now();
    expect(await descarregarApm({ ELASTIC_APM_SERVER_URL: 'http://x' }, async () => ({ default: nuncaAgente }), 100)).toBe(false);
    expect(Date.now() - t0).toBeLessThan(2000);
  });
  it('erro no flush ou no carregamento devolve false e não lança', async () => {
    const env = { ELASTIC_APM_SERVER_URL: 'http://x' };
    expect(await descarregarApm(env, async () => ({ default: { flush: (cb) => cb(new Error('x')) } }))).toBe(false);
    expect(await descarregarApm(env, async () => { throw new Error('x'); })).toBe(false);
  });
  it('sem argumentos usa o ambiente do processo (sem URL: false)', async () => {
    vi.stubEnv('ELASTIC_APM_SERVER_URL', '');
    expect(await descarregarApm()).toBe(false);
  });
  it('carregador padrão: com URL falsa importa o pacote e o flush não passa do teto', async () => {
    vi.stubEnv('ELASTIC_APM_SERVER_URL', 'http://127.0.0.1:9');
    const t0 = Date.now();
    await descarregarApm(undefined, undefined, 300);
    expect(Date.now() - t0).toBeLessThan(2000);
  }, 30_000);
});

describe('instalarSinais (em processo)', () => {
  const montar = (aoSair: () => Promise<unknown>, tetoMs = 2000) => {
    const alvo = new EventEmitter() as unknown as NodeJS.Process;
    const sair = vi.fn();
    const escrever = vi.fn();
    const sinal = instalarSinais('job-x', aoSair, { alvo, sair, escrever, tetoMs });
    return { alvo, sair, escrever, sinal };
  };

  it('SIGTERM: linha de log, aborta o sinal, roda aoSair e sai 143 uma só vez', async () => {
    const aoSair = vi.fn(async () => undefined);
    const { alvo, sair, escrever, sinal } = montar(aoSair);
    alvo.emit('SIGTERM', 'SIGTERM');
    alvo.emit('SIGINT', 'SIGINT');
    await vi.waitFor(() => expect(sair).toHaveBeenCalledWith(143));
    expect(escrever).toHaveBeenCalledOnce();
    expect(JSON.parse(escrever.mock.calls[0]![0] as string)).toEqual({ evento: 'sigterm', job: 'job-x' });
    expect(sinal.aborted).toBe(true);
    expect(aoSair).toHaveBeenCalledOnce();
    expect(sair).toHaveBeenCalledOnce();
  });
  it('SIGINT também sai 143, com aoSair que falha', async () => {
    const { alvo, sair, escrever } = montar(async () => { throw new Error('x'); });
    alvo.emit('SIGINT', 'SIGINT');
    await vi.waitFor(() => expect(sair).toHaveBeenCalledWith(143));
    expect(JSON.parse(escrever.mock.calls[0]![0] as string).evento).toBe('sigint');
  });
  it('aoSair lento além do teto: sai mesmo assim', async () => {
    const { alvo, sair } = montar(() => new Promise(() => undefined), 100);
    const t0 = Date.now();
    alvo.emit('SIGTERM', 'SIGTERM');
    await vi.waitFor(() => expect(sair).toHaveBeenCalledWith(143));
    expect(Date.now() - t0).toBeLessThan(2000);
  });
  it('flush do APM com teto próprio: min(teto do sinal, 2 s)', async () => {
    const tetos: number[] = [];
    for (const tetoMs of [25_000, 100]) {
      const alvo = new EventEmitter() as unknown as NodeJS.Process;
      const sair = vi.fn();
      instalarSinais('job-f', async () => undefined, { alvo, sair, escrever: vi.fn(), tetoMs, descarregar: async (t) => void tetos.push(t) });
      alvo.emit('SIGTERM', 'SIGTERM');
      await vi.waitFor(() => expect(sair).toHaveBeenCalledWith(143));
    }
    expect(tetos).toEqual([2000, 100]);
  });
  it('esperarFilho: aoSair espera o filho; sem filho resolve na hora', async () => {
    await esperarFilho();
    const c = new AbortController();
    vi.stubEnv('JOB_PRONTO', join(dir, 'p-esp'));
    const p = rodar(['surdo'], c.signal, 300);
    let esperou = false;
    const e = esperarFilho().then(() => { esperou = true; });
    await new Promise((r) => setTimeout(r, 100));
    expect(esperou).toBe(false);
    await esperar(() => existsSync(join(dir, 'p-esp')));
    c.abort();
    await e;
    expect(esperou).toBe(true);
    expect(await p).toBe(CODIGO.SIGTERM);
  }, 60_000);
  it('padrões: process, process.exit e stdout', async () => {
    const antes = { t: process.listeners('SIGTERM'), i: process.listeners('SIGINT') };
    const sair = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
    const escrever = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    instalarSinais('job-p', async () => undefined);
    process.emit('SIGTERM', 'SIGTERM');
    await vi.waitFor(() => expect(sair).toHaveBeenCalledWith(143));
    expect(escrever).toHaveBeenCalledOnce();
    for (const l of process.listeners('SIGTERM')) if (!antes.t.includes(l)) process.removeListener('SIGTERM', l);
    for (const l of process.listeners('SIGINT')) if (!antes.i.includes(l)) process.removeListener('SIGINT', l);
  });
});

describe('executarEntrada e SIGTERM (processo real)', () => {
  it('devolve o código do filho', async () => {
    expect(await rodar(['sair', '3'])).toBe(CODIGO.PARCIAL);
  }, 60_000);

  it('aborto repassa SIGTERM ao filho, que sai 143', async () => {
    const pronto = join(dir, 'p1');
    vi.stubEnv('JOB_PRONTO', pronto);
    const c = new AbortController();
    const p = rodar(['normal'], c.signal);
    await esperar(() => existsSync(pronto));
    c.abort();
    expect(await p).toBe(CODIGO.SIGTERM);
  }, 60_000);

  it('filho surdo leva SIGKILL depois do teto; sinal já abortado mata o filho', async () => {
    const pronto = join(dir, 'p2');
    vi.stubEnv('JOB_PRONTO', pronto);
    const c = new AbortController();
    const p = rodar(['surdo'], c.signal, 300);
    await esperar(() => existsSync(pronto));
    c.abort();
    expect(await p).toBe(CODIGO.SIGTERM);
    expect(await rodar(['normal'], AbortSignal.abort(), 300)).toBe(CODIGO.SIGTERM);
  }, 60_000);

  it('filho morto por sinal que não veio do repasse devolve 1, não 143', async () => {
    expect(await rodar(['morrer'])).toBe(CODIGO.ERRO);
  }, 60_000);

  async function sinalizar(modo: string, extra: Record<string, string>) {
    const pronto = join(dir, `s-${modo}`);
    const filho = spawn(process.execPath, ['--import', 'tsx', 'tests/fixtures/job-sinal.ts', modo], {
      cwd: process.cwd(), env: ambienteFilhoComTmp({ JOB_PRONTO: pronto, ...extra }), stdio: ['ignore', 'pipe', 'inherit'],
    });
    let saida = '';
    filho.stdout.on('data', (b: Buffer) => { saida += b.toString(); });
    const fim = new Promise<number | null>((r) => filho.once('close', r));
    await esperar(() => existsSync(pronto));
    const t0 = Date.now();
    filho.kill('SIGTERM');
    return { codigo: await fim, saida, ms: Date.now() - t0 };
  }

  it('script real: SIGTERM sai 143 com a linha sigterm no log', async () => {
    const r = await sinalizar('normal', {});
    expect(r.codigo).toBe(143);
    expect(r.saida).toContain('{"evento":"sigterm","job":"fixture"}');
  }, 60_000);

  it('aoSair lento além do teto: sai 143 mesmo assim', async () => {
    const r = await sinalizar('lento', { JOB_TETO_MS: '300' });
    expect(r.codigo).toBe(143);
    expect(r.ms).toBeLessThan(5000);
  }, 60_000);

  it('fluxo principal termina com exitCode 0 no finally: o process.exit(143) do sinal prevalece', async () => {
    const marca = join(dir, 'finally');
    const r = await sinalizar('pendente', { JOB_FINALLY: marca });
    expect(readFileSync(marca, 'utf8')).toBe('finally'); // o fluxo acabou e ia sair com exitCode 0
    expect(r.codigo).toBe(143);
  }, 60_000);

  it('agregador: o pai só sai depois do filho (SIGKILL do filho no teto) e com 143', async () => {
    const pronto = join(dir, 's-agregador');
    const r = await sinalizar('agregador', { JOB_TETO_MS: '5000', JOB_FILHO_TETO_MS: '600' });
    const pid = Number(readFileSync(pronto, 'utf8'));
    expect(r.codigo).toBe(143);
    expect(r.ms).toBeGreaterThanOrEqual(550); // esperou o SIGKILL do filho surdo
    expect(r.ms).toBeLessThan(5000);
    expect(() => process.kill(pid, 0)).toThrow(/ESRCH/); // o filho não ficou órfão
  }, 60_000);
});
