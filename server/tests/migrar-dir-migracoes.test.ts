import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const PADRAO = fileURLToPath(new URL('../migrations', import.meta.url));

const carregar = async (): Promise<string> => {
  vi.resetModules();
  return (await import('../src/plataforma/db/migrar.js')).DIR_MIGRACOES;
};

describe('DIR_MIGRACOES', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('sem a variável, é server/migrations (o padrão do desenvolvimento e da suíte)', async () => {
    vi.stubEnv('DIR_MIGRACOES', undefined);
    expect(await carregar()).toBe(PADRAO);
  });

  it('variável vazia vale como ausente (nunca o diretório corrente)', async () => {
    vi.stubEnv('DIR_MIGRACOES', '');
    expect(await carregar()).toBe(PADRAO);
  });

  it('com a variável, usa a pasta indicada (imagem: server/dist-migrations)', async () => {
    vi.stubEnv('DIR_MIGRACOES', '/app/server/dist-migrations');
    expect(await carregar()).toBe('/app/server/dist-migrations');
  });
});
