import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { extrasAC, montarBaseAC } from '../src/modulos/metricas/mapa.js';
import type { LinhaChamado } from '../src/modulos/metricas/repositorio.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Respondedor } from './duble-pg.js';

const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.25 });
const T = new Date('2026-09-01T12:00:00Z');
const linha = (id: string, o: Partial<LinhaChamado> = {}): LinhaChamado => ({
  chamado_id: id, natureza: 'incidente', equipe: 'SSSC TOTVS', organizacao: 'O', tipo: 'T', categoria_sistema: 'c', excluido: false, status: 'Aberto', impacto: null, urgencia: null,
  prioridade: 'P2', prioridade_ajustada_manualmente: false, justificativa_informada: false, aberto_em: T, primeiro_atendimento_em: null, restaurado_em: null,
  data_finalizado: null, status_sla_r: null, status_sla_pa: null, motivo_escalacao: null, motivo_pendencia_atual: null, previsao_retorno: null, motivo_encerramento: null,
  avaliacao_problema: null, excecao_sla_registro_posterior: false, incidente_critico_coordenado: false, nivel_resolucao: null, ...o,
});
const vazio = montarBaseAC({ chamados: [], etapas: [], alvos: [], criterios: [] });

describe('extrasAC (D-9 e D-10)', () => {
  it('sem chamado sem agente a base é a própria; sem nenhum campo dos 90 dias projetado não há extensão (S8 sai sem campo, nunca 0%)', () => {
    const linhas = [linha('1'), linha('2', { com_agente: true })];
    const e = extrasAC(vazio, linhas);
    expect(e.semAgenteFora).toBe(vazio);
    expect(e.extensao).toBeUndefined();
  });
  it('sem agente fica marcado na base de SLA (K-708: a biblioteca o deixa fora e conta); sim vira reincidente, não é informado, sem resposta e nulo ficam fora do denominador (066)', () => {
    const b = montarBaseAC({ chamados: [linha('1'), linha('2'), linha('3'), linha('4')], etapas: [], alvos: [], criterios: [] });
    const e = extrasAC(b, [linha('1', { com_agente: false, reincidente_90d: 'sim' }), linha('2', { reincidente_90d: 'nao' }), linha('3', { reincidente_90d: 'sem_resposta' }), linha('4', { reincidente_90d: null })]);
    expect(e.semAgenteFora.chamados.map((c) => c.chamado_id)).toEqual(['1', '2', '3', '4']);
    expect(e.semAgenteFora.chamados.filter((c) => c.sem_agente === true).map((c) => c.chamado_id)).toEqual(['1']);
    expect(b.chamados.some((c) => c.sem_agente === true)).toBe(false);
    expect(e.extensao).toEqual({ causasRaiz: {}, reabertoDe: { '1': '1' }, reincidenteAusente: { '3': true, '4': true } });
  });
});

/** Banco do mock com `com_agente` e `reincidente_90d` nas linhas de `dim_chamado`, como o projetor da F2 os deixa. */
function bancoComF2(sem: (i: number) => boolean, sim: (i: number) => boolean): Respondedor {
  const mock = bancoDoMock(base);
  return (c) => {
    const r = mock(c);
    if (!c.texto.includes('FROM dspd_ac.dim_chamado') || !Array.isArray(r)) return r;
    return r.map((l, i) => ({ ...(l as object), com_agente: !sem(i), reincidente_90d: sim(i) ? 'sim' : 'nao' }));
  };
}
/** Incidentes do mock com `reincidente_90d` dado pela ordem do mais recente ao mais antigo (os recentes caem no período da leitura). */
function respostas(mock: Respondedor, resp: (i: number) => string): Respondedor {
  return (c) => {
    const r = mock(c);
    if (!c.texto.includes('FROM dspd_ac.dim_chamado') || !Array.isArray(r)) return r;
    type L = { natureza?: string; aberto_em?: Date };
    const rank = new Map<unknown, number>();
    (r as L[]).filter((l) => l.natureza === 'incidente').sort((x, y) => +(y.aberto_em ?? 0) - +(x.aberto_em ?? 0)).forEach((l, i) => rank.set(l, i));
    return (r as L[]).map((l) => ({ ...l, com_agente: true, reincidente_90d: rank.has(l) ? resp(rank.get(l)!) : 'sem_resposta' }));
  };
}
const get = async (db: Respondedor, url: string, fonteDados?: 'real') => {
  const app = await buildApp({ db: criarDublePg(db).pool, agora: () => AGORA, nivelLog: 'silent', modoMock: fonteDados === undefined });
  return app.inject(url);
};
const totalS2 = (j: { base: { n: number } }): number => j.base.n;

describe('API (fonte real): D-9 no S2 e D-10 no S8', () => {
  it('S2 não conta os chamados sem agente; S1 e S3 contam todos', async () => {
    const todos = await get(bancoComF2(() => false, () => false), '/api/v1/metricas/S2', 'real');
    const semAlguns = await get(bancoComF2((i) => i % 3 === 0, () => false), '/api/v1/metricas/S2', 'real');
    expect(todos.statusCode).toBe(200);
    expect(totalS2(semAlguns.json())).toBeLessThan(totalS2(todos.json()));
    const s3a = (await get(bancoComF2(() => false, () => false), '/api/v1/metricas/S3', 'real')).json();
    const s3b = (await get(bancoComF2((i) => i % 3 === 0, () => false), '/api/v1/metricas/S3', 'real')).json();
    expect(s3b.base.n).toBe(s3a.base.n);
  });
  it('S8 com o campo dos 90 dias projetado: campo disponível, taxa pelo denominador dos com resposta; sem o campo projetado, sem campo', async () => {
    const comCampo = (await get(bancoComF2(() => false, (i) => i % 5 === 0), '/api/v1/metricas/S8', 'real')).json();
    expect(comCampo.campoDisponivel).toBe(true);
    expect(comCampo.cobertura.n).toBe(comCampo.cobertura.total);
    expect(comCampo.meses.some((m: { reabertos: number }) => m.reabertos > 0)).toBe(true);
    const semCampo = (await get(bancoDoMock(base), '/api/v1/metricas/S8', 'real')).json();
    expect(semCampo.campoDisponivel).toBe(false);
  });
  it('retrato do M5 (066): incidentes quase todos sem resposta, 9 não, 0 sim: insuficiente, nunca 0%', async () => {
    const mock = bancoDoMock(base);
    const r = (await get(respostas(mock, (i) => (i < 9 ? 'nao' : 'sem_resposta')), '/api/v1/metricas/S8', 'real')).json();
    expect(r.campoDisponivel).toBe(true);
    expect(r.cobertura.n).toBe(9);
    expect(r.cobertura.total).toBeGreaterThan(9);
    expect(r.total).toMatchObject({ status: 'insuficiente', n: 9 });
    expect(r.meses.some((m: { taxa: { status: string } }) => m.taxa.status === 'ok')).toBe(false);
    expect(r.statusMeta).toBe('sem-referencia');
  });
  it('fronteira (066): 20 com resposta publica (2 sim de 20 = 10%), 19 não publica, mesmo com muitos sem resposta', async () => {
    const mock = bancoDoMock(base);
    const com20 = (await get(respostas(mock, (i) => (i < 2 ? 'sim' : i < 20 ? 'nao' : 'sem_resposta')), '/api/v1/metricas/S8', 'real')).json();
    expect(com20.total).toMatchObject({ status: 'ok', k: 2, n: 20, pct: 10 });
    const com19 = (await get(respostas(mock, (i) => (i < 2 ? 'sim' : i < 19 ? 'nao' : 'sem_resposta')), '/api/v1/metricas/S8', 'real')).json();
    expect(com19.total).toMatchObject({ status: 'insuficiente', n: 19 });
  });
  it('na fonte mock a extensão mockada continua valendo (nada muda)', async () => {
    const r = (await get(bancoComF2(() => false, () => false), '/api/v1/metricas/S8')).json();
    expect(r.campoDisponivel).toBe(true);
  });
});

describe('chamado com prioridade fora da escala P (D-8, D-12)', () => {
  const semPrioridade = (i: number): boolean => i % 4 === 0;
  const bancoSemP = (): Respondedor => {
    const mock = bancoComF2(() => false, () => false);
    return (c) => {
      const r = mock(c);
      if (!c.texto.includes('FROM dspd_ac.dim_chamado') || !Array.isArray(r)) return r;
      return r.map((l, i) => (semPrioridade(i) ? { ...(l as object), prioridade: null } : l));
    };
  };
  it('a leitura não filtra por prioridade', async () => {
    const d = criarDublePg(bancoSemP());
    const app = await buildApp({ db: d.pool, agora: () => AGORA, nivelLog: 'silent' });
    await app.inject('/api/v1/metricas/S2');
    const sql = d.chamadas.find((c) => c.texto.includes('FROM dspd_ac.dim_chamado'))!.texto;
    expect(sql).not.toContain('prioridade IS NOT NULL');
  });
  it('o chamado sem prioridade fica na base: conta no S2 e no S3 como se tivesse prioridade', async () => {
    const com = (await get(bancoComF2(() => false, () => false), '/api/v1/metricas/S2', 'real')).json();
    const sem = await get(bancoSemP(), '/api/v1/metricas/S2', 'real');
    expect(sem.statusCode).toBe(200);
    expect(totalS2(sem.json())).toBe(totalS2(com));
    expect(totalS2(sem.json())).toBeGreaterThan(0);
    const s3a = (await get(bancoComF2(() => false, () => false), '/api/v1/metricas/S3', 'real')).json();
    const s3b = (await get(bancoSemP(), '/api/v1/metricas/S3', 'real')).json();
    expect(s3b.base.n).toBe(s3a.base.n);
  });
});
