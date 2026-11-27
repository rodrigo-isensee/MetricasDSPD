import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';

const ENTRADA = new URL('../src/entradas/preparar-versao.ts', import.meta.url).pathname;
const TSX = import.meta.resolve('tsx');

describe('preparar-versao, argumentos', () => {
  it.each([['--help'], ['qualquer'], ['--x', 'y']])('recusa %j com saída 2 e uma linha de uso, sem rodar passo', (...args) => {
    const r = spawnSync(process.execPath, ['--import', TSX, ENTRADA, ...args], { env: ambienteFilho({}), encoding: 'utf8', timeout: 60_000 });
    expect(r.status).toBe(2);
    expect(r.stderr.trim().split('\n')).toEqual(['uso: preparar-versao (sem argumentos)']);
    expect(r.stdout).not.toContain('passo');
  });
});

describe('agregadores esperam o filho (review A2)', () => {
  // Os 20 s de executarEntrada só contam DEPOIS do SIGTERM repassado (depois deles, SIGKILL); não há teto de execução por filho (K-788).
  // O teto de 25 s do agregador tem de cobrir esses 20 s de encerramento, não o tempo de rodar o passo.
  it.each(['preparar-versao', 'vm-preparar'])('%s usa esperarFilho com teto acima dos 20 s de encerramento do filho (depois do SIGTERM)', (nome) => {
    const fonte = readFileSync(new URL(`../src/entradas/${nome}.ts`, import.meta.url), 'utf8');
    expect(fonte).toMatch(/instalarSinais\('[a-z-]+', esperarFilho, \{ tetoMs: 25_000 \}\)/);
    expect(fonte).not.toContain('async () => undefined');
  });
});

describe('passo opcional nos dois modos (review A1 e A2)', () => {
  it.each(['preparar-versao', 'vm-preparar'])('%s filtra por passosPresentes, sem procurar src/entradas à mão', (nome) => {
    const fonte = readFileSync(new URL(`../src/entradas/${nome}.ts`, import.meta.url), 'utf8');
    expect(fonte).toMatch(/passosPresentes\(PASSOS(_PREPARO)?\)/);
    expect(fonte).not.toMatch(/existsSync\(`\$\{dirServidor\}src/);
  });
});
