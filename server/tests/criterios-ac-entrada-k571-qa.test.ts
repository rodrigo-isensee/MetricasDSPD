import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// QA do K-571 (decisão 29a): a entrada `criterios-ac` repassa a data do comando só para as marcas sem data própria, recusa data inválida
// e imprime a chave `vigenteDesdeSemDataPropria`. Hermético: config, pool e registro são dublês; nada toca banco, arquivo nem rede.
const { chamadas } = vi.hoisted(() => ({ chamadas: [] as unknown[][] }));
vi.mock('../src/plataforma/config.js', () => ({ carregarConfigMigrar: () => ({ PG_MIGRADOR_URL: 'x', DSPD_SCHEMA_PREFIXO: '' }) }));
vi.mock('../src/plataforma/categoria-erro.js', () => ({ categoriaDoErro: () => 'erro' }));
vi.mock('../src/plataforma/db/pool.js', () => ({ criarPool: () => ({ end: async () => undefined }) }));
vi.mock('../src/plataforma/db/esquemas.js', () => ({ montarEsquemas: () => ({}) }));
vi.mock('../src/modulos/referencia/index.js', () => ({
  registrarCriteriosAcelerato: async (...args: unknown[]) => {
    chamadas.push(args);
    return ['073:E10-linha-de-base-d1a'];
  },
}));

const argvOriginal = process.argv;
let saida = '';
let erro = '';

beforeEach(() => {
  chamadas.length = 0;
  saida = '';
  erro = '';
  vi.resetModules();
  vi.spyOn(process, 'loadEnvFile').mockImplementation(() => undefined);
  vi.spyOn(process.stdout, 'write').mockImplementation((t) => ((saida += String(t)), true));
  vi.spyOn(process.stderr, 'write').mockImplementation((t) => ((erro += String(t)), true));
});
afterEach(() => {
  vi.restoreAllMocks();
  process.argv = argvOriginal;
});

describe('K-571: entrada criterios-ac', () => {
  it('a data do argumento chega ao registro e a saída traz a chave nova, sem a antiga', async () => {
    process.argv = [...argvOriginal.slice(0, 2), '2030-01-01'];
    await import('../src/entradas/criterios-ac.ts');
    expect(chamadas).toHaveLength(1);
    expect(chamadas[0]?.[2]).toBe('2030-01-01');
    const linha = JSON.parse(saida) as Record<string, unknown>;
    expect(linha).toEqual({ vigenteDesdeSemDataPropria: '2030-01-01', gravadas: ['073:E10-linha-de-base-d1a'] });
    expect('vigenteDesde' in linha).toBe(false);
  });

  it.each(['2026-13', '26-11-24', '2026/11/24', 'hoje', '2026-11-24x', ''])('data inválida %j recusa com uso e rc 2, sem gravar', async (ruim) => {
    process.argv = [...argvOriginal.slice(0, 2), ruim];
    const sair = vi.spyOn(process, 'exit').mockImplementation(((c?: number) => {
      throw new Error(`exit:${c}`);
    }) as never);
    await expect(import('../src/entradas/criterios-ac.ts')).rejects.toThrow('exit:2');
    expect(sair).toHaveBeenCalledWith(2);
    expect(erro).toContain('uso: criterios-ac.ts');
    expect(chamadas).toHaveLength(0);
    expect(saida).toBe('');
  });
});
