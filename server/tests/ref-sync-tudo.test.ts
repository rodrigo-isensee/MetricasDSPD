import { spawnSync } from 'node:child_process';
import { describe, expect, it, vi } from 'vitest';
import { esperarFilho } from '../src/plataforma/job.js';
import { CODIGO } from '../src/plataforma/job.js';
import { PASSOS_SEMANAIS, TETO_SINAL_MS, executarSemanais, instalarSinaisDoAgregador, principal } from '../src/entradas/ref-sync-tudo.js';

describe('ref:sync-tudo (F2)', () => {
  it('roda calendário, bm, ac e apontamento nessa ordem, sem sle, reprojeção nem critérios', () => {
    expect(PASSOS_SEMANAIS.map((p) => p.nome)).toEqual(['ref:sync-calendario', 'bm:ref-sync', 'ac:ref-sync', 'bm:ref-sync-apontamento']);
    expect(PASSOS_SEMANAIS.map((p) => p.entrada).join(' ')).not.toMatch(/sle|reprojetar|criterios/);
  });

  it('com tudo em 0 roda os quatro', async () => {
    const vistos: string[] = [];
    const r = await executarSemanais(async (p) => { vistos.push(p.nome); return 0; });
    expect(r).toEqual({ ok: true, feitos: vistos });
    expect(vistos).toHaveLength(4);
  });

  it('para no primeiro código diferente de 0, nomeia o passo e devolve esse código', async () => {
    const vistos: string[] = [];
    const r = await executarSemanais(async (p) => { vistos.push(p.nome); return p.nome === 'ac:ref-sync' ? 3 : 0; });
    expect(r).toEqual({ ok: false, feitos: ['ref:sync-calendario', 'bm:ref-sync'], falhou: 'ac:ref-sync', codigo: 3 });
    expect(vistos).not.toContain('bm:ref-sync-apontamento');
  });

  it('instala os sinais com esperarFilho e teto acima dos 20 s do SIGKILL do filho', () => {
    const sinal = new AbortController().signal;
    const instalar = vi.fn().mockReturnValue(sinal);
    expect(instalarSinaisDoAgregador(instalar)).toBe(sinal);
    expect(instalar).toHaveBeenCalledTimes(1);
    expect(instalar).toHaveBeenCalledWith('ref-sync-tudo', esperarFilho, { tetoMs: TETO_SINAL_MS });
    expect(TETO_SINAL_MS).toBeGreaterThan(20_000);
  });

  it('data inválida ou argumento a mais sai 2 sem rodar passo', () => {
    for (const a of [['2026-13-40'], ['2026-11-16', 'x']]) {
      const f = spawnSync(process.execPath, ['--import', 'tsx', 'src/entradas/ref-sync-tudo.ts', ...a], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
      expect(f.status).toBe(2);
      expect(f.stderr).toContain('uso: ref:sync-tudo');
      expect(f.stdout).not.toContain('passo');
    }
  });

  describe('principal (costura: executar e instalar)', () => {
    const sinal = new AbortController().signal;
    const instalar = vi.fn().mockReturnValue(sinal);
    const silenciar = () => ({
      out: vi.spyOn(process.stdout, 'write').mockImplementation(() => true),
      err: vi.spyOn(process.stderr, 'write').mockImplementation(() => true),
    });

    it('repassa a data informada, com o sinal, a cada um dos quatro passos', async () => {
      const { out, err } = silenciar();
      const executar = vi.fn().mockResolvedValue(0);
      const codigo = await principal(['2026-11-16'], { executar, instalar });
      out.mockRestore(); err.mockRestore();
      expect(codigo).toBe(CODIGO.OK);
      expect(executar.mock.calls).toEqual([
        ['ref-sync-calendario', ['2026-11-16'], sinal],
        ['ref-sync-businessmap', ['2026-11-16'], sinal],
        ['ref-sync-ac', ['2026-11-16'], sinal],
        ['ref-sync-apontamento', ['2026-11-16'], sinal],
      ]);
    });

    it('uso semanal, sem data: roda os quatro com lista vazia e sai 0', async () => {
      const { out, err } = silenciar();
      const executar = vi.fn().mockResolvedValue(0);
      const codigo = await principal([], { executar, instalar });
      const escrito = out.mock.calls.map((c) => String(c[0])).join('');
      out.mockRestore(); err.mockRestore();
      expect(codigo).toBe(CODIGO.OK);
      expect(executar.mock.calls.map((c) => c[1])).toEqual([[], [], [], []]);
      expect(escrito).toContain('passo ref:sync-calendario');
    });

    it('erro ao criar o filho sai com texto fixo nosso, sem a pilha do Node', async () => {
      const { out, err } = silenciar();
      const executar = vi.fn().mockRejectedValue(Object.assign(new Error('spawn EACCES segredo-do-ambiente'), { code: 'EACCES' }));
      const codigo = await principal([], { executar, instalar });
      const escrito = err.mock.calls.map((c) => String(c[0])).join('');
      out.mockRestore(); err.mockRestore();
      expect(codigo).toBe(CODIGO.ERRO);
      expect(escrito).toBe('ref:sync-tudo: FALHOU ao iniciar um passo (erro ao criar o processo filho).\n');
      expect(escrito).not.toMatch(/EACCES|segredo|\bat \w/);
    });
  });
});
