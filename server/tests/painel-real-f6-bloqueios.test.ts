import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { MOTIVOS_BLOQUEIO, type MetricaId } from '@metricas-dspd/contratos';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import type { LinhaBloqueio } from '../src/modulos/metricas/repositorio.js';
import { AGORA, NO_SEED, REAL, banco, card, leituras, montar, seed, type OpcoesReal } from './apoio/painel-real-f6.js';
import { criarDublePg } from './duble-pg.js';
import { bancoDoMock } from './base-duble.js';

describe('pedido 075 6b: bloqueios com dado real na base real', () => {
  afterEach(() => { vi.doUnmock('@metricas-dspd/contratos'); vi.resetModules(); });
  const mock = async () => buildApp({ modoMock: true, db: criarDublePg(bancoDoMock(seed)).pool, agora: () => AGORA, nivelLog: 'silent' });
  const NOTA = 'bloqueio-sem-dado-real';
  const PESSOA_BASE = /respons[aá]vel|usu[aá]rio|pessoa|autor|owner|assignee|agente|e-?mail|ranking|bloquead[oa]s?[ _-]?por|blocked[ _-]?by|coment[aá]rio|comment|observa[cç]|observation|user[ _-]?id|motivo[ _-]?texto/i; // K-267: + "bloqueado por", "comentário" e "observação" (075, T2/T3); A2: + `user_id`/`userId` (T2) e `motivo_texto` (T3); 'equipe' fica de fora: `equipesConsideradas` é eco do filtro, não pessoa
  // A1: "quem" só como palavra inteira (início, depois de separador, ou `Quem` após minúscula em camelCase); nunca dentro de "esquema". Sem flag `i`, para distinguir a maiúscula do camelCase.
  const QUEM = /(?:^|[^A-Za-z])[Qq]uem(?![a-z])|(?<=[a-z])Quem(?![a-z])/;
  const PESSOA = { test: (k: string): boolean => PESSOA_BASE.test(k) || QUEM.test(k) };
  const bloq = (id: string, motivo: string, inicio: string, fim: string | null, horas: string | null): LinhaBloqueio =>
    ({ card_id: id, motivo, coluna_em_que_bloqueou: '3', fornecedor: null, inicio: new Date(inicio), fim: fim === null ? null : new Date(fim), duracao_horas_uteis: horas });
  const BLOQUEIOS = [
    bloq('A', MOTIVOS_BLOQUEIO[0], '2026-09-10T12:00:00Z', '2026-09-12T12:00:00Z', '16'),
    bloq('B', 'não classificado', '2026-09-20T12:00:00Z', null, null),
  ];
  const real = (o: OpcoesReal = {}) => montar({ ...o, cards: o.cards ?? [card('A', 'Bug interno'), card('B', 'História')], bloqueios: o.bloqueios ?? BLOQUEIOS });
  /** Todas as chaves de um corpo JSON, em qualquer profundidade (CA-075-11: nenhuma de pessoa). */
  const chaves = (v: unknown): string[] =>
    Array.isArray(v) ? v.flatMap(chaves) : v !== null && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...chaves(x)]) : [];

  it('S1: BLOQUEADOS responde com dado real (sem o estado), com o bloqueio aberto, e lê só a base real', async () => {
    const { app, d } = await real();
    const r = await app.inject('/api/v1/metricas/BLOQUEADOS');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const j = r.json() as { estado?: string; itens: { cardId: string; motivo: string }[] };
    expect(j.estado).toBeUndefined();
    expect(j.itens.map((i) => [i.cardId, i.motivo])).toEqual([['B', 'não classificado']]);
    expect(SCHEMAS_RESULTADO.BLOQUEADOS.safeParse(j).success).toBe(true);
    expect(leituras(d.chamadas, /FROM r_dspd_bm\.fato_bloqueio/)).toBe(1);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
  });

  it('S2: O1 real traz bloqueados numérico, sem a nota; a série só traz bloqueio a partir da data da versão de critério (antes, null)', async () => {
    const { app } = await real();
    const r = (await app.inject('/api/v1/metricas/O1')).json() as { notas?: string[]; hoje: { bloqueados: unknown }; serie: { data: string; bloqueados: unknown }[]; porTipoColuna: { bloqueados: unknown }[] };
    expect(r.notas ?? []).not.toContain(NOTA);
    expect(typeof r.hoje.bloqueados).toBe('number');
    for (const l of r.porTipoColuna) expect(typeof l.bloqueados).toBe('number');
    expect(SCHEMAS_RESULTADO.O1.safeParse(r).success).toBe(true);
    // Corte do 6a: a coleta é de 2026-10-09, antes de 2026-11-01; todo ponto da série é lacuna (nunca 0).
    expect(r.serie.length).toBeGreaterThan(0);
    for (const l of r.serie) expect(l.bloqueados, l.data).toBeNull();
  });

  it('S2b: com a coleta depois da data de critério, os pontos de 2026-11-01 em diante trazem número e os anteriores seguem null', async () => {
    const { app } = await real({ coleta: '2026-11-20T12:00:00Z' });
    const r = (await app.inject('/api/v1/metricas/O1')).json() as { serie: { data: string; bloqueados: unknown }[] };
    expect(r.serie.some((l) => l.data >= '2026-11-01')).toBe(true);
    expect(r.serie.some((l) => l.data < '2026-11-01')).toBe(true);
    for (const l of r.serie) {
      if (l.data < '2026-11-01') expect(l.bloqueados, l.data).toBeNull();
      else expect(typeof l.bloqueados, l.data).toBe('number');
    }
  });

  it('S3: O2 real sem a nota; os itens trazem o motivo do bloqueio aberto do card', async () => {
    const { app } = await real();
    const r = (await app.inject('/api/v1/metricas/O2')).json() as { notas?: string[]; itens: { cardId: string; bloqueioMotivo: unknown }[] };
    expect(r.notas ?? []).not.toContain(NOTA);
    expect(r.itens.find((i) => i.cardId === 'B')?.bloqueioMotivo).toBe('não classificado');
    expect(r.itens.find((i) => i.cardId === 'A')?.bloqueioMotivo).toBeNull(); // o bloqueio do A já fechou
    expect(SCHEMAS_RESULTADO.O2.safeParse(r).success).toBe(true);
  });

  it('S4: O5 real calcula (sem o estado) e, com menos de 20 itens por tipo, sai sem percentil (biblioteca)', async () => {
    const { app, d } = await real();
    const r = await app.inject('/api/v1/metricas/O5');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const j = r.json() as { estado?: string; tipos: { n: number; estatistica: { status: string } }[] };
    expect(j.estado).toBeUndefined();
    expect(Array.isArray(j.tipos)).toBe(true);
    for (const t of j.tipos) {
      expect(t.n, 'poucos itens').toBeLessThan(20);
      expect(t.estatistica.status).toBe('insuficiente');
    }
    expect(SCHEMAS_RESULTADO.O5.safeParse(j).success).toBe(true);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
  });

  it('S5: O19 real devolve os 12 motivos, "não classificado" por último; abaixo de 20 bloqueios por motivo sem percentil e sem percentual', async () => {
    const { app } = await real();
    const r = await app.inject('/api/v1/metricas/O19');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const j = r.json() as { motivos: { motivo: string; bloqueios: number; pctDoTotal: { status: string }; duracao: { status: string } }[]; abertosForaDaSoma: number };
    expect(j.motivos.map((m) => m.motivo)).toEqual([...MOTIVOS_BLOQUEIO, 'não classificado']);
    expect(j.motivos.find((m) => m.motivo === MOTIVOS_BLOQUEIO[0])?.bloqueios).toBe(1);
    expect(j.abertosForaDaSoma).toBe(1);
    for (const m of j.motivos) {
      expect(m.bloqueios).toBeLessThan(20);
      expect(m.pctDoTotal.status, m.motivo).toBe('insuficiente');
      expect(m.duracao.status, m.motivo).toBe('insuficiente');
    }
    expect(SCHEMAS_RESULTADO.O19.safeParse(j).success).toBe(true);
  });

  it('S6: CA-075-11, nenhuma chave de pessoa nas respostas de BLOQUEADOS, O1, O2, O5 e O19 (o que a exportação leva)', async () => {
    const { app } = await real();
    for (const id of ['BLOQUEADOS', 'O1', 'O2', 'O5', 'O19']) {
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(chaves(r.json()).filter((k) => PESSOA.test(k)), id).toEqual([]);
    }
  });

  it('S6b: K-267, a regex de pessoa pega cada termo novo numa resposta simulada e deixa passar as chaves reais', () => {
    const termos = ['bloqueadoPor', 'bloqueado_por', 'bloqueado por', 'bloqueadaPor', 'blockedBy', 'blocked_by', 'quem', 'quemBloqueou', 'comentario', 'comentário', 'comment', 'observacao', 'observação', 'observacoes', 'user_id', 'userId', 'user-id', 'user id', 'motivo_texto', 'motivoTexto', 'motivo-texto', 'bloqueadoQuem'];
    for (const t of termos) {
      const simulada = { itens: [{ cardId: 'B', motivo: 'x', aninhado: { [t]: 'Fulano' } }] };
      expect(chaves(simulada).filter((k) => PESSOA.test(k)), t).toEqual([t]);
    }
    // A1: "quem" dentro de outra palavra não é pego
    for (const t of ['esquema', 'esquemaVersao', 'requemado']) expect(PESSOA.test(t), t).toBe(false);
    // o que já era pego continua pego
    for (const t of ['responsavel', 'usuarioKey', 'assignee', 'email', 'ranking']) expect(PESSOA.test(t), t).toBe(true);
    // chaves legítimas de hoje não são pegas
    for (const t of ['bloqueados', 'bloqueadoHaDiasUteis', 'bloqueioMotivo', 'motivo', 'cardId']) expect(PESSOA.test(t), t).toBe(false);
  });

  it('S7: T12 é real (pedido 113, E18.138; teste próprio abaixo); T10 (pedido 105, E7.77) é real: total dos bloqueios encerrados de fornecedor, sem nome nem pessoa', async () => {
    const { app } = await real({ bloqueios: [...BLOQUEIOS, bloq('A', 'Aguardando fornecedor', '2026-09-14T12:00:00Z', '2026-09-15T12:00:00Z', '8'), bloq('A', 'Dependência Externa', '2026-09-14T12:00:00Z', '2026-09-15T12:00:00Z', '8'), bloq('A', 'Aguardando publicação GMUD', '2026-09-14T12:00:00Z', '2026-09-15T12:00:00Z', '8')] });
    const r = await app.inject('/api/v1/metricas/T10');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const j = r.json() as { fornecedores: unknown[]; esperaFornecedores: { bloqueios: number; diasUteis: number; duracao: { status: string; n: number } }; motivoSemFornecedores: string };
    expect(SCHEMAS_RESULTADO.T10.safeParse(j).success).toBe(true);
    expect(j.fornecedores).toEqual([]);
    // Motivos 14 e 11 (8 h cada) entram; o de outro motivo (o A de 16 h, o GMUD) e o aberto ficam fora.
    expect(j.esperaFornecedores.bloqueios).toBe(2);
    expect(j.esperaFornecedores.duracao).toMatchObject({ status: 'insuficiente', n: 2 });
    expect(j.motivoSemFornecedores).toBeTruthy();
    expect(chaves(j).filter((k) => PESSOA.test(k))).toEqual([]);
  });

  it('S8: modo mock (seed com bloqueios) segue calculando BLOQUEADOS e O1 com bloqueados > 0 na série, sem a nota', async () => {
    const app = await mock();
    const b = (await app.inject('/api/v1/metricas/BLOQUEADOS')).json() as { itens: unknown[]; estado?: string };
    expect(b.estado).toBeUndefined();
    expect(Array.isArray(b.itens)).toBe(true);
    const o1 = (await app.inject('/api/v1/metricas/O1')).json() as { notas?: string[]; hoje: { bloqueados: number }; serie: { bloqueados: number }[] };
    expect(o1.notas).toBeUndefined();
    expect(typeof o1.hoje.bloqueados).toBe('number');
    expect(o1.serie.some((l) => l.bloqueados > 0)).toBe(true);
  });

  it('S9: a nota bloqueio-sem-dado-real não existe mais; a base real não a emite e o O2 e o O5 passam sem mudança', async () => {
    const { semParteDeBloqueio } = await import('../src/modulos/metricas/parte-sem-dado.js');
    const fora = { a: 1 };
    for (const id of ['O2', 'O3', 'O5'] as MetricaId[]) expect(semParteDeBloqueio(id, fora), id).toBe(fora);
    const { app } = await real({ sle: true });
    for (const id of ['O1', 'O2', 'O3', 'O5', 'O19', 'BLOQUEADOS']) expect(JSON.stringify((await app.inject(`/api/v1/metricas/${id}`)).json()), id).not.toContain(NOTA);
  });

  it('S9b: CA-12, só pelo interruptor: desligado (reversão) o O1 sai com a parte de bloqueio nula, sem nota; o O2 sem nota; ligado, nenhuma nula no hoje', async () => {
    vi.resetModules();
    vi.doMock('@metricas-dspd/contratos', async (orig) => ({ ...(await orig<Record<string, unknown>>()), BLOQUEIOS_COM_DADO_REAL: false }));
    const { buildApp: buildDesligado } = await import('../src/app.js');
    const app = await buildDesligado({ db: criarDublePg(banco({ sle: true, bloqueios: BLOQUEIOS })).pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    const o1 = (await app.inject('/api/v1/metricas/O1')).json() as { notas?: string[]; hoje: { bloqueados: number | null }; serie: { bloqueados: number | null }[] };
    expect(o1.notas ?? []).not.toContain(NOTA);
    expect(o1.hoje.bloqueados).toBeNull();
    expect(o1.serie.every((l) => l.bloqueados === null)).toBe(true);
    expect(JSON.stringify((await app.inject('/api/v1/metricas/O2')).json())).not.toContain(NOTA);
    const { semParteDeBloqueio } = await import('../src/modulos/metricas/parte-sem-dado.js');
    expect(semParteDeBloqueio('O5', { a: 1 })).toEqual({ a: 1 });
  });

  it('S10: a versão de critério dos bloqueios (2026-11-01, anterior ao marco zero da T2.6) não marca O1, O2, O5, O19 nem BLOQUEADOS', async () => {
    const { marcacoesNoPeriodo } = await import('@metricas-dspd/metricas');
    for (const id of ['O1', 'O2', 'O5', 'O19', 'BLOQUEADOS'] as MetricaId[]) {
      const m = marcacoesNoPeriodo(id, { inicio: '2026-10-01', fim: '2026-11-10' }, []);
      expect(m.map((x) => x.id), id).not.toContain('criterio-2026-11-01-bloqueio-com-dado-real');
    }
    expect(marcacoesNoPeriodo('O3', { inicio: '2026-10-01', fim: '2026-11-10' }, []).map((x) => x.id)).not.toContain('criterio-2026-11-01-bloqueio-com-dado-real');
  });
});

// Pedido 069, L9-a (K-220): S3 e S2 sem zero falso enquanto `prioridade_ajustada_manualmente` não vem da fonte (ADR 0026).
