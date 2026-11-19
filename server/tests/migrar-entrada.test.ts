import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';

const ENTRADA = new URL('../src/entradas/migrar.ts', import.meta.url).pathname;

describe('entrada migrar: --help', () => {
  it.each(['--help', '--invalido'])('%s imprime o uso e sai com 2, sem ler a configuração nem abrir banco', (arg) => {
    const r = spawnSync(process.execPath, ['--import', 'tsx', ENTRADA, arg], { encoding: 'utf8', env: ambienteFilho(), timeout: 60_000 });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('uso: migrar');
    expect(r.stdout).toBe('');
  });
});
