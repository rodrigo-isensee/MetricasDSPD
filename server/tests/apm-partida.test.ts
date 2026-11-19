import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileP = promisify(execFile);
const servidor = process.cwd();
const raiz = join(servidor, '..');
const PARTIDA = './src/entradas/apm-partida.ts';

async function sonda(env: Record<string, string>): Promise<{ transacao: string | null; pg: boolean }> {
  const { stdout } = await execFileP(process.execPath, ['--import', 'tsx', '--import', PARTIDA, 'tests/apm-sonda.ts'], {
    cwd: servidor,
    env: { PATH: process.env.PATH ?? '', ...env },
    timeout: 60_000,
  });
  return JSON.parse(stdout.trim().split('\n').at(-1) ?? '') as { transacao: string | null; pg: boolean };
}

describe('partida do APM por --import (integração, URL falsa)', () => {
  it('com URL e nome: transação HTTP nomeada pela rota do fastify e span do pg instrumentado', async () => {
    const r = await sonda({ ELASTIC_APM_SERVER_URL: 'http://127.0.0.1:9', ELASTIC_APM_SERVICE_NAME: 'sonda-apm' });
    expect(r).toEqual({ transacao: 'GET /x', pg: true });
  }, 90_000);

  it('sem URL: nada é instrumentado (nem loader nem agente)', async () => {
    const r = await sonda({});
    expect(r.pg).toBe(false);
  }, 90_000);

  it('com URL e sem nome do serviço: a partida falha rápido', async () => {
    await expect(sonda({ ELASTIC_APM_SERVER_URL: 'http://127.0.0.1:9' })).rejects.toThrow();
  }, 90_000);
});

describe('ordem de partida do APM (QA A2)', () => {
  const ler = (...p: string[]): string => readFileSync(join(...p), 'utf8');
  // Comando que sobe api, worker ou coleta: `--import tsx` e depois a partida, ambos antes da entrada.
  const comPartida = (linha: string): boolean => {
    const i = linha.indexOf('"tsx"') >= 0 ? linha.indexOf('"tsx"') : linha.indexOf('tsx');
    const p = linha.indexOf(PARTIDA);
    return i >= 0 && p > i;
  };

  it('nenhuma entrada importa a partida por import estático', () => {
    for (const e of ['api', 'worker', 'coleta-businessmap']) {
      expect(ler(servidor, 'src', 'entradas', `${e}.ts`)).not.toMatch(/apm-partida/);
    }
  });

  it('Dockerfile, Compose de produção e de homologação e start:* carregam a partida antes da entrada', () => {
    const dockerfile = ler(servidor, 'Dockerfile').split('\n').filter((l) => l.startsWith('CMD'));
    expect(dockerfile).toHaveLength(1);
    expect(comPartida(dockerfile[0] as string)).toBe(true);
    expect((dockerfile[0] as string).indexOf(PARTIDA)).toBeLessThan((dockerfile[0] as string).indexOf('src/entradas/api.ts'));

    for (const arq of ['docker-compose.prod.yml', 'docker-compose.homolog.yml']) {
      const linhas = ler(raiz, arq).split('\n').filter((l) => /src\/entradas\/worker\.ts|entrypoint: \["node"/.test(l));
      expect(linhas.length).toBeGreaterThan(0);
      for (const l of linhas) {
        expect(comPartida(l), `${arq}: ${l}`).toBe(true);
        if (l.includes('worker.ts')) expect(l.indexOf(PARTIDA)).toBeLessThan(l.indexOf('src/entradas/worker.ts'));
      }
    }
    expect(ler(raiz, 'docker-compose.prod.yml')).toMatch(/entrypoint: \["node", "--import", "tsx", "--import", "\.\/src\/entradas\/apm-partida\.ts"\]/);

    const scripts = (JSON.parse(ler(servidor, 'package.json')) as { scripts: Record<string, string> }).scripts;
    for (const nome of ['start:api', 'start:worker', 'bm:coleta']) {
      const s = scripts[nome] as string;
      expect(comPartida(s), nome).toBe(true);
      expect(s.indexOf(PARTIDA)).toBeLessThan(s.lastIndexOf('src/entradas/'));
    }
  });
});
