import { describe, expect, it } from 'vitest';
import { opcoesFiltroFluxoSchema } from '@metricas-dspd/contratos';
import { equipesDeTimes, opcoesFiltro } from '../src/modulos/referencia/servico.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';

// E2.269: filtro de equipe com nome legível (não "Workflow <id>") e setor da equipe. Nomes inventados; nada contra a base real.
type Time = { nome: string; rotulo: string; quadro_id: string | null };
const db = (times: Time[], setores: { codigo: string; rotulo: string }[], consultas: string[] = []): Consultavel => ({
  query: async (texto: string, valores?: unknown[]) => {
    consultas.push(texto);
    if (texto.includes('ref_time t')) return { rows: times };
    if (texto.includes('ref_dominio') && valores?.[0] === 'setor_quadro') return { rows: setores };
    if (texto.includes('min(')) return { rows: [{ inicio: null }] };
    return { rows: [] };
  },
}) as unknown as Consultavel;
const AGORA = new Date('2026-11-19T12:00:00-03:00');
const SETORES = [{ codigo: '23', rotulo: 'Sistemas Corporativos' }, { codigo: '27', rotulo: 'Plataformas' }];

describe('opcoes.equipes do fluxo na base real (E2.269)', () => {
  it('rótulo legível, id estável pelo nome gravado no card e setorId do quadro', async () => {
    const o = await opcoesFiltro(db([
      { nome: 'Workflow 267', rotulo: 'Time Alfa', quadro_id: '23' },
      { nome: 'Arquitetura', rotulo: 'Arquitetura', quadro_id: '23' },
      { nome: 'Workflow 208', rotulo: 'Time Beta', quadro_id: '27' },
    ], SETORES), 'businessmap', AGORA, undefined, { times: true });
    expect((o as { equipes: unknown }).equipes).toEqual([
      { id: 'arquitetura', nome: 'Arquitetura', setorId: 'sistemas-corporativos' },
      { id: 'workflow-267', nome: 'Time Alfa', setorId: 'sistemas-corporativos' },
      { id: 'workflow-208', nome: 'Time Beta', setorId: 'plataformas' },
    ]);
    expect(JSON.stringify(o)).not.toMatch(/"nome":"Workflow/);
    expect(opcoesFiltroFluxoSchema.safeParse(o).success).toBe(true);
  });

  it('quadro sem setor no dicionário: a equipe aparece sem setorId (sem inferência)', async () => {
    const o = await opcoesFiltro(db([{ nome: 'Arquitetura', rotulo: 'Arquitetura', quadro_id: '99' }], SETORES), 'businessmap', AGORA, undefined, { times: true });
    expect((o as { equipes: unknown }).equipes).toEqual([{ id: 'arquitetura', nome: 'Arquitetura' }]);
  });

  it('time sem quadro (quadro_id nulo) ou com setor de nome sem letras: a equipe aparece sem setorId, sem inventar setor', async () => {
    const o = await opcoesFiltro(db([
      { nome: 'Arquitetura', rotulo: 'Arquitetura', quadro_id: null },
      { nome: 'Workflow 9', rotulo: 'Time Gama', quadro_id: '50' },
    ], [{ codigo: '50', rotulo: '---' }]), 'businessmap', AGORA, undefined, { times: true });
    expect((o as { equipes: unknown }).equipes).toEqual([
      { id: 'arquitetura', nome: 'Arquitetura' },
      { id: 'workflow-9', nome: 'Time Gama' },
    ]);
  });

  it('equipesDeTimes direto: quadroId nulo e setor com slug vazio não geram setorId', () => {
    expect(equipesDeTimes([{ nome: 'Alfa', rotulo: 'Alfa', quadroId: null }, { nome: 'Beta', rotulo: 'Beta', quadroId: '1' }], [{ id: '1', nome: '!!!' }]))
      .toEqual([{ id: 'alfa', nome: 'Alfa' }, { id: 'beta', nome: 'Beta' }]);
  });

  it('equipesDeTimes: nome gravado sem letras (id vazio) é descartado e nome repetido vale o primeiro', () => {
    expect(equipesDeTimes([
      { nome: '---', rotulo: 'Sem id', quadroId: null },
      { nome: 'Alfa', rotulo: 'Alfa', quadroId: null },
      { nome: 'alfa', rotulo: 'Alfa 2', quadroId: null },
    ], [])).toEqual([{ id: 'alfa', nome: 'Alfa' }]);
  });

  it('a consulta troca o nome provisório pelo do workflow e liga o quadro, sem coluna de pessoa', async () => {
    const consultas: string[] = [];
    await opcoesFiltro(db([], SETORES, consultas), 'businessmap', AGORA, undefined, { times: true });
    const sql = consultas.find((c) => c.includes('ref_time t')) ?? '';
    expect(sql).toContain('ref_workflow');
    expect(sql).toContain('ref_time_workflow');
    expect(sql).not.toContain('registrado_por');
  });
});
