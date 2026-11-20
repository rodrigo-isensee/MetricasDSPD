import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import { ambienteFilhoComTmp } from './ajuda-cli-filho.js';

const execFileP = promisify(execFile);
const servidor = process.cwd();
const raiz = join(servidor, '..');
const PARTIDA = './src/entradas/apm-partida.ts';

async function sonda(env: Record<string, string>): Promise<{ transacao: string | null; pg: boolean }> {
  const { stdout } = await execFileP(process.execPath, ['--import', 'tsx', '--import', PARTIDA, 'tests/apm-sonda.ts'], {
    cwd: servidor,
    env: ambienteFilhoComTmp(env),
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
  // Modo compilado (imagem e Compose): `node --import ./dist/entradas/apm-partida.js` e só depois a entrada em dist/.
  const PARTIDA_DIST = './dist/entradas/apm-partida.js';
  // Modo desenvolvimento (start:*): tsx e depois a partida .ts, ambos antes da entrada.
  const comPartidaDev = (linha: string): boolean => {
    const i = linha.indexOf('tsx');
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
    const cmd = dockerfile[0] as string;
    expect(cmd).toContain(`"--import", "${PARTIDA_DIST}"`);
    expect(cmd).not.toContain('tsx');
    expect(cmd.indexOf(PARTIDA_DIST)).toBeLessThan(cmd.indexOf('dist/entradas/api.js'));

    for (const arq of ['docker-compose.prod.yml', 'docker-compose.homolog.yml']) {
      const linhas = ler(raiz, arq).split('\n').filter((l) => /dist\/entradas\/worker\.js|entrypoint: \["node"/.test(l));
      expect(linhas.length).toBeGreaterThan(0);
      for (const l of linhas) {
        expect(l, `${arq}: ${l}`).toContain(`"--import", "${PARTIDA_DIST}"`);
        expect(l).not.toContain('tsx');
        if (l.includes('worker.js')) expect(l.indexOf(PARTIDA_DIST)).toBeLessThan(l.indexOf('dist/entradas/worker.js'));
      }
    }
    expect(ler(raiz, 'docker-compose.prod.yml')).toMatch(/entrypoint: \["node", "--import", "\.\/dist\/entradas\/apm-partida\.js"\]/);

    const scripts = (JSON.parse(ler(servidor, 'package.json')) as { scripts: Record<string, string> }).scripts;
    for (const nome of ['start:api', 'start:worker', 'bm:coleta']) {
      const s = scripts[nome] as string;
      expect(comPartidaDev(s), nome).toBe(true);
      expect(s.indexOf(PARTIDA)).toBeLessThan(s.lastIndexOf('src/entradas/'));
    }
  });
});
