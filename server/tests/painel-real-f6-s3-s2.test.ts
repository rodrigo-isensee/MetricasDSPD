import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { MOTIVO_ALVOS_NAO_CARREGADOS, MOTIVO_ESCALA_NAO_PROJETADA, origemDaMetrica } from '@metricas-dspd/contratos';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import type { LinhaCard, LinhaChamado, LinhaEtapa } from '../src/modulos/metricas/repositorio.js';
import { AGORA, NO_SEED, REAL, banco, card, chamado, leituras, montar, seed } from './apoio/painel-real-f6.js';
import { criarDublePg } from './duble-pg.js';
import { bancoDoMock } from './base-duble.js';

describe('pedido 069 L9-a: S3 e S2 sem zero falso na base real', () => {
  const NOTA_S3 = 'ajuste-prioridade-sem-dado-real';
  const NOTA_S2 = 'excecao-sla-sem-fonte';
  const mock = async () => buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(seed)).pool, agora: () => AGORA, nivelLog: 'silent' });
  afterEach(() => { vi.doUnmock('@metricas-dspd/contratos'); vi.resetModules(); });

  it('L1b (reversão do interruptor, pedido 105): com AJUSTE_PRIORIDADE_COM_FONTE falso o S3 real volta a publicar ajustesManuais nulo com a nota; S3 em outra métrica não muda', async () => {
    vi.resetModules();
    vi.doMock('@metricas-dspd/contratos', async (orig) => ({ ...(await orig<Record<string, unknown>>()), AJUSTE_PRIORIDADE_COM_FONTE: false }));
    const { buildApp: buildDesligado } = await import('../src/app.js');
    const app = await buildDesligado({ db: criarDublePg(banco({ chamados: [chamado('1', { prioridade_ajustada_manualmente: true })] })).pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    const s3 = (await app.inject('/api/v1/metricas/S3')).json() as { notas?: string[]; meses: { ajustesManuais: number | null }[] };
    expect(s3.notas).toContain(NOTA_S3);
    expect(s3.meses.every((m) => m.ajustesManuais === null)).toBe(true);
    const s4 = (await app.inject('/api/v1/metricas/S4')).json() as { notas?: string[] };
    expect(s4.notas ?? []).not.toContain(NOTA_S3);
  }, 60_000);

  it('D2: as notas de S5 e S7 não se repetem quando o resultado já as traz', async () => {
    const { comNotaS5SemRisco, comNotaAjusteNaoIgualVazio } = await import('../src/modulos/metricas/parte-sem-dado.js');
    const uma = comNotaS5SemRisco('S5', { motivos: [] }) as { notas: string[] };
    expect(uma.notas).toEqual(['s5-risco-sla-sem-fonte']);
    expect((comNotaS5SemRisco('S5', uma) as { notas: string[] }).notas).toEqual(['s5-risco-sla-sem-fonte']);
    const sete = comNotaAjusteNaoIgualVazio('S7', uma) as { notas: string[] };
    expect(sete.notas).toEqual(['s5-risco-sla-sem-fonte', 's7-nao-igual-vazio']);
    expect((comNotaAjusteNaoIgualVazio('S7', sete) as { notas: string[] }).notas).toEqual(sete.notas);
    const outro = { motivos: [] };
    expect(comNotaS5SemRisco('S6', outro)).toBe(outro);
    expect(comNotaAjusteNaoIgualVazio('S6', outro)).toBe(outro);
    expect((comNotaAjusteNaoIgualVazio('S3', { meses: [] }) as { notas: string[] }).notas).toEqual(['s7-nao-igual-vazio']);
    const semDado = { notas: ['ajuste-prioridade-sem-dado-real'] };
    expect(comNotaAjusteNaoIgualVazio('S3', semDado)).toBe(semDado);
  });

  it('L1 (pedido 105, D2): com o campo na fonte, o S3 real publica o número de ajustes manuais, sem a nota de sem dado real, e valida no contrato', async () => {
    const { app } = await montar({ chamados: [chamado('1', { prioridade_ajustada_manualmente: true }), chamado('2')] });
    const r = (await app.inject('/api/v1/metricas/S3')).json() as { notas?: string[]; meses: { ajustesManuais: number | null; total: number }[] };
    expect(r.notas ?? []).not.toContain(NOTA_S3);
    expect(r.notas).toEqual(['s7-nao-igual-vazio']);
    expect(r.meses.length).toBeGreaterThan(0);
    for (const m of r.meses) expect(typeof m.ajustesManuais).toBe('number');
    expect(r.meses.reduce((a, m) => a + (m.ajustesManuais ?? 0), 0)).toBe(1);
    expect(r.meses.some((m) => m.total > 0)).toBe(true);
    expect(SCHEMAS_RESULTADO.S3.safeParse(r).success).toBe(true);
  }, 60_000);

  it('D2 (pedido 105): S5, S6 e S7 reais com os fluxos do PROC carregados: fora do fluxo contado, Outro separado de Não informado, notas e contrato', async () => {
    const PROC = ['SSVO - INCIDENTE'];
    const fechados = Array.from({ length: 24 }, (_, i) => chamado(`F${i}`, {
      fluxo: i < 21 ? 'SSVO - INCIDENTE' : 'SSSC - INCIDENTE', status: 'Concluído', data_finalizado: new Date('2026-09-25T12:00:00Z'), nivel_resolucao: 'N2',
      motivo_escalacao: i % 3 === 0 ? 'Múltiplos sistemas ou dependências' : i % 3 === 1 ? 'valor novo' : null,
      motivo_encerramento: i % 3 === 0 ? 'Contorno Aplicado' : i % 3 === 1 ? 'Não é Problema' : null,
      prioridade_ajustada_manualmente: i % 4 === 0,
    }));
    const { app } = await montar({ chamados: fechados, fluxosProc: PROC });
    const get = async (id: string) => (await app.inject(`/api/v1/metricas/${id}`)).json() as Record<string, unknown> & { motivos: { motivo: string; n: number }[] };
    const s5 = await get('S5');
    expect(SCHEMAS_RESULTADO.S5.safeParse(s5).success).toBe(true);
    expect(s5.foraDoFluxo).toBe(3);
    expect(s5.notas).toEqual(['s5-risco-sla-sem-fonte']);
    expect(s5.motivos.find((m) => m.motivo === 'Outro')?.n).toBe(7);
    expect(s5.motivos.find((m) => m.motivo === 'Risco de estouro de SLA')?.n).toBe(0);
    expect(s5.naoInformado).toBe(7);
    const s6 = await get('S6');
    expect(SCHEMAS_RESULTADO.S6.safeParse(s6).success).toBe(true);
    expect(s6.foraDoFluxo).toBe(3);
    expect(s6.motivos.find((m) => m.motivo === 'Contorno aplicado')?.n).toBe(7);
    expect(s6.motivos.find((m) => m.motivo === 'Outro')?.n).toBe(7);
    expect(s6.naoInformado).toBe(7);
    const s7 = await get('S7');
    expect(SCHEMAS_RESULTADO.S7.safeParse(s7).success).toBe(true);
    expect(s7.foraDoFluxo).toBe(3);
    expect(s7.notas).toEqual(['s7-nao-igual-vazio']);
    expect((s7.ajusteDePrioridade as { totais: { total: number; ocorrencias: number } }).totais).toEqual({ total: 21, ocorrencias: 6 });
  }, 60_000);

  it('D6a (pedido 105, Decisão 18b do 099): S11 real pelo fluxo do chamado: campo nativo no PROC, etapa Causa Raiz fora dele, sem fluxo contado, conversão insuficiente abaixo de 20 avaliações', async () => {
    const PROC = ['SSVO - INCIDENTE'];
    const fim = new Date('2026-09-25T12:00:00Z');
    // 22 do PROC (P1 a P3; o P3 entra pelo "Contorno Aplicado" real), 8 de fluxo antigo e 3 sem fluxo; todos no escopo do S11.
    const proc = Array.from({ length: 22 }, (_, i) => chamado(`P${i}`, {
      fluxo: 'SSVO - INCIDENTE', status: 'Concluído', data_finalizado: fim, prioridade: i < 8 ? 'P1' : i < 16 ? 'P2' : 'P3',
      motivo_encerramento: i < 16 ? null : 'Contorno Aplicado', avaliacao_problema: i % 2 === 0 ? 'Aberto' : null,
    }));
    const antigos = Array.from({ length: 8 }, (_, i) => chamado(`A${i}`, {
      fluxo: 'SSSC - INCIDENTE', status: 'Concluído', data_finalizado: fim, prioridade: 'P1', avaliacao_problema: 'Aberto',
    }));
    const semFluxo = Array.from({ length: 3 }, (_, i) => chamado(`N${i}`, {
      fluxo: null, status: 'Concluído', data_finalizado: fim, prioridade: 'P1', avaliacao_problema: 'Aberto',
    }));
    const ms = fim.getTime();
    // Os antigos A0 a A2 passaram pela Causa Raiz (nome da origem, fora da lista da biblioteca); o campo nativo deles não conta.
    const etapas: LinhaEtapa[] = [0, 1, 2].map((i) => ({ chamado_id: `A${i}`, etapa: 'Causa Raiz', entrada: ms - 3_600_000, saida: ms, motivo_pendencia: null }));
    const { app } = await montar({ chamados: [...proc, ...antigos, ...semFluxo], fluxosProc: PROC, etapas });
    const r = await app.inject('/api/v1/metricas/S11');
    expect(r.statusCode).toBe(200);
    const s11 = r.json() as { campoDisponivel: boolean; semFluxo: number; escopo: { k: number; n: number; status: string }; conversao: { status: string; k: number; n: number }; motivoConversao: string | null; foraDaConversao: number; porGrupo: { grupo: string; taxa: { k: number; n: number } }[] };
    expect(SCHEMAS_RESULTADO.S11.safeParse(s11).success).toBe(true);
    expect(s11.campoDisponivel).toBe(true);
    expect(s11.semFluxo).toBe(3);
    expect(s11.escopo).toMatchObject({ status: 'ok', k: 11 + 3, n: 30 });
    expect(s11.porGrupo.find((g) => g.grupo === 'Contorno')!.taxa).toMatchObject({ k: 3, n: 6 });
    // E7.101: 11 avaliações "Aberto" nos 22 do PROC (as dos antigos e sem fluxo não entram): abaixo de 20, não publica; os 3 antigos avaliados pela etapa vão a foraDaConversao.
    expect(s11.conversao).toMatchObject({ status: 'insuficiente', k: 11, n: 11 });
    expect(s11.motivoConversao).toBeNull();
    expect(s11.foraDaConversao).toBe(3);
  }, 60_000);

  it('E7.101: conversão do S11 pelo campo Avaliação de Problema: "Aberto" sobre as avaliações, "Não aplicável" só no denominador (fronteira 20)', async () => {
    const fim = new Date('2026-09-25T12:00:00Z');
    const mk = (n: number, aberto: number) => Array.from({ length: n }, (_, i) => chamado(`P${i}`, {
      fluxo: 'SSVO - INCIDENTE', status: 'Concluído', data_finalizado: fim, prioridade: 'P1',
      avaliacao_problema: i < aberto ? 'Aberto' : 'Não aplicável e com justificativa',
    }));
    const com20 = await montar({ chamados: mk(20, 5), fluxosProc: ['SSVO - INCIDENTE'] });
    const r20 = (await com20.app.inject('/api/v1/metricas/S11')).json() as { conversao: { status: string; k: number; n: number; pct?: number } };
    expect(SCHEMAS_RESULTADO.S11.safeParse(r20).success).toBe(true);
    expect(r20.conversao).toMatchObject({ status: 'ok', k: 5, n: 20, pct: 25 });
    const com19 = await montar({ chamados: mk(19, 5), fluxosProc: ['SSVO - INCIDENTE'] });
    const r19 = (await com19.app.inject('/api/v1/metricas/S11')).json() as { conversao: { status: string } };
    expect(r19.conversao.status).toBe('insuficiente');
  }, 60_000);

  it('L2: S2 real traz a nota e o resto do resultado fica igual', async () => {
    const { app } = await montar({ chamados: [chamado('1'), chamado('2')] });
    const r = (await app.inject('/api/v1/metricas/S2')).json() as { notas: string[]; prioridades: unknown[] };
    expect(r.notas).toEqual([NOTA_S2]);
    expect(r.prioridades.length).toBeGreaterThan(0);
    expect(SCHEMAS_RESULTADO.S2.safeParse(r).success).toBe(true);
  }, 60_000);

  it('D4 (Q-099-5b = A): S1 real traz a nota do primeiro atendimento, usa o primeiro comentário e valida no contrato', async () => {
    const aberto = new Date('2026-09-20T12:00:00Z');
    const { app } = await montar({ chamados: [chamado('1', { primeiro_atendimento_em: new Date('2026-09-20T12:30:00Z'), restaurado_em: new Date('2026-09-21T12:00:00Z'), data_finalizado: new Date('2026-09-21T12:00:00Z'), status: 'Concluído', aberto_em: aberto }), chamado('2')] });
    const r = await app.inject('/api/v1/metricas/S1');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const corpo = r.json() as { notas: string[]; prioridades: { prioridade: string; primeiroAtendimento: { n: number }; restauracao: { n: number } }[] };
    expect(corpo.notas).toEqual(['primeiro-atendimento-inclui-automatica']);
    expect(corpo).not.toHaveProperty('estado');
    // Um chamado fechado de P3 com primeiro comentário entra no n do primeiro atendimento; o aberto (sem comentário) não.
    const p3 = corpo.prioridades.find((x) => x.prioridade === 'P3')!;
    expect(p3.primeiroAtendimento.n).toBe(1);
    expect(p3.restauracao.n).toBe(1);
    expect(SCHEMAS_RESULTADO.S1.safeParse(r.json()).success).toBe(true);
  }, 60_000);

  it('E7.238 (S1 B do dono): S1 real mede só a escala P1 a P5 e conta as outras escalas e os sem prazo; sem a escala projetada responde sem dado real com o motivo', async () => {
    const fechado = (id: string, extra: Partial<LinhaChamado> = {}) => chamado(id, { status: 'Concluído', data_finalizado: new Date('2026-09-25T12:00:00Z'), primeiro_atendimento_em: new Date('2026-09-20T13:00:00Z'), restaurado_em: new Date('2026-09-25T12:00:00Z'), ...extra });
    const { app } = await montar({ chamados: [fechado('1'), fechado('2'), fechado('3', { escala_p: false }), fechado('4', { escala_p: false }), fechado('5', { prioridade: null, escala_p: null })] });
    const r = (await app.inject('/api/v1/metricas/S1')).json() as { base: { n: number }; foraDaMatriz: { outrasEscalas: number; semPrazo: number } };
    expect(r.base.n).toBe(2);
    expect(r.foraDaMatriz).toEqual({ outrasEscalas: 2, semPrazo: 1 });
    expect(SCHEMAS_RESULTADO.S1.safeParse(r).success).toBe(true);
    const pendente = await montar({ chamados: [fechado('1', { escala_p: null })] });
    const p = await pendente.app.inject('/api/v1/metricas/S1');
    expect(p.statusCode).toBe(200);
    expect(p.json()).toEqual({ estado: 'sem-dado-real', metrica: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA });
  }, 60_000);

  it('L18 (E3.298): S1 real sem os alvos carregados responde 200 "sem dado real" com o motivo (nenhum prazo é presumido); o modo mock não traz nota', async () => {
    const { app } = await montar({ chamados: [chamado('1')], semAlvos: true });
    const r = await app.inject('/api/v1/metricas/S1');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBe('sem-dado-real');
    expect(r.json()).toEqual({ estado: 'sem-dado-real', metrica: 'S1', motivo: MOTIVO_ALVOS_NAO_CARREGADOS });
    const m = (await (await mock()).inject('/api/v1/metricas/S1')).json() as { notas?: string[] };
    expect(m.notas).toBeUndefined();
  }, 60_000);

  it('D9: S12 real traz o volume, exceção de SLA null (nunca 0%) com a nota própria, e valida no contrato', async () => {
    const { app } = await montar({ chamados: [chamado('1'), chamado('2')] });
    const r = (await app.inject('/api/v1/metricas/S12')).json() as { notas: string[]; excecaoSla: unknown; campoDisponivel: boolean; meses: { total: number }[] };
    expect(r.excecaoSla).toBeNull();
    expect(r.notas).toEqual(['excecao-sla-s12-sem-fonte']);
    expect(r.campoDisponivel).toBe(true); // K-711: o S12 real passa a receber a extensão da reincidência (como o S8); a exceção de SLA segue null
    expect(r.meses.some((m) => m.total > 0)).toBe(true);
    expect(SCHEMAS_RESULTADO.S12.safeParse(r).success).toBe(true);
  }, 60_000);

  it('D9: modo mock mantém a taxa de exceção de SLA do S12 e não traz nota; a função pura não repete a nota nem toca outra métrica', async () => {
    const m = (await (await mock()).inject('/api/v1/metricas/S12')).json() as { notas?: string[]; excecaoSla: { status: string } | null };
    expect(m.notas).toBeUndefined();
    expect(m.excecaoSla).not.toBeNull();
    const { comNotaS12SemFonte } = await import('../src/modulos/metricas/parte-sem-dado.js');
    const nula = { meses: [], excecaoSla: null, notas: ['excecao-sla-s12-sem-fonte'] };
    expect(comNotaS12SemFonte('S12', nula)).toEqual(nula);
    const viva = { excecaoSla: { status: 'ok' } };
    expect(comNotaS12SemFonte('S12', viva)).toBe(viva);
    expect(comNotaS12SemFonte('S3', { excecaoSla: null })).toEqual({ excecaoSla: null });
  }, 60_000);

  it('L3: modo mock mantém o número do S3 e não traz nota; S4 real não ganha nota', async () => {
    const m = (await (await mock()).inject('/api/v1/metricas/S3')).json() as { notas?: string[]; meses: { ajustesManuais: unknown }[] };
    expect(m.notas).toBeUndefined();
    for (const x of m.meses) expect(typeof x.ajustesManuais).toBe('number');
    const s2 = (await (await mock()).inject('/api/v1/metricas/S2')).json() as { notas?: string[] };
    expect(s2.notas).toBeUndefined();
    const { app } = await montar({ chamados: [chamado('1')] });
    expect(JSON.stringify((await app.inject('/api/v1/metricas/S4')).json())).not.toContain(NOTA_S3);
  }, 60_000);

  it('L4: a função pura só troca ajustesManuais e anexa a nota, sem repetir nem apagar outra', async () => {
    const { semParteDeAjusteDePrioridade, comNotaExcecaoSlaSemFonte } = await import('../src/modulos/metricas/parte-sem-dado.js');
    const a = semParteDeAjusteDePrioridade('S3', { meses: [{ mes: '2026-09', total: 7, ajustesManuais: 0 }], janela: { total: 7 } }) as { meses: Record<string, unknown>[]; janela: unknown; notas: string[] };
    expect(a.meses).toEqual([{ mes: '2026-09', total: 7, ajustesManuais: null }]);
    expect(a.janela).toEqual({ total: 7 });
    expect(a.notas).toEqual([NOTA_S3]);
    expect((semParteDeAjusteDePrioridade('S3', a) as { notas: string[] }).notas).toEqual([NOTA_S3]);
    expect((comNotaExcecaoSlaSemFonte('S2', { prioridades: [] }) as { notas: string[] }).notas).toEqual([NOTA_S2]);
    // Pedido 077, L6a: a tendência de SLA traz a mesma nota e o resto do resultado fica igual; sem repetir.
    const t = comNotaExcecaoSlaSemFonte('TENDENCIA_SUST', { meses: [{ mes: '2026-09', volume: 3 }] }) as { meses: unknown[]; notas: string[] };
    expect(t.notas).toEqual([NOTA_S2]);
    expect(t.meses).toEqual([{ mes: '2026-09', volume: 3 }]);
    expect((comNotaExcecaoSlaSemFonte('TENDENCIA_SUST', t) as { notas: string[] }).notas).toEqual([NOTA_S2]);
    const fora = { a: 1 };
    expect(semParteDeAjusteDePrioridade('S4', fora)).toBe(fora);
    expect(semParteDeAjusteDePrioridade('TENDENCIA_FLUXO', fora)).toBe(fora);
  });
});

// Pedido 105 (E7.100): T1, T2, T4, T6, O6 e O24 separam pela prioridade nativa do BusinessMap (a coluna `severidade` já projetada de `dim_card`), na base real.
describe('pedido 105 (E7.100): classe pela prioridade nativa na base real', () => {
  const GRUPOS: [string | null, number][] = [['Crítica', 19], ['Alta', 20], ['Média', 20], ['Baixa', 19], [null, 7], ['Urgente', 2]];
  const cards = GRUPOS.flatMap(([sev, n], g) => Array.from({ length: n }, (_, i) => card(`P${g}-${i}`, 'História', { severidade: sev })));
  const porNivel = (j: { classes: { classe: string; n: number; estatistica?: { status: string } }[] }) => Object.fromEntries(j.classes.map((c) => [c.classe, c]));

  it('T1, T2, T6 e O6: fronteira 19 e 20 por nível; sem prioridade (nula e fora dos quatro níveis) fora e contada, nunca Média', async () => {
    const { app, d } = await montar({ cards, entregues: true, sle: true });
    for (const id of ['T1', 'T2', 'T6', 'O6'] as const) {
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      const j = r.json() as { classes: { classe: string; n: number; estatistica?: { status: string } }[]; semPrioridade: { n: number; total: number }; base: { n: number } };
      expect(SCHEMAS_RESULTADO[id].safeParse(j).success, id).toBe(true);
      const c = porNivel(j);
      expect([c.Crítica!.n, c.Alta!.n, c.Média!.n, c.Baixa!.n], id).toEqual([19, 20, 20, 19]);
      expect(j.semPrioridade, id).toEqual({ n: 9, total: 87 });
      expect(j.base.n, id).toBe(78);
      if (id !== 'T2' && id !== 'T6') {
        expect([c.Crítica!, c.Alta!, c.Média!, c.Baixa!].map((x) => x.estatistica!.status), id).toEqual(['insuficiente', 'ok', 'ok', 'insuficiente']);
      }
    }
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
  }, 60_000);

  it('T2 lê o SLE do nível (Média publicado, 20 entregas: publica); os outros níveis seguem sem SLE', async () => {
    const { app } = await montar({ cards, entregues: true, sle: true });
    const j = (await app.inject('/api/v1/metricas/T2')).json() as { classes: { classe: string; sle: { diasUteis: number } | null }[] };
    expect(porNivel(j as never).Média).toMatchObject({ sle: { diasUteis: 5 } });
    expect(porNivel(j as never).Alta).toMatchObject({ sle: null });
    expect(porNivel(j as never).Crítica).toMatchObject({ sle: null });
  }, 60_000);

  it('T4: uma linha por nível, sem total agregado, com a prioridade nula contada à parte', async () => {
    const { app } = await montar({ cards, entregues: true });
    const j = (await app.inject('/api/v1/metricas/T4')).json() as { classes: { classe: string; n: number }[]; semPrioridade: { n: number; total: number } } & Record<string, unknown>;
    expect(j.classes.map((c) => c.classe)).toEqual(['Crítica', 'Alta', 'Média', 'Baixa']);
    expect(j.semPrioridade.n).toBeGreaterThan(0);
    expect(j.semPrioridade.total).toBeGreaterThanOrEqual(j.semPrioridade.n);
    expect(Object.keys(j).sort()).toEqual(['base', 'classes', 'criterios', 'semPrioridade']);
  }, 60_000);

  it('O24: só a fila da prioridade Média; a nula fica fora e contada', async () => {
    const { app } = await montar({ cards });
    const j = (await app.inject('/api/v1/metricas/O24')).json() as { base: { n: number; unidade: string }; semPrioridade: { n: number; total: number } };
    expect(j.base.unidade).toBe('inícios da prioridade Média');
    expect(j.base.n).toBe(20);
    expect(j.semPrioridade.n).toBe(9);
    expect(j.semPrioridade.total).toBeGreaterThanOrEqual(9 + 20);
  }, 60_000);
});

// Pedido 105 (E7.68, D-T9 "T9 A"): o T9 é real. Frente adicionada = criada depois do início do projeto (derivada na leitura; a coluna
// `adicionado_apos_inicio_pai` nunca é gravada e vem false); projeto sem início fica fora, contado; avanço pelas frentes filhas.
describe('pedido 105 (E7.68): T9 com dado real', () => {
  const projeto = (id: string, extra: Partial<LinhaCard> = {}) => card(id, 'Melhoria', { granularidade: 'projeto', ...extra });
  const frente = (id: string, pai: string, criado: string, extra: Partial<LinhaCard> = {}) =>
    card(id, 'Melhoria', { granularidade: 'frente', card_pai: pai, criado_em: new Date(criado), ...extra });

  it('o T9 está no mapa real e a resposta traz o escopo pela regra do criado_em, sem ler o seed', async () => {
    expect(origemDaMetrica('T9')).toBe('real');
    const { app, d } = await montar({
      cards: [
        projeto('P1'), // iniciado em 2026-09-03
        frente('F1', 'P1', '2026-09-01T12:00:00Z', { concluido_em: new Date('2026-09-20T12:00:00Z') }), // criada antes: original (mesmo ligada depois)
        frente('F2', 'P1', '2026-09-10T12:00:00Z'), // criada depois: adicionada
        projeto('P2', { iniciado_em: null, comprometido_em: null }), // sem início: fora, contado
        frente('F3', 'P2', '2026-09-05T12:00:00Z'),
      ],
      entregues: ['F1'],
    });
    const r = await app.inject('/api/v1/metricas/T9');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    expect(SCHEMAS_RESULTADO.T9.safeParse(r.json()).success).toBe(true);
    const j = r.json();
    expect(j.projetos).toHaveLength(1);
    expect(j.projetos[0]).toMatchObject({ projetoId: 'P1', totalFrentes: 2, originais: 1, adicionadas: 1, concluidas: 1, avancoPct: 50, crescimentoEscopoPct: 100 });
    expect(j.projetosSemInicio).toBe(1);
    expect(j.projetosComEscopoCrescido).toBe(1);
    expect(r.headers['x-versao-criterio']).not.toBe('0');
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
  });

  it('sem nenhum projeto com frente a base é vazia e nunca inventa adicionadas', async () => {
    const { app } = await montar({ cards: [card('A', 'Bug interno')] });
    const j = (await app.inject('/api/v1/metricas/T9')).json();
    expect(j.projetos).toEqual([]);
    expect(j.projetosSemInicio).toBe(0);
  });
});

