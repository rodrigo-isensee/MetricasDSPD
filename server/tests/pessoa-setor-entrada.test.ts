import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';

// Pedido 113 (K-600 L4): a entrada `bm:pessoa-setor-sync` como processo filho, sem banco. Recusas antes de qualquer conexão (AB1, uso) e a regra de que a saída
// nunca leva nome, cadastro nem caminho (AB5). Hermético como o `ref-sync-apontamento-entrada`: nenhum `.env` da máquina entra. SÓ dados sintéticos.
const ENTRADA = new URL('../src/entradas/pessoa-setor-sync.ts', import.meta.url).pathname;
const pasta = mkdtempSync(join(tmpdir(), 'pessoa-setor-entrada-'));
const TSX = import.meta.resolve('tsx');
const SEM_ENV = join(pasta, 'sem-env.mjs');
writeFileSync(SEM_ENV, 'process.loadEnvFile = () => undefined;\n');
afterAll(() => { rmSync(pasta, { recursive: true, force: true }); });
const MARCADOR = 'MARCADOR-SINTETICO-NOME';
const CORPO = `centro_custo;setor;cadastro;nome\n65302;Rotulo;000777;${MARCADOR}\n`;

const rodar = (args: string[], env: Record<string, string> = {}): Promise<{ status: number | null; stdout: string; stderr: string }> =>
  new Promise((resolve, reject) => {
    const filho = spawn(process.execPath, ['--import', SEM_ENV, '--import', TSX, ENTRADA, ...args], { cwd: pasta, env: ambienteFilho(env) });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => filho.kill('SIGKILL'), 60_000);
    filho.stdout.on('data', (d) => (stdout += String(d)));
    filho.stderr.on('data', (d) => (stderr += String(d)));
    filho.on('error', reject);
    filho.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
  });

describe('113 K-600 L4: entrada bm:pessoa-setor-sync', () => {
  it('uso errado (sem opção de contorno) sai 2 e não ecoa o argumento', async () => {
    const r = await rodar(['--arquivo', 'x', '--vigente-de', '2026-11-23', '--aceitar-sem-par']);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('uso: bm:pessoa-setor-sync');
    expect(r.stderr).not.toContain('aceitar');
  });
  it('AB1: arquivo dentro de repositório sai 1 sem conteúdo nem caminho na saída', async () => {
    mkdirSync(join(pasta, 'rep', 'dados'), { recursive: true });
    writeFileSync(join(pasta, 'rep', '.git'), 'gitdir: /x');
    const arquivo = join(pasta, 'rep', 'dados', 'lista.csv');
    writeFileSync(arquivo, CORPO, { mode: 0o600 });
    const r = await rodar(['--arquivo', arquivo, '--vigente-de', '2026-11-23', '--gravar']);
    expect(r.status).toBe(1);
    expect(r.stdout).toBe('');
    expect(r.stderr).toContain('repositório git');
    expect(r.stderr).not.toContain(MARCADOR);
    expect(r.stderr).not.toContain(arquivo);
  });
  it('arquivo válido sem configuração de banco falha pela categoria, sem valor de linha na saída', async () => {
    mkdirSync(join(pasta, 'fora'), { recursive: true });
    const arquivo = join(pasta, 'fora', 'lista.csv');
    writeFileSync(arquivo, CORPO, { mode: 0o600 });
    const r = await rodar(['--arquivo', arquivo, '--vigente-de', '2026-11-23']);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/bm:pessoa-setor-sync falhou: configuração: .*PG_COLETOR_URL/);
    expect(`${r.stdout}${r.stderr}`).not.toMatch(new RegExp(`${MARCADOR}|000777`));
  });
});
