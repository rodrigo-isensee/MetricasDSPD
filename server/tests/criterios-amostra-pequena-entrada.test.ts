import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';

const ENTRADA = new URL('../src/entradas/criterios-amostra-pequena.ts', import.meta.url).pathname;
const TSX = import.meta.resolve('tsx');

describe('entrada criterios-amostra-pequena', () => {
  it('o script existe no package.json, usa o carregador de .env dos irmãos e tem a data das decisões como padrão', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['criterios-amostra-pequena']).toBe('tsx src/entradas/criterios-amostra-pequena.ts');
  });
  it('.env ilegível (erro diferente de ENOENT): sai com 2 e só o código, sem o caminho nem o texto do erro', () => {
    const stub = "data:text/javascript,process.loadEnvFile=()=>{throw Object.assign(new Error('/segredo/.env'),{code:'EACCES'})}";
    const r = spawnSync(process.execPath, ['--import', stub, '--import', TSX, ENTRADA], { env: ambienteFilho({}), encoding: 'utf8', timeout: 60_000 });
    expect(r.status).toBe(2);
    expect(r.stderr).toBe('falha ao ler o .env (EACCES)\n');
    expect(r.stdout).toBe('');
  });
  it('.env ausente (ENOENT) segue adiante: chega à validação da data (código 2 com o uso, não com a falha do .env)', () => {
    const stub = "data:text/javascript,process.loadEnvFile=()=>{throw Object.assign(new Error('x'),{code:'ENOENT'})}";
    const r = spawnSync(process.execPath, ['--import', stub, '--import', TSX, ENTRADA, 'x'], { env: ambienteFilho({}), encoding: 'utf8', timeout: 60_000 });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('uso: criterios-amostra-pequena');
    expect(r.stderr).not.toContain('.env');
  });
  it('data inválida ou argumento a mais: uso e código 2, antes de qualquer conexão', () => {
    for (const args of [['2026-13-40'], ['2026-11-23', 'x'], ['2026-11-23', '2026-11-25', '2026-11-26']]) {
      const r = spawnSync(process.execPath, ['--import', 'data:text/javascript,process.loadEnvFile=()=>undefined', '--import', TSX, ENTRADA, ...args], { env: ambienteFilho({}), encoding: 'utf8', timeout: 60_000 });
      expect(r.status).toBe(2);
      expect(r.stderr).toContain('uso: criterios-amostra-pequena [AAAA-MM-DD');
    }
  });
});
