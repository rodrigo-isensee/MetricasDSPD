import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { METRICA_IDS, MOTIVO_ALVOS_NAO_CARREGADOS, MOTIVO_ESCALA_NAO_PROJETADA, MOTIVO_FLUXOS_PROC_NAO_CARREGADOS, origemDaMetrica, type MetricaId } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { ServicoMetricas } from '../src/modulos/metricas/index.js';
import { colunasDe, configBM, limitesDosTimes, montarBaseBM, type RefBM } from '../src/modulos/metricas/mapa.js';
import type { LinhaCard, LinhaChamado, LinhaColunaReal, LinhaSprint } from '../src/modulos/metricas/repositorio.js';
import { ORIGEM_REAL_ESPERADA } from './apoio/origem-real-esperada.js';
import { AC_REAL, AC_SEED, AGORA, COLUNAS, NA_REAL, NO_SEED, REAL, banco, card, chamado, col, leituras, montar, seed, type OpcoesReal } from './apoio/painel-real-f6.js';
import { criarDublePg, type Chamada } from './duble-pg.js';
import { bancoDoMock } from './base-duble.js';

describe('pedido 118 (K-621 e K-670): limite do O1 por pessoa, lido da view agregada', () => {
  const semLimiteNoBM = (c: Chamada) => (/FROM r_dspd_bm\.ref_coluna c/.test(c.texto) ? COLUNAS.map((k) => ({ ...k, limite_wip: 0 })) : null);
  const o1 = async (pessoasPorTime: { equipe: string; pessoas: number }[] | undefined, url: string) => {
    const inner = banco(pessoasPorTime === undefined ? {} : { pessoasPorTime });
    const d = criarDublePg((c) => semLimiteNoBM(c) ?? inner(c));
    const app = await buildApp({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    return { r: (await app.inject(url)).json() as { hoje: { limite: number } }, d };
  };
  it('time sem limite no BusinessMap usa 2 por pessoa (3 pessoas = 6), com uma equipe e sem filtro', async () => {
    const pessoas = [{ equipe: 'Time A', pessoas: 3 }];
    expect((await o1(pessoas, '/api/v1/metricas/O1?equipe=time-a')).r.hoje.limite).toBe(6);
    expect((await o1(pessoas, '/api/v1/metricas/O1')).r.hoje.limite).toBe(6);
  });
  it('K-737 (P-K621-1 = 1a): time de 1 pessoa fica sem limite calculado e a resposta traz o aviso do piso; 2 pessoas calculam 4 e não avisam', async () => {
    const um = (await o1([{ equipe: 'Time A', pessoas: 1 }], '/api/v1/metricas/O1?equipe=time-a')).r as { hoje: { limite: number }; avisoPisoTime?: { piso: number; times: string[] } };
    expect(um.hoje.limite).toBe(0);
    expect(um.avisoPisoTime).toEqual({ piso: 2, times: ['Time A'] });
    const dois = (await o1([{ equipe: 'Time A', pessoas: 2 }], '/api/v1/metricas/O1?equipe=time-a')).r as { hoje: { limite: number }; avisoPisoTime?: unknown };
    expect(dois.hoje.limite).toBe(4);
    expect(dois.avisoPisoTime).toBeUndefined();
  });
  it('A3 da segurança: time ausente da view (0 pessoas com horas em 28 dias) conta como 0, fica sem limite e recebe o mesmo aviso do time de 1 pessoa', async () => {
    const zero = (await o1([{ equipe: 'Outro time', pessoas: 5 }], '/api/v1/metricas/O1?equipe=time-a')).r as { hoje: { limite: number }; avisoPisoTime?: { piso: number; times: string[] } };
    expect(zero.hoje.limite).toBe(0);
    expect(zero.avisoPisoTime).toEqual({ piso: 2, times: ['Time A'] });
  });
  it('K-754 (A2 = a): view de horas vazia deixa o time sem limite no BusinessMap sem informação, sem o aviso do piso; view com dados de outro time segue com o aviso', async () => {
    const vazia = (await o1([], '/api/v1/metricas/O1?equipe=time-a')).r as { hoje: { limite: number }; avisoPisoTime?: unknown; semFonteHoras?: { times: string[] } };
    expect(vazia.hoje.limite).toBe(0);
    expect(vazia.avisoPisoTime).toBeUndefined();
    expect(vazia.semFonteHoras).toEqual({ times: ['Time A'] });
    expect(SCHEMAS_RESULTADO.O1.safeParse(vazia).success).toBe(true);
    const outro = (await o1([{ equipe: 'Outro time', pessoas: 5 }], '/api/v1/metricas/O1?equipe=time-a')).r as { semFonteHoras?: unknown };
    expect(outro.semFonteHoras).toBeUndefined();
  });
  it('A9 do review e A1 do QA: time com limite no BusinessMap não usa o piso nem avisa, mesmo com 1 pessoa ou 0 na view', async () => {
    const comLimiteNoBM = (c: Chamada) => (/FROM r_dspd_bm\.ref_coluna c/.test(c.texto) ? COLUNAS.map((k) => ({ ...k, limite_wip: k.coluna_id === '3' ? 3 : 0, equipe: 'Time A' })) : null);
    for (const pessoasPorTime of [[{ equipe: 'Time A', pessoas: 1 }], [{ equipe: 'Outro time', pessoas: 5 }]]) {
      const inner = banco({ pessoasPorTime });
      const d = criarDublePg((c) => comLimiteNoBM(c) ?? inner(c));
      const app = await buildApp({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
      const r = (await app.inject('/api/v1/metricas/O1?equipe=time-a')).json() as { hoje: { limite: number }; avisoPisoTime?: unknown };
      expect(r.hoje.limite).toBe(3);
      expect(r.avisoPisoTime).toBeUndefined();
    }
  });
  it('sem a contagem (view vazia) o limite segue sem definir; a leitura toca só a view agregada, nunca fato_apontamento nem pessoa_ref', async () => {
    const { r, d } = await o1(undefined, '/api/v1/metricas/O1');
    expect(r.hoje.limite).toBe(0);
    const lidas = d.chamadas.filter((c) => c.texto.includes('vw_pessoas_por_time'));
    expect(lidas.length).toBeGreaterThan(0);
    for (const c of d.chamadas) expect(c.texto).not.toMatch(/pessoa_ref|fato_apontamento/);
  });
});

describe('pedido 113 (E18.138, decisão 44b): T12 com dado real e a linha "Área não informada"', () => {
  it('todas as demandas (sem área solicitante) ficam numa só linha "Área não informada", com o total certo e a nota; sem pessoa nem equipe', async () => {
    const cards = Array.from({ length: 25 }, (_, i) => card(`D${i}`, 'Melhoria', { criado_em: new Date(`2026-08-${String((i % 27) + 1).padStart(2, '0')}T12:00:00Z`) }));
    const { app } = await montar({ cards });
    const r = await app.inject('/api/v1/metricas/T12');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-estado-dado']).toBeUndefined();
    const j = r.json() as { areas: { area: string; taxa: { n: number } }[]; total: { n: number }; notas?: string[] };
    expect(SCHEMAS_RESULTADO.T12.safeParse(j).success).toBe(true);
    expect(j.areas.map((a) => [a.area, a.taxa.n])).toEqual([['Área não informada', 25]]);
    expect(j.total.n).toBe(25);
    // E18.188: a guarda tira a chave `notas` até o front fixar os contratos 0.7.0 (a volta com a constante `true` está em guarda-t12.test.ts).
    expect('notas' in j).toBe(false);
    expect(JSON.stringify(j)).not.toContain('Time A');
  }, 60_000);
});

describe('pedido 105 (E7.64): T11 com dado real pelo dim_card', () => {
  const demandas = (n: number, extra: Partial<LinhaCard> = {}): LinhaCard[] =>
    Array.from({ length: n }, (_, i) => card(`D${i}`, 'Melhoria', { criado_em: new Date(`2026-08-${String((i % 27) + 1).padStart(2, '0')}T12:00:00Z`), ...extra }));
  type R = { base: { n: number }; anos: { ano: number; meses: { mes: number; entradas: number | null }[] }[]; mediaMensal: number | null };
  const t11 = async (cards: LinhaCard[]) => {
    const { app, d } = await montar({ cards });
    const r = await app.inject('/api/v1/metricas/T11');
    expect(r.statusCode).toBe(200);
    return { r, j: r.json() as R, d };
  };

  it('T11 está no mapa real, lê só a base real e passa no schema', async () => {
    expect(origemDaMetrica('T11')).toBe('real');
    const { r, j, d } = await t11(demandas(20));
    expect(r.headers['x-estado-dado']).toBeUndefined();
    expect(SCHEMAS_RESULTADO.T11.safeParse(j).success).toBe(true);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
    expect(j.anos.find((a) => a.ano === 2026)?.meses.find((m) => m.mes === 8)?.entradas).toBe(20);
  });

  it('fronteira 19 e 20: com 19 demandas não publica (vazio, n = 19); com 20 publica', async () => {
    const com19 = (await t11(demandas(19))).j;
    expect(com19.anos).toEqual([]);
    expect(com19.mediaMensal).toBeNull();
    expect(com19.base.n).toBe(19);
    expect((await t11(demandas(20))).j.base.n).toBe(20);
  });

  it('a regra de chegada é a do T4 e do O7: Bug interno, frente, projeto e subtarefa e excluído ficam fora; arquivado entra', async () => {
    const cards = [
      ...demandas(18),
      card('ARQ', 'Melhoria', { arquivado_em: new Date('2026-09-05T12:00:00Z') }),
      card('EXC', 'Melhoria', { excluido_em: new Date('2026-09-05T12:00:00Z') }),
      card('NOVA', 'Defeito em produção'),
      card('BUG', 'Bug interno'),
      card('FRE', 'Melhoria', { granularidade: 'frente' }),
      card('PRJ', 'Melhoria', { granularidade: 'projeto' }),
      card('SUB', 'Melhoria', { eh_subtarefa: true }),
    ];
    // 18 + ARQ + NOVA = 20; o EXC (excluído, não entregue) não conta, como no O7 e no T4.
    const { j } = await t11(cards);
    expect(j.base.n).toBe(20);
    const semExcluido = (await t11(cards.filter((c) => c.card_id !== 'ARQ'))).j;
    expect(semExcluido.base.n).toBe(19);
  });
});

describe('pedido 105 (E7.499, D-T8 "A"): T8 com dado real pelas sprints e pelo vínculo dos filhos', () => {
  const sprint = (i: number, extra: Partial<LinhaSprint> = {}): LinhaSprint => ({
    sprint_id: `S${i}`, inicio_em: new Date('2026-09-02T12:00:00Z'), fim_em: new Date('2026-09-10T12:00:00Z'), ...extra,
  });
  /** n sprints iguais (7 dias úteis), um filho planejado (criado em 01/09) e entregue em 08/09 em cada. */
  const mundo = (n: number) => ({
    cards: Array.from({ length: n }, (_, i) => card(`F${i}`, 'Melhoria')),
    sprints: Array.from({ length: n }, (_, i) => sprint(i)),
    sprintFilhos: Array.from({ length: n }, (_, i) => ({ sprint_id: `S${i}`, filho_id: `F${i}` })),
    entregues: true,
  });
  type R = {
    base: { n: number; unidade: string };
    sprints: { sprintId: string; nome: string; comprometidos: number; entreguesDoComprometido: number; entradaNaoPlanejada: number }[];
    agregado: { entreguePct: { status: string }; naoPlanejadoPct: { status: string } };
    foraDaConta?: { semDatas: number; acimaDoTeto: number; tetoDiasUteis: number };
    sprintsNoRecorte?: number;
  };
  const t8 = async (o: OpcoesReal) => {
    const { app, d } = await montar(o);
    const r = await app.inject('/api/v1/metricas/T8');
    expect(r.statusCode).toBe(200);
    return { r, j: r.json() as R, d };
  };

  it('T8 está no mapa real, lê só a base real e passa no schema; o nome da sprint é só o id (nunca o título)', async () => {
    expect(origemDaMetrica('T8')).toBe('real');
    const { r, j, d } = await t8(mundo(20));
    expect(r.headers['x-estado-dado']).toBeUndefined();
    expect(SCHEMAS_RESULTADO.T8.safeParse(j).success).toBe(true);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
    expect(j.sprintsNoRecorte).toBe(20);
    expect(j.sprints).toHaveLength(20);
    expect(j.sprints[0]).toMatchObject({ sprintId: 'S0', nome: 'Sprint S0', comprometidos: 1, entreguesDoComprometido: 1, entradaNaoPlanejada: 0 });
    expect(j.agregado.entreguePct.status).toBe('ok');
  });

  it('com 19 sprints no recorte não publica estatística (só a contagem)', async () => {
    const com19 = (await t8(mundo(19))).j;
    expect(com19.sprints).toEqual([]);
    expect(com19.sprintsNoRecorte).toBe(19);
    expect(com19.agregado.entreguePct.status).toBe('insuficiente');
    expect(com19.agregado.naoPlanejadoPct.status).toBe('insuficiente');
  });

  it('sem as duas datas ou acima de 30 dias úteis: fora da conta, contada à parte, sem derrubar as demais', async () => {
    const m = mundo(20);
    const extras = [
      sprint(30, { inicio_em: null }), sprint(31, { fim_em: null }),
      sprint(32, { inicio_em: new Date('2026-07-20T12:00:00Z'), fim_em: new Date('2026-09-30T12:00:00Z') }),
    ];
    const { j } = await t8({
      ...m, cards: [...m.cards, card('G0', 'Melhoria'), card('G1', 'Melhoria'), card('G2', 'Melhoria')], sprints: [...m.sprints, ...extras],
      sprintFilhos: [...m.sprintFilhos, ...extras.map((s, i) => ({ sprint_id: s.sprint_id, filho_id: `G${i}` }))],
    });
    // E7.536: S31 (sem first_end) não tem conclusão para recortar e não entra na contagem
    expect(j.foraDaConta).toEqual({ semDatas: 1, acimaDoTeto: 1, tetoDiasUteis: 30 });
    expect(j.sprintsNoRecorte).toBe(20);
    expect(j.sprints.map((x) => x.sprintId)).not.toContain('S32');
  });

  it('sem sprint na base: vazio, nunca 0%', async () => {
    const { j } = await t8({});
    expect(j.sprints).toEqual([]);
    expect(j.sprintsNoRecorte).toBe(0);
    expect(j.agregado.entreguePct.status).toBe('insuficiente');
  });
});

describe('pedido 105 (E7.504): T15 tamanho das sprints, pela mesma janela do T8', () => {
  const sprint = (i: number, extra: Partial<LinhaSprint> = {}): LinhaSprint => ({
    sprint_id: `S${i}`, inicio_em: new Date('2026-09-02T12:00:00Z'), fim_em: new Date('2026-09-10T12:00:00Z'), ...extra,
  });
  const mundo = (n: number) => ({
    cards: Array.from({ length: n }, (_, i) => card(`F${i}`, 'Melhoria')),
    sprints: Array.from({ length: n }, (_, i) => sprint(i)),
    sprintFilhos: Array.from({ length: n }, (_, i) => ({ sprint_id: `S${i}`, filho_id: `F${i}` })),
    entregues: true,
  });
  type R = {
    base: { n: number; unidade: string };
    sprintsNoRecorte: number;
    estatistica: { status: string; n: number; valor?: { p50: number; p85: number; p95: number; media: number } };
    foraDaConta: { semDatas: number; acimaDoTeto: number; tetoDiasUteis: number };
  };
  const t15 = async (o: OpcoesReal) => {
    const { app, d } = await montar(o);
    const r = await app.inject('/api/v1/metricas/T15');
    expect(r.statusCode).toBe(200);
    return { r, j: r.json() as R, d };
  };

  it('T15 está no mapa real, lê só a base real e passa no schema; P50, P85 e média juntos em dias úteis', async () => {
    expect(origemDaMetrica('T15')).toBe('real');
    const { r, j, d } = await t15(mundo(20));
    expect(r.headers['x-estado-dado']).toBeUndefined();
    expect(SCHEMAS_RESULTADO.T15.safeParse(j).success).toBe(true);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
    expect(j.sprintsNoRecorte).toBe(20);
    expect(j.estatistica.status).toBe('ok');
    expect(j.estatistica.valor).toEqual({ p50: 6, p85: 6, p95: 6, media: 6 }); // 02/09 a 10/09, menos o feriado de 07/09;
  });

  it('com 19 sprints a estatística sai insuficiente (amostra pequena), com o valor e o aviso', async () => {
    const { j } = await t15(mundo(19));
    expect(j.sprintsNoRecorte).toBe(19);
    expect(j.estatistica.status).toBe('insuficiente');
    expect(j.estatistica.valor).toEqual({ p50: 6, p85: 6, p95: 6, media: 6 }); // mesmas sprints do caso de 20
  });

  it('sem as duas datas ou acima de 30 dias úteis: fora da conta e contada, igual ao T8', async () => {
    const m = mundo(20);
    const extras = [
      sprint(30, { inicio_em: null }), sprint(31, { fim_em: null }),
      sprint(32, { inicio_em: new Date('2026-07-20T12:00:00Z'), fim_em: new Date('2026-09-30T12:00:00Z') }),
    ];
    const { j } = await t15({
      ...m, cards: [...m.cards, card('G0', 'Melhoria'), card('G1', 'Melhoria'), card('G2', 'Melhoria')], sprints: [...m.sprints, ...extras],
      sprintFilhos: [...m.sprintFilhos, ...extras.map((s, i) => ({ sprint_id: s.sprint_id, filho_id: `G${i}` }))],
    });
    // E7.536: S31 (sem first_end) não tem conclusão para recortar e não entra na contagem; S30 (sem início) é contada
    expect(j.foraDaConta).toEqual({ semDatas: 1, acimaDoTeto: 1, tetoDiasUteis: 30 });
    expect(j.sprintsNoRecorte).toBe(20);
  });

  it('sem sprint na base: zero e insuficiente', async () => {
    const { j } = await t15({});
    expect(j.sprintsNoRecorte).toBe(0);
    expect(j.estatistica.status).toBe('insuficiente');
  });
});

describe('pedido 060 (P2 e P3): a API lê só a base real e o mapa de origem é um portão', () => {
  it('métrica real lê só a base real; métrica fora do mapa responde "sem dado real" sem ler base nenhuma', async () => {
    const real = await montar();
    const r = await real.app.inject('/api/v1/metricas/O1');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-data-referencia']).toBe('2026-10-09');
    expect(leituras(real.d.chamadas, NA_REAL)).toBe(1);
    expect(leituras(real.d.chamadas, NO_SEED)).toBe(0);

    const fora = await montar();
    const m = await fora.app.inject('/api/v1/metricas/O26');
    expect(m.statusCode).toBe(200);
    expect(m.headers['x-estado-dado']).toBe('sem-dado-real');
    expect(m.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'O26' });
    expect(fora.d.chamadas).toHaveLength(0);
  });

  it('as origens do mapa decidem: as reais calculam na base real; as demais respondem sem dado real, sem nenhuma leitura de seed', async () => {
    const { app, d } = await montar({ sle: true });
    for (const id of ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9', 'O10', 'O11', 'O13', 'O14', 'O19', 'O21', 'O25', 'E4', 'T10', 'T12', 'BLOQUEADOS', 'EI_FL1', 'S1'] as MetricaId[]) {
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(ORIGEM_REAL_ESPERADA, id).toContain(id);
      expect(r.statusCode, id).toBe(200);
      expect(r.headers['x-estado-dado'], id).toBeUndefined();
      expect(SCHEMAS_RESULTADO[id].safeParse(r.json()).success, id).toBe(true);
    }
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
    const antes = d.chamadas.length;
    for (const id of ['O26', 'E2'] as MetricaId[]) {
      expect(ORIGEM_REAL_ESPERADA, id).not.toContain(id);
      expect(origemDaMetrica(id), id).toBe('sem-dado');
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(r.json(), id).toMatchObject({ estado: 'sem-dado-real', metrica: id });
    }
    expect(d.chamadas.length).toBe(antes);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
  }, 60_000);

  it('a VISAO_GERAL sem alvos de prioridade responde "sem dado real" com o motivo dos alvos, nunca o 503 de referência ausente', async () => {
    const { app } = await montar({ chamados: [chamado('1')], semAlvos: true });
    const r = await app.inject('/api/v1/metricas/VISAO_GERAL');
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'VISAO_GERAL', motivo: MOTIVO_ALVOS_NAO_CARREGADOS });
  });

  it('110 E2.321: a VISAO_GERAL real compõe só as partes de métricas reais; Estratégico sai (o FL2 entrou com o L1 e o FL3 com o L3) sem dado com o motivo, sem número', async () => {
    expect(origemDaMetrica('VISAO_GERAL')).toBe('real');
    const { app } = await montar({ sle: true });
    const r = await app.inject('/api/v1/metricas/VISAO_GERAL');
    expect(r.statusCode).toBe(200);
    const b = r.json();
    expect(b.estado).toBeUndefined();
    expect(SCHEMAS_RESULTADO.VISAO_GERAL.safeParse(b).success).toBe(true);
    expect(b.niveis.map((n: { nivel: string }) => n.nivel)).toEqual(['operacional', 'tatico', 'estrategico', 'sustentacao']);
    expect(b.esperaInvisivel.map((e: { nivel: string }) => e.nivel)).toEqual(['FL1', 'FL2', 'FL3', 'SUST']);
    expect(b.alertas.some((a: { metrica: string }) => a.metrica === 'E2' || a.metrica === 'E3')).toBe(false);
    expect(b.semDadoReal).toEqual([
      { parte: 'estrategico', motivo: 'fonte real ainda não definida' },
    ]);
  });

  it('110 E2.330 (A1, S1 B): a VISAO_GERAL real sem escala_p não traz o indicador nem o alerta S1 e registra a parte S1 com o motivo; com escala segue igual', async () => {
    const fechado = (id: string, extra: Partial<LinhaChamado> = {}) => chamado(id, { status: 'Concluído', data_finalizado: new Date('2026-09-25T12:00:00Z'), primeiro_atendimento_em: new Date('2026-09-20T13:00:00Z'), restaurado_em: new Date('2026-09-25T12:00:00Z'), ...extra });
    type VG = { niveis: { nivel: string; indicadores: { codigo: string }[] }[]; alertas: { codigo: string }[]; semDadoReal?: { parte: string; motivo: string }[] };
    const sem = (await (await montar({ chamados: [fechado('1', { escala_p: null }), fechado('2')], sle: true })).app.inject('/api/v1/metricas/VISAO_GERAL')).json() as VG;
    expect(SCHEMAS_RESULTADO.VISAO_GERAL.safeParse(sem).success).toBe(true);
    const sust = sem.niveis.find((n) => n.nivel === 'sustentacao') as VG['niveis'][number];
    expect(sust.indicadores.map((i) => i.codigo)).toEqual(['S2', 'S2_P1']);
    expect(sem.alertas.some((a) => a.codigo === 'S1_MEDIANA_ACIMA_ALVO')).toBe(false);
    expect(sem.semDadoReal).toContainEqual({ parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA });
    const com = (await (await montar({ chamados: [fechado('1'), fechado('2')], sle: true })).app.inject('/api/v1/metricas/VISAO_GERAL')).json() as VG;
    expect((com.niveis.find((n) => n.nivel === 'sustentacao') as VG['niveis'][number]).indicadores.map((i) => i.codigo)).toEqual(['S2', 'S1', 'S2_P1']);
    expect(com.semDadoReal?.some((x) => x.parte === 'S1')).toBe(false);
  }, 60_000);

  it('T-S1: toda métrica fora do mapa real responde 200 sem número e sem simulavel; a real não tem estado nem simulavel', async () => {
    const { app } = await montar({ sle: true });
    for (const id of METRICA_IDS.filter((m) => origemDaMetrica(m) !== 'real')) {
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      const corpo = r.json();
      expect(Object.keys(corpo).sort(), id).toEqual(['estado', 'metrica', 'motivo']);
    }
    for (const id of ['O3', 'O4'] as MetricaId[]) {
      const corpo = (await app.inject(`/api/v1/metricas/${id}`)).json();
      expect(corpo, id).not.toHaveProperty('estado');
      expect(corpo, id).not.toHaveProperty('simulavel');
    }
  }, 60_000);

  it('o estado "sem dado real" leva cache e ETag como as demais, a data pedida vale e data futura segue 400 (nada é lido)', async () => {
    const { app, d } = await montar();
    const r = await app.inject('/api/v1/metricas/E2?dataReferencia=2026-10-01');
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('private, max-age=60');
    expect(r.headers['x-data-referencia']).toBe('2026-10-01');
    expect(r.headers['x-versao-criterio']).toBe('0');
    const etag = String(r.headers.etag);
    expect((await app.inject({ url: '/api/v1/metricas/E2?dataReferencia=2026-10-01', headers: { 'if-none-match': etag } })).statusCode).toBe(304);
    expect((await app.inject('/api/v1/metricas/E2?dataReferencia=2026-10-11')).statusCode).toBe(400);
    expect(d.chamadas).toHaveLength(0);
  });

  it('toda métrica fora do mapa real tem motivo e nenhuma carrega número (ids do contrato inteiros)', async () => {
    const { app, d } = await montar();
    const fora = METRICA_IDS.filter((id) => origemDaMetrica(id) !== 'real');
    expect(fora.length).toBeGreaterThan(0);
    for (const id of fora) {
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      const j = r.json() as { estado: string; motivo: string };
      expect(Object.keys(j).sort(), id).toEqual(['estado', 'metrica', 'motivo']);
      expect(j.motivo.length, id).toBeGreaterThan(0);
    }
    expect(d.chamadas).toHaveLength(0);
  }, 60_000);

  it('sustentação (E2.115): S1 (D4), S2, S3, S4, S8, S9, S10 e S12 leem só a base real do Acelerato; EI_SUST (pedido 105, E7.243) é real; S5, S6, S7 e S11 são reais, mas sem os fluxos do PROC carregados respondem sem dado real com o motivo; nunca o seed', async () => {
    const { app, d } = await montar({ chamados: [chamado('1', { reincidente_90d: 'sim' }), chamado('2'), chamado('3', { reincidente_90d: 'sem_resposta' })] });
    for (const id of ['S1', 'S2', 'S3', 'S4', 'S8', 'S9', 'S10', 'S12'] as MetricaId[]) {
      expect(origemDaMetrica(id), id).toBe('real');
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(SCHEMAS_RESULTADO[id].safeParse(r.json()).success, id).toBe(true);
    }
    expect(leituras(d.chamadas, AC_REAL)).toBe(1);
    expect(leituras(d.chamadas, AC_SEED)).toBe(0);
    expect(leituras(d.chamadas, NO_SEED)).toBe(0);
    expect(leituras(d.chamadas, NA_REAL)).toBe(0); // sustentação não lê o BusinessMap (domínios separados)
    for (const id of ['S5', 'S6', 'S7', 'S11'] as MetricaId[]) {
      expect(origemDaMetrica(id), id).toBe('real');
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(r.json(), id).toEqual({ estado: 'sem-dado-real', metrica: id, motivo: MOTIVO_FLUXOS_PROC_NAO_CARREGADOS });
    }
    for (const id of ['EI_SUST'] as MetricaId[]) {
      expect(origemDaMetrica(id), id).toBe('real');
      const r = await app.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(r.json(), id).not.toHaveProperty('estado');
      expect(SCHEMAS_RESULTADO[id].safeParse(r.json()).success, id).toBe(true);
    }
    expect(leituras(d.chamadas, AC_SEED)).toBe(0);
    expect(leituras(d.chamadas, AC_REAL)).toBe(1);
  }, 60_000);

  it('S8 na base real usa o campo dos 90 dias da coleta (nunca o mock): cobertura e reabertura vêm dos chamados reais', async () => {
    const { app } = await montar({ chamados: [chamado('1', { reincidente_90d: 'sim' }), chamado('2'), chamado('3', { reincidente_90d: 'sem_resposta' })] });
    const r = (await app.inject('/api/v1/metricas/S8')).json() as { campoDisponivel: boolean; cobertura: { n: number; total: number } };
    expect(r.campoDisponivel).toBe(true);
    expect(r.cobertura).toEqual({ n: 2, total: 3 }); // o sem_resposta sai (066)
  });

  it('K-711: S12 na base real recebe a mesma extensão do S8 (campo disponível e cobertura iguais); sem o campo projetado, os dois sem campo', async () => {
    const { app } = await montar({ chamados: [chamado('1', { reincidente_90d: 'sim' }), chamado('2'), chamado('3', { reincidente_90d: 'sem_resposta' })] });
    const s8 = (await app.inject('/api/v1/metricas/S8')).json() as { campoDisponivel: boolean; cobertura: { n: number; total: number } };
    const s12 = (await app.inject('/api/v1/metricas/S12')).json() as { campoDisponivel: boolean; cobertura: { n: number; total: number } };
    expect(s12.campoDisponivel).toBe(true);
    expect(s12.campoDisponivel).toBe(s8.campoDisponivel);
    expect(s12.cobertura).toEqual(s8.cobertura);
    const { app: semCampo } = await montar({ chamados: [chamado('1', { reincidente_90d: null }), chamado('2', { reincidente_90d: null })] });
    expect(((await semCampo.inject('/api/v1/metricas/S12')).json() as { campoDisponivel: boolean }).campoDisponivel).toBe(false);
  });

  it('S8 na base real sem nenhum chamado com o campo projetado sai "sem campo", nunca 0%', async () => {
    const { app } = await montar({ chamados: [chamado('1', { reincidente_90d: null }), chamado('2', { reincidente_90d: null })] });
    const r = (await app.inject('/api/v1/metricas/S8')).json() as { campoDisponivel: boolean };
    expect(r.campoDisponivel).toBe(false);
  });

  it('o aquecimento carrega a base real uma vez, não toca métrica fora do mapa e depois nenhuma métrica volta ao banco', async () => {
    const d = criarDublePg(banco({ sle: true }));
    const app = await buildApp({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent', aquecer: true });
    await app.ready();
    const aposSubir = d.chamadas.length;
    expect(leituras(d.chamadas, NO_SEED) + leituras(d.chamadas, AC_SEED)).toBe(0);
    for (const id of METRICA_IDS.filter((m) => origemDaMetrica(m) === 'real' && m !== 'PV1')) expect((await app.inject(`/api/v1/metricas/${id}`)).statusCode, id).toBe(200);
    expect(d.chamadas.length).toBe(aposSubir);
    expect(leituras(d.chamadas, NA_REAL)).toBe(1);
  }, 60_000);

  it('modo mock explícito (só testes e homologação): lê S como seed, sem o portão do mapa, com as colunas e a lista de equipes antigas, e marca o selo no cabeçalho', async () => {
    const d = criarDublePg(bancoDoMock(seed));
    const app = await buildApp({ modoMock: true, db: d.pool, agora: () => AGORA, nivelLog: 'silent' });
    const r = await app.inject('/api/v1/metricas/O1');
    expect(r.statusCode).toBe(200);
    expect(r.headers['x-dados-ficticios']).toBe('1');
    const fora = await app.inject('/api/v1/metricas/O14');
    expect(fora.statusCode).toBe(200);
    expect(fora.json()).not.toHaveProperty('estado');
    expect(d.chamadas.some((c) => c.texto.includes('ref_time'))).toBe(false);
  });

  it('sem o modo mock a resposta não leva o selo de dados fictícios', async () => {
    const { app } = await montar();
    expect((await app.inject('/api/v1/metricas/O1')).headers['x-dados-ficticios']).toBeUndefined();
  });
});

describe('F6: tipo do card, tipo da coluna na leitura e O1 pelo limite da coluna', () => {
  it('a coluna sem tipo no fato ganha o tipo da versão vigente e o card entra no WIP; O1 mostra o limite da coluna e o do time', async () => {
    const { app } = await montar();
    const r = (await app.inject('/api/v1/metricas/O1?equipe=time-a')).json() as { hoje: { total: number; limite: number }; porColuna: { coluna: string; itens: number; limite: number | null }[] };
    expect(r.hoje).toMatchObject({ total: 2, limite: 3 });
    expect(r.porColuna).toEqual([{ coluna: 'Em desenvolvimento', tipoColuna: 'execucao', itens: 2, bloqueados: 0, limite: 3 }]);
  });

  it('sem coluna com limite (0), o O1 mostra o WIP sem limite', async () => {
    const base = banco(); // uma vez só: banco() monta o doble do seed inteiro e, chamado por consulta, levava ~6 s
    const d = criarDublePg((c) => (/FROM r_dspd_bm\.ref_coluna c/.test(c.texto) ? COLUNAS.map((k) => ({ ...k, limite_wip: 0 })) : base(c)));
    const app = await buildApp({ db: d.pool, S: REAL, agora: () => AGORA, nivelLog: 'silent' });
    const r = (await app.inject('/api/v1/metricas/O1?equipe=time-a')).json() as { hoje: { limite: number; acimaDoLimite: number }; statusMeta: string; porColuna: { limite: number | null }[] };
    expect(r.hoje).toMatchObject({ limite: 0, acimaDoLimite: 0 });
    expect(r.statusMeta).toBe('sem-referencia');
    expect(r.porColuna[0]!.limite).toBeNull();
  });

  it('card sem tipo (não item) fica fora do contexto e o log leva só a contagem; tipo com nome real entra (113 E13.20)', async () => {
    const linhas: string[] = [];
    // a transição do card sem quadro usa o quadro dele (nenhum), sem erro
    const { app } = await montar({ cards: [card('A', 'Bug interno'), card('S', null), card('N', null), card('Z', 'Melhoria', { quadro_id: null })] }, { linhas });
    const r = (await app.inject('/api/v1/metricas/O1?equipe=time-a')).json() as { hoje: { total: number } };
    expect(r.hoje.total).toBe(1); // o card sem quadro não casa coluna nenhuma (sem papel conhecido, não se infere)
    const aviso = linhas.map((l) => JSON.parse(l) as Record<string, unknown>).find((l) => l.cardsForaDoContrato !== undefined);
    expect(aviso).toMatchObject({ cardsForaDoContrato: 2 });
  });

  it('o serviço sozinho (sem log) também deixa o card fora, sem erro', async () => {
    const d = criarDublePg(banco({ cards: [card('S', null)] }));
    const s = new ServicoMetricas({ db: d.pool, S: REAL });
    const r = await s.calcular('O1', { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }, {}, AGORA);
    expect((r.resultado as { hoje: { total: number } }).hoje.total).toBe(0);
  });
});

describe('F6: O3 e a nota de SLE não definido (H-24)', () => {
  it('sem SLE na base real, o O3 sai com os percentis e a nota; com SLE, sem nota; no modo mock nunca', async () => {
    const sem = await montar();
    const a = (await sem.app.inject('/api/v1/metricas/O3')).json() as { notas?: string[] };
    expect(a.notas).toEqual(['sle-nao-definido']);
    const com = await montar({ sle: true });
    expect((await com.app.inject('/api/v1/metricas/O3')).json()).not.toHaveProperty('notas');
    const base = criarDublePg(bancoDoMock(seed));
    const unica = await buildApp({ modoMock: true, db: base.pool, agora: () => AGORA, nivelLog: 'silent' });
    expect((await unica.inject('/api/v1/metricas/O3')).json()).not.toHaveProperty('notas');
  });
});

describe('F6: filtro de equipe pela tabela de times (só filtro)', () => {
  it('base real lista os times ativos; o modo mock mantém a lista antiga', async () => {
    const { app } = await montar();
    const r = (await app.inject('/api/v1/filtros/businessmap')).json() as { equipes: { id: string; nome: string }[]; tipos: { id: string }[] };
    expect(r.equipes).toEqual([{ id: 'time-a', nome: 'Time A' }]);
    expect(r.tipos.map((x) => x.id)).toContain('historia');
    const base = criarDublePg(bancoDoMock(seed));
    const unica = await buildApp({ modoMock: true, db: base.pool, agora: () => AGORA, nivelLog: 'silent' });
    const u = (await unica.inject('/api/v1/filtros/businessmap')).json() as { equipes: { id: string }[] };
    expect(u.equipes.length).toBe(seed.bm.config.equipes.length);
  });
});

describe('E13.20 (decisão 31a): tipos com o nome real do BusinessMap no filtro Tipo', () => {
  it('as opções trazem os tipos fixos e depois os nomes reais (id = slug); nunca Trabalho de produto', async () => {
    const cards = [card('A', 'Bug interno'), card('B', 'Melhoria'), card('C', 'Item de trabalho'), card('D', 'Gestão'), card('E', 'Projeto/Épico'), card('F', 'História')];
    const { app } = await montar({ cards });
    const r = (await app.inject('/api/v1/filtros/businessmap')).json() as { tipos: { id: string; nome: string }[] };
    expect(r.tipos).toEqual([
      { id: 'melhoria', nome: 'Melhoria' }, { id: 'bug-interno', nome: 'Bug interno' },
      { id: 'gestao', nome: 'Gestão' }, { id: 'historia', nome: 'História' }, { id: 'item-de-trabalho', nome: 'Item de trabalho' }, { id: 'projeto-epico', nome: 'Projeto/Épico' },
    ]);
    expect(JSON.stringify(r)).not.toContain('rabalho de produto');
  });

  it('o filtro aceita o id do nome real (200) e recusa id malformado (400)', async () => {
    const { app } = await montar({ cards: [card('A', 'Item de trabalho'), card('B', 'Gestão')] });
    expect((await app.inject('/api/v1/metricas/O3?tipo=item-de-trabalho')).statusCode).toBe(200);
    expect((await app.inject('/api/v1/metricas/O3?tipo=Item%20de%20trabalho')).statusCode).toBe(400);
  });
});

describe('F6: mapa da base real', () => {
  const ref: RefBM = { equipes: ['Time A'], sistemas: [], limitesWip: [{ equipe: 'Time A', limite: 99 }], limiteFrentes: null, sle: [], alocacao: [], objetivos: [], areasInternas: [], fichas: [], criterios: [] };

  it('colunasDe: na base real limite 0 vira sem limite e a coluna leva o time; fora dela, nada muda', () => {
    const ls = [col('3', 'Dev', 'execucao', 'trabalho', 3, 0), col('4', 'Teste', 'execucao', 'trabalho', 4, 2, null), { ...col('5', 'Fim', 'execucao', 'entrega', 5, 0), equipe: undefined }];
    const real = colunasDe(ls as LinhaColunaReal[], true);
    expect(real.map((c) => [c.limite_wip, c.equipe])).toEqual([[null, 'Time A'], [2, undefined], [null, undefined]]);
    expect(colunasDe(ls as LinhaColunaReal[]).map((c) => [c.limite_wip, c.equipe])).toEqual([[0, undefined], [2, undefined], [0, undefined]]);
  });

  it('limitesDosTimes soma só os limites positivos das colunas de trabalho e homologação de cada time', () => {
    const c = (equipe: string | undefined, papel: string, limite: number | null) => ({ quadro_id: 'q', coluna: 'x', tipo_coluna: 'fila' as const, papel: papel as 'trabalho', ordem: 1, limite_wip: limite, ...(equipe === undefined ? {} : { equipe }) });
    expect(limitesDosTimes([c('A', 'trabalho', 2), c('A', 'homologacao', 3), c('A', 'backlog', 9), c('A', 'trabalho', null), c('A', 'trabalho', 0), c(undefined, 'trabalho', 4), c('B', 'trabalho', 1)])).toEqual({ A: 5, B: 1 });
  });

  it('configBM só usa as colunas e marca limite por coluna na base real', () => {
    expect(configBM(ref).limite_wip_fluxo).toEqual({ 'Time A': 99 });
    expect(configBM(ref).limite_wip_por_coluna).toBeUndefined();
    const cfg = configBM(ref, colunasDe([col('3', 'Dev', 'execucao', 'trabalho', 3, 4)], true));
    expect(cfg).toMatchObject({ limite_wip_fluxo: { 'Time A': 4 }, limite_wip_por_coluna: true });
  });

  it('montarBaseBM descarta o card sem tipo e conta, sem exigir o aviso; o tipo com nome real entra', () => {
    const base = { cards: [card('A', 'Melhoria'), card('B', 'Item de trabalho'), card('C', null)], transicoes: [], bloqueios: [], colunas: COLUNAS, ref };
    let n = 0;
    expect(montarBaseBM(base, { aoDescartarTipo: (q) => { n = q; } }).cards.map((c) => c.card_id)).toEqual(['A', 'B']);
    expect(n).toBe(1);
    expect(montarBaseBM(base).cards).toHaveLength(2);
    n = 0;
    montarBaseBM({ ...base, cards: [card('A', 'Melhoria')] }, { aoDescartarTipo: (q) => { n = q; } });
    expect(n).toBe(0);
  });
});

// Pedido 075, lote 6b (K-204): BLOQUEADOS, O1, O2, O5 e O19 com dado real de `fato_bloqueio` (antes, pedido 065: sem dado real, null com nota).
