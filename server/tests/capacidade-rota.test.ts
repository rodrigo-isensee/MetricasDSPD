import { MAX_ROTULO, respostaCapacidadeSchema } from '@metricas-dspd/contratos';
import { acelerato, businessmap, CALENDARIO_PADRAO } from '@metricas-dspd/metricas';
import { diaDeIso, instanteDeIso } from '@metricas-dspd/metricas/core';
import type { Chamado } from '@metricas-dspd/metricas/acelerato';
import { ALVOS_PADRAO } from '@metricas-dspd/metricas/acelerato';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as bm from '@metricas-dspd/metricas/businessmap';
import { BASE_BM_VAZIA } from '../src/modulos/metricas/servico.js';
import type { ContextosDaCapacidade } from '../src/modulos/metricas/index.js';
import { criarRede } from '../src/plataforma/aba-rede.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { rotasCapacidade } from '../src/modulos/capacidade/index.js';
import { opcoesLog } from '../src/plataforma/log.js';
import { tratarErro } from '../src/plataforma/erros.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// Pedido 119, L9 (E1.103): `GET /api/v1/tatico/capacidade` contra banco falso (o privilégio de verdade, em `capacidade-papel.test.ts` e no teste de banco).
// Casos da R12-10: no-store e 400 sem eco, sem log de consulta nem de corpo (inclusive no caminho de erro, A7), 421 com o interruptor ligado e desligado,
// nome só com o interruptor ligado, ordem de `pessoa_ref` com "Pessoa n" pela posição, pessoa eliminada fora, categoria por card e `categoriaDe` ao L6.

vi.mock('@metricas-dspd/metricas/businessmap', async (original) => {
  const o = await original<typeof import('@metricas-dspd/metricas/businessmap')>();
  return { ...o, calcularIndicadoresCategoria: vi.fn(o.calcularIndicadoresCategoria), entregasDoMes: vi.fn<typeof o.entregasDoMes>(() => []) };
});

const MARCADOR = 'PESSOA-FICTICIA-MARCADOR-119';
const AGORA = new Date('2026-11-02T15:00:00Z'); // 2026-11-02 12:00 em America/Sao_Paulo
const BASE_AC = { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } };
const contextosDe = (chamados: Chamado[] = []) => (): Promise<ContextosDaCapacidade> => Promise.resolve({
  bm: businessmap.criarContextoBM(BASE_BM_VAZIA, '2026-11-02T12:00:00-03:00', CALENDARIO_PADRAO),
  ac: acelerato.criarContextoAC({ ...BASE_AC, chamados }, '2026-11-02T12:00:00-03:00', CALENDARIO_PADRAO),
  extensaoAC: undefined,
  frescorAC: { selo: 'atual', ultimaColetaOk: '2026-11-02T09:10:00-03:00' },
});
/** Incidente fechado de uma equipe, aberto no dia de outubro dado (sem etapas: só a contagem do mês interessa). */
const incidente = (i: number, equipe: string, dia: string): Chamado => {
  const t = (hora: string) => instanteDeIso(`2026-10-${dia}T${hora}-03:00`, CALENDARIO_PADRAO);
  return {
    chamado_id: `${equipe}-${String(i)}`, organizacao: 'DSPD Sustentação', tipo_fila: 'DSPD - SSSC', equipe, natureza: 'incidente', categoria_sistema: 'Protheus - Financeiro', excluido: false,
    status: 'Concluído', impacto: 'Alto', urgencia: 'Baixa', prioridade: 'P2', prioridade_ajustada_manualmente: false, justificativa_ajuste: null, aberto_em: t('09:00'),
    primeiro_atendimento_em: t('09:30'), restaurado_em: t('17:00'), data_finalizado: t('17:00'), status_sla_r: 'REALIZADO_NO_PRAZO', status_sla_pa: 'NO_PRAZO', motivo_escalacao: null,
    motivo_pendencia_atual: null, previsao_retorno: null, motivo_encerramento: 'Resolução definitiva', avaliacao_problema: null, excecao_sla_registro_posterior: false,
    incidente_critico_coordenado: false, nivel_resolucao: 'N1',
  };
};

interface Opcoes {
  equipes?: string[];
  /** Linhas de hora (por mês, tipo, objetivo, categoria do tipo). */
  horas?: { mes: string; tipo: string | null; tipo_nome?: string | null; objetivo: string | null; categoria_tipo: string | null; apontamentos: number; segundos: string }[];
  /** `pessoa_ref` da lista do RH com vigência no período e ligada à equipe (decisão H); o filtro em si é do SQL, o banco falso devolve esta lista. */
  pessoas?: string[];
  vigencias?: Record<string, { de: string; ate: string | null }[]>;
  /** Grupos de contas da mesma pessoa (`conta -> principal`) que a leitura de `ref_pessoa_grupo` devolve; ausente = nenhum grupo carregado. */
  grupos?: Record<string, string>;
  /** Pessoas sem nenhum dia apontado no período. */
  semDias?: string[];
  nomes?: Record<string, string>;
  falharEm?: string;
  /** `false`: nenhuma coleta do worklog registrada. */
  coletas?: boolean;
  /** Feriados do calendário da aba (domínio businessmap, classe apontamento); ausente = sem calendário na referência. */
  feriados?: string[];
  regras?: { regra_id: string; ordem: number; tipo_regra: string; valor: string; categoria: string }[];
  /** Dias apontados de cada pessoa (todas as pessoas, qualquer período); ausente = um dia só, 2026-10-05, de 1000 s vezes o número da pessoa. */
  dias?: { data: string; segundos: string }[];
  /** Horas do mês escolhido com a raiz-projeto (leitura da Governança); ausente = as de `horas` do mês pedido, sem projeto. */
  horasGov?: { mes: string; tipo: string | null; tipo_nome?: string | null; objetivo: string | null; categoria_tipo: string | null; iniciativa: string | null; apontamentos: number; segundos: string }[];
  /** Apontamentos um a um (data, segundos, categoria do tipo) que alimentam o retrabalho; ausente = nenhum. */
  linhasRetrabalho?: { data: string; segundos: string; categoria_tipo: string | null }[];
  /** CPE-2: horas até a entrega de cada story entregue (a soma em si é do SQL); ausente = nenhuma. */
  horasEntregas?: { card_id: string; segundos: string }[];
  /** GV-B3b: projetos com hora no mês e o acumulado do projeto inteiro (a soma em si é do SQL); ausente = nenhum. */
  provaReal?: { iniciativa: string; titulo: string | null; segundos_mes: string; segundos_acumulados: string }[];
}
const HORAS = [
  { mes: '2026-10', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', apontamentos: 30, segundos: '100000' },
  { mes: '2026-10', tipo: 'Bug', objetivo: null, categoria_tipo: 'bug_interno', apontamentos: 25, segundos: '50000' },
  { mes: '2026-09', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', apontamentos: 22, segundos: '90000' },
];
const REGRAS = [{ regra_id: 'regulatorio-objetivo-obrigacao-legal', ordem: 10, tipo_regra: 'objetivo', valor: 'obrigacao-legal', categoria: 'regulatorio' }];

function banco(op: Opcoes = {}) {
  return criarDublePg((c: Chamada): Resposta => {
    const t = c.texto;
    if (op.falharEm !== undefined && t.includes(op.falharEm)) return new Error(`falha do banco com ${MARCADOR}`);
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card')) return (op.equipes ?? ['Time Alfa', 'Time Beta']).map((equipe) => ({ equipe }));
    if (t.includes('FROM dspd_bm.ref_capacidade_categoria')) return op.regras ?? REGRAS;
    if (t.includes('FROM dspd_bm.ctl_coleta') && op.coletas === false) return [];
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-02T09:00:00Z'), finalizado_em: new Date('2026-11-02T09:10:00Z') }];
    if (t.includes('ref_calendario_aplicacao')) return op.feriados === undefined ? [] : [{ calendario_id: '1', offset_minutos: -180 }];
    if (t.includes('FROM dspd_core.ref_feriado WHERE')) return (op.feriados ?? []).map((data) => ({ data }));
    if (t.includes('unnest($1::text[], $2::date[])')) return op.horasEntregas ?? [];
    if (t.includes('WITH mes AS')) return op.provaReal ?? [];
    if (t.includes('f.iniciativa_card_id::text AS iniciativa')) return op.horasGov ?? (op.horas ?? HORAS).map((h) => ({ ...h, iniciativa: null })).filter((h) => h.mes === String(c.valores[0]).slice(0, 7));
    if (t.includes("to_char(f.data_apontamento, 'YYYY-MM') AS mes")) return op.horas ?? HORAS;
    if (t.includes("to_char(f.data_apontamento, 'YYYY-MM-DD') AS data")) return op.linhasRetrabalho ?? [];
    if (t.includes('SELECT DISTINCT r.pessoa_ref')) return (op.pessoas ?? ['10', '2', '9']).map((pessoa_ref) => ({ pessoa_ref }));
    if (t.includes('dspd_bm.ref_pessoa_grupo')) return Object.entries(op.grupos ?? {}).map(([pessoa_ref, pessoa_ref_principal]) => ({ pessoa_ref, pessoa_ref_principal }));
    // lista do RH: por padrão vigência aberta desde janeiro; `vigencias` troca a de uma pessoa (lista vazia = fora da lista do RH)
    if (t.includes('FROM dspd_bm.ref_pessoa_setor')) return (c.valores[0] as string[]).flatMap((pessoa_ref) => (op.vigencias?.[pessoa_ref] ?? [{ de: '2026-01-01', ate: null }]).map((v) => ({ pessoa_ref, ...v })));
    if (t.includes('GROUP BY pessoa_ref, data_apontamento')) return (c.valores[0] as string[]).filter((pessoa_ref) => !(op.semDias ?? []).includes(pessoa_ref)).flatMap((pessoa_ref) => (op.dias ?? [{ data: '2026-10-05', segundos: String(1000 * Number(pessoa_ref)) }]).map((dia) => ({ pessoa_ref, ...dia })));
    if (t.includes('responsavel_nome')) return Object.entries(op.nomes ?? { 10: 'Carla Ficticia', 2: 'Bruno Ficticio', 9: 'Ana Ficticia' }).map(([pessoa_ref, responsavel_nome]) => ({ pessoa_ref, responsavel_nome }));
    return [];
  });
}

async function montar(op: Opcoes & { chamados?: Chamado[]; nomesReais?: boolean; hosts?: string[]; rede?: ReturnType<typeof criarRede>; S?: ReturnType<typeof montarEsquemas> } = {}) {
  const db = banco(op);
  const logs: string[] = [];
  const app = Fastify({ logger: { ...opcoesLog('info'), stream: { write: (m: string) => { logs.push(m); } } } });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.setErrorHandler(tratarErro);
  await rotasCapacidade(app, { db: db.pool, S: op.S, agora: () => AGORA, nomesReais: op.nomesReais ?? false, contextos: contextosDe(op.chamados), hosts: op.hosts, rede: op.rede });
  return { app, db, logs };
}
const URL_OK = '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-10-01&ate=2026-10-31';
const get = (app: Awaited<ReturnType<typeof montar>>['app'], url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers: { host: 'localhost:3000', ...headers } });

afterEach(() => { vi.mocked(bm.calcularIndicadoresCategoria).mockClear(); vi.mocked(bm.entregasDoMes).mockReset().mockImplementation(() => []); });

describe('GET /api/v1/tatico/capacidade: resposta', () => {
  it('200 no schema do L8, no-store e sem CORS; só a equipe pedida; a categoria vem do card e a hora de pessoa não vira categoria', async () => {
    const { app, db } = await montar();
    const r = await get(app, URL_OK);
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    expect(Object.keys(r.headers).filter((h) => h.startsWith('access-control-'))).toEqual([]);
    const corpo = respostaCapacidadeSchema.parse(r.json());
    expect(corpo.periodo).toEqual({ de: '2026-10-01', ate: '2026-10-31' });
    expect(corpo.mes).toBe('2026-10');
    expect(corpo.criterios.length).toBeGreaterThan(0);
    expect(corpo.criterios.every((c) => c.id.startsWith('capacidade-criterio-'))).toBe(true);
    // investimento: a hora do card com objetivo Obrigação legal é Regulatório; a do Bug sem regra é nao-classificado (faixa própria, por último)
    const inv = corpo.businessmap.investimento;
    expect(inv.total).toEqual({ segundos: 150000, apontamentos: 55 });
    expect(inv.categorias.map((c) => [c.categoria, c.segundos])).toEqual([['regulatorio', 100000], ['nao-classificado', 50000]]);
    expect(inv.mesesBase).toBe(1); // setembro tem horas; julho e agosto não
    expect(inv.baseIncompleta).toBe(true);
    // a equipe da consulta vira o nome de `dim_card.equipe` (um só) e vai por parâmetro, nunca no texto do SQL
    const horas = db.chamadas.find((c) => c.texto.includes("AS mes"))!;
    expect(horas.valores).toEqual(['2026-07-01', '2026-10-31', ['Time Alfa']]);
    expect(horas.texto).not.toContain('Time Alfa');
    // frescor do BusinessMap pelo `ctl_coleta` do papel; o do Acelerato vem do contexto do `dspd_api`
    expect(corpo.businessmap.frescor.ultimaColetaOk).toBe('2026-11-02T06:10:00-03:00');
    expect(corpo.acelerato.frescor).toEqual({ selo: 'atual', ultimaColetaOk: '2026-11-02T09:10:00-03:00' });
    // L9b-2 (O6): só entra indicador do Acelerato de uma linha que existe no Placar; aqui só há regra de Regulatório, então a linha Saúde tecnológica não existe e `incidentes-mes` fica de fora
    expect(corpo.acelerato.indicadores.map((i) => [i.id, i.linhaPlacar])).toEqual([
      ['incidentes-contexto', 'sustentacao'], ['mttr-p1', 'sustentacao'], ['mttr-p2', 'sustentacao'], ['mttr-p3', 'sustentacao'], ['mttr-p4', 'sustentacao'], ['mttr-p5', 'sustentacao'], ['reincidencia', 'sustentacao'],
    ]);
    // G3, O1, O7: o recorte devolve a equipe pedida com o rótulo; o bloco do Acelerato é sempre do departamento
    expect(corpo.recorte).toEqual({ equipe: 'time-alfa', rotulo: 'Time Alfa' });
    expect(corpo.acelerato.escopo).toBe('departamento');
  });

  it('A2, O2 e O3: teto de 8 h 48 (31.680 s) em vez de nulo; o total leva trabalhadas e as apontadas fora da vigência', async () => {
    const { app } = await montar({ pessoas: ['2'], vigencias: { 2: [{ de: '2026-10-06', ate: null }] } });
    const cap = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.capacidade;
    expect(cap.tetoApontadasPorDiaSegundos).toBe(31680);
    expect(cap.total.trabalhadas).toBe(cap.total.disponivel + cap.total.extras);
    expect(cap.total.apontadasForaDaVigencia).toBe(2000); // o dia 05/10 é anterior à vigência dela: conta como apontada, sem extra nem cobertura
    expect(cap.total.apontadas).toBe(2000);
  });

  it('A3: o tempo de ciclo entra só pela mediana (nenhum indicador de P85 no Placar)', async () => {
    const { app } = await montar();
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    const ids = corpo.businessmap.placar.linhas.flatMap((l) => l.indicadores.map((i) => i.id));
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.some((i) => i.includes('p85'))).toBe(false);
  });

  it('BK2b-m: a linha Sustentação sai sempre no Placar (pct nulo, sem base, sem indicador do BusinessMap, frase sem horas) e a categoria sustentacao nunca entra na distribuição', async () => {
    const { app } = await montar();
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    const linha = corpo.businessmap.placar.linhas.find((l) => l.categoria === 'sustentacao');
    expect(linha).toEqual({ categoria: 'sustentacao', pct: null, variacaoPp: null, movimento: 'sem-base', indicadores: [] });
    expect(corpo.businessmap.investimento.categorias.map((c) => c.categoria)).not.toContain('sustentacao');
    expect(corpo.businessmap.investimento.serie.flatMap((p) => p.categorias.map((c) => c.categoria))).not.toContain('sustentacao');
  });

  it('BK2b-m: sem nenhuma hora no mês a linha Sustentação continua no Placar e a Leitura dela traz a frase da versão vigente (Placar v2)', async () => {
    const { app } = await montar({ horas: [] });
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    expect(corpo.businessmap.placar.linhas.map((l) => l.categoria)).toContain('sustentacao');
    expect(corpo.leitura.linhas.find((l) => l.categoria === 'sustentacao')).toEqual({
      categoria: 'sustentacao', frase: 'Horas de sustentação vêm do Acelerato, que não traz horas: sem leitura automática', indicadoresAcelerato: [],
    });
  });

  it('L9b-1: grupos no mês e em cada ponto da série (quatro ids fixos, sustentacao nulo) e custo com o valor médio da hora (R$ 140, vigente desde a versão do critério)', async () => {
    const { app } = await montar();
    const bm = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap;
    const ids = ['evolucao-adequacao', 'sustentacao', 'consultoria-discovery', 'capacitacao-administrativo'];
    expect(bm.investimento.grupos?.map((g) => g.id)).toEqual(ids);
    expect(bm.investimento.grupos?.find((g) => g.id === 'sustentacao')).toMatchObject({ pct: null, basePct: null, variacaoPp: null });
    expect(bm.investimento.grupos?.find((g) => g.id === 'evolucao-adequacao')?.pct).toBeCloseTo(66.7, 1); // regulatório (100 000 s) de 150 000 s no mês
    expect(bm.investimento.serie.length).toBeGreaterThan(0);
    for (const p of bm.investimento.serie) expect(p.grupos?.map((g) => g.id)).toEqual(ids);
    expect(bm.custo).toEqual({ valorHoraReais: 140, vigenteDesde: '2026-11-29' });
  });

  it('L9b-1: a série da capacidade vem de mes (não de de), termina em mes e a base, quando sai, usa os meses da base do investimento', async () => {
    const { app, db } = await montar({ dias: [{ data: '2026-09-14', segundos: '28800' }, { data: '2026-10-05', segundos: '28800' }] });
    const cap = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.capacidade;
    expect(cap.serie?.map((p) => p.mes)).toEqual(['2026-09', '2026-10']);
    expect(cap.base?.mesesDaBase).toEqual([{ mes: '2026-09', parcial: false }]);
    expect(cap.base?.mesesBase).toBe(1);
    // a leitura da janela da série começa no primeiro mês da base do mês escolhido (julho), com 3 meses antes de outubro
    const lista = db.chamadas.filter((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'));
    expect(lista.map((c) => c.valores)).toEqual([['2026-10-01', '2026-10-31', ['Time Alfa']], ['2026-07-01', '2026-10-31', ['Time Alfa']]]);
    // o total do mês escolhido da capacidade (período da consulta) segue o de sempre
    expect(cap.total.diasNominais).toBeGreaterThan(0);
  });

  it('E1.341 (A1 do QA): a série mensal do time junta as contas do grupo; sem a junção a pessoa contaria 2 vezes em diasNominais', async () => {
    const { app } = await montar({ pessoas: ['2'], grupos: { 2: '2', 3: '2' } });
    const cap = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.capacidade;
    expect(cap.pessoas).toHaveLength(1);
    expect(cap.serie?.find((p) => p.mes === '2026-10')?.diasNominais).toBe(22);
  });

  it('L9b-1: mês com hora só fora da lista do RH não entra na base da capacidade; a base não sai com meses diferentes da do investimento (P1), a série sai', async () => {
    const { app } = await montar(); // as horas de setembro existem, mas nenhuma pessoa da lista apontou em setembro
    const bm = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap;
    expect(bm.investimento.mesesDaBase.map((m) => m.mes)).toEqual(['2026-09']);
    expect(bm.capacidade.base).toBeUndefined();
    expect(bm.capacidade.serie?.at(-1)?.mes).toBe('2026-10');
  });

  it('B-GOV2: governanca do mês e da equipe pela biblioteca; total igual ao da distribuição, sem sustentacao, Unidesk sem dado, hora sem projeto só no Total', async () => {
    const horasGov = [
      { mes: '2026-10', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', iniciativa: '77', apontamentos: 20, segundos: '60000' },
      { mes: '2026-10', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', iniciativa: null, apontamentos: 10, segundos: '40000' },
      { mes: '2026-10', tipo: 'Bug', objetivo: null, categoria_tipo: 'bug_interno', iniciativa: null, apontamentos: 25, segundos: '50000' },
    ];
    const { app, db } = await montar({ horasGov });
    const inv = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.investimento;
    const g = inv.governanca;
    expect(g?.colunaUnidesk).toEqual({ semDado: true });
    expect(g?.linhas.some((l) => l.categoria === 'sustentacao')).toBe(false);
    expect(g?.linhas.find((l) => l.categoria === 'regulatorio')).toMatchObject({ projetoPpm: 60000, categoriaPropria: null, total: 100000 });
    expect(g?.semProjetoSegundos).toBe(40000);
    for (const l of g?.linhas ?? []) {
      const dist = inv.categorias.find((c) => c.categoria === l.categoria);
      expect(dist, `categoria ${l.categoria} da governanca fora da distribuicao`).toBeDefined();
      expect(l.total).toBe(dist!.segundos);
    }
    expect(db.chamadas.filter((c) => c.texto.includes('f.iniciativa_card_id::text AS iniciativa'))).toHaveLength(1);
    expect(db.chamadas.find((c) => c.texto.includes('f.iniciativa_card_id::text AS iniciativa'))!.valores[0]).toBe('2026-10-01');
  });

  it('GV-B3b: prova real na rota, cardId em texto, ordem neutra por id, título só quando existe e cortado; nem o total nem o projetoPpm mudam com a prova (A2 da GV-B3a)', async () => {
    const horasGov = [
      { mes: '2026-10', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', iniciativa: '77', apontamentos: 20, segundos: '60000' },
      { mes: '2026-10', tipo: 'Melhoria', objetivo: 'obrigacao_legal', categoria_tipo: 'melhoria', iniciativa: null, apontamentos: 10, segundos: '40000' },
      { mes: '2026-10', tipo: 'Bug', objetivo: null, categoria_tipo: 'bug_interno', iniciativa: null, apontamentos: 25, segundos: '50000' },
    ];
    const provaReal = [
      { iniciativa: '120', titulo: 'Projeto longo '.repeat(40), segundos_mes: '7200', segundos_acumulados: String(90 * 3600) },
      { iniciativa: '9', titulo: null, segundos_mes: '3600', segundos_acumulados: String(100 * 3600) },
      { iniciativa: '300', titulo: '  ', segundos_mes: '0', segundos_acumulados: '1' },
    ];
    const sem = respostaCapacidadeSchema.parse((await get((await montar({ horasGov })).app, URL_OK)).json()).businessmap.investimento;
    const { app, db } = await montar({ horasGov, provaReal });
    const inv = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.investimento;
    expect(sem.governanca?.provaReal).toEqual({ limiteSegundos: 360000, projetos: [] });
    expect(inv.governanca?.provaReal?.limiteSegundos).toBe(360000);
    expect(inv.governanca?.provaReal?.projetos).toEqual([
      { cardId: '9', segundosMes: 3600, segundosAcumulados: 360000, abaixoDoLimite: false },
      { cardId: '120', titulo: 'Projeto longo '.repeat(40).slice(0, MAX_ROTULO), segundosMes: 7200, segundosAcumulados: 324000, abaixoDoLimite: true },
    ]);
    expect(inv.governanca?.linhas).toEqual(sem.governanca?.linhas);
    expect(inv.total).toEqual(sem.total);
    expect(inv.governanca?.semProjetoSegundos).toBe(sem.governanca?.semProjetoSegundos);
    const chamada = db.chamadas.filter((c) => c.texto.includes('WITH mes AS'));
    expect(chamada).toHaveLength(1);
    expect(chamada[0]!.valores).toEqual(['2026-10-31', ['Time Alfa']]);
  });

  describe('CPE-2: custo por entrega (todas as horas do card até a entrega; story sem hora fora, P-CPE1 = 1a provisório)', () => {
    const regras = [...REGRAS, { regra_id: 'eficiencia-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'eficiencia-engenharia' }];
    const horas = [{ mes: '2026-10', tipo: 'Melhoria', objetivo: 'x', categoria_tipo: 'melhoria', apontamentos: 30, segundos: '80000' }, ...HORAS];
    const cards = (n: number) => Array.from({ length: n }, (_, k) => String(100 + k));
    /** As stories entregues em outubro (o mês da consulta); os meses da base não têm entrega. */
    const entregueEm = (ids: string[]) => vi.mocked(bm.entregasDoMes).mockImplementation((_c, _f, mes) => (mes === '2026-10' ? ids.map((cardId) => ({ cardId, ateDia: diaDeIso('2026-10-20') })) : []));
    const custoDoPlacar = async (op: Parameters<typeof montar>[0]) => {
      const m = await montar({ regras, horas, ...op });
      const linhas = respostaCapacidadeSchema.parse((await get(m.app, URL_OK)).json()).businessmap.placar.linhas;
      return { ...m, custo: linhas.flatMap((l) => l.indicadores).filter((i) => i.id === 'custo-por-entrega') };
    };

    it('(6) 25 entregas de 2 h dão R$ 280 sem aviso (n 25 está no contrato da biblioteca), com uma consulta só e a equipe do filtro na seleção', async () => {
      const ids = cards(25);
      entregueEm(ids);
      const { custo, db } = await custoDoPlacar({ horasEntregas: ids.map((card_id) => ({ card_id, segundos: '7200' })) });
      expect(custo.length).toBeGreaterThan(0);
      expect(custo.every((i) => i.atual === 280 && !i.amostraPequena)).toBe(true);
      const q = db.chamadas.filter((c) => c.texto.includes('unnest($1::text[], $2::date[])'));
      expect(q).toHaveLength(1);
      expect(q[0]!.valores[0]).toEqual(ids);
      expect(q[0]!.valores[1]).toEqual(ids.map(() => '2026-10-20'));
      expect(vi.mocked(bm.entregasDoMes).mock.calls.map((x) => x[2])).toEqual(['2026-10', '2026-09']);
      expect(vi.mocked(bm.entregasDoMes).mock.calls[0]![1]).toMatchObject({ equipe: ['time-alfa'], tipo: [], sistema: [] });
    });

    it('(1 a 4, 7) a consulta soma por card-alvo até a data, ignora hora excluída, segue a subtarefa ao card e não lê pessoa nem coluna fora do GRANT', async () => {
      entregueEm(cards(1));
      const { db } = await custoDoPlacar({ horasEntregas: [{ card_id: '100', segundos: '7200' }] });
      const t = db.chamadas.find((c) => c.texto.includes('unnest($1::text[], $2::date[])'))!.texto;
      expect(t).toContain('f.excluido_em IS NULL'); // (4)
      expect(t).toContain('f.data_apontamento <= e.ate'); // (1) e (2): sem piso de data, até o dia da entrega
      expect(t).not.toMatch(/data_apontamento\s*(>=|BETWEEN)/);
      expect(t).toContain('CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END'); // (3)
      expect(t).not.toMatch(/pessoa_ref|responsavel|logged_time_id|SELECT \*|stg_|evt_|_versao|dspd_ac/); // (7)
    });

    it('story sem hora não entra: 25 entregas, 24 com hora, a média segue R$ 280 (contada com 0 h daria R$ 268,8)', async () => {
      const ids = cards(25);
      entregueEm(ids);
      const { custo } = await custoDoPlacar({ horasEntregas: ids.slice(1).map((card_id) => ({ card_id, segundos: '7200' })) });
      expect(custo.every((i) => i.atual === 280 && !i.amostraPequena)).toBe(true);
    });

    it('(5) com 0 entregas o atual é nulo (nunca 0) e a consulta de horas nem sai', async () => {
      entregueEm([]);
      const { custo, db } = await custoDoPlacar({});
      expect(custo.length).toBeGreaterThan(0);
      for (const i of custo) expect(i.atual).toBeNull();
      expect(db.chamadas.some((c) => c.texto.includes('unnest($1::text[], $2::date[])'))).toBe(false);
    });
  });

  it('L9b-1: o retrabalho entra no Placar pela biblioteca (parte das horas em card de correção, com o piso de 20 apontamentos) e o custo administrativo segue as horas da categoria', async () => {
    const linhasRetrabalho = [
      ...Array.from({ length: 20 }, () => ({ data: '2026-10-05', segundos: '1000', categoria_tipo: 'bug_interno' })),
      ...Array.from({ length: 20 }, () => ({ data: '2026-10-06', segundos: '3000', categoria_tipo: 'melhoria' })),
    ];
    const regras = [...REGRAS, { regra_id: 'eficiencia-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'eficiencia-engenharia' }, { regra_id: 'administrativo-tipo-gestao', ordem: 12, tipo_regra: 'tipo', valor: 'gestao', categoria: 'administrativo' }];
    const horas = [{ mes: '2026-10', tipo: 'produto', tipo_nome: 'Gestão', objetivo: null, categoria_tipo: null, apontamentos: 30, segundos: String(2 * 3600) }, ...HORAS];
    const { app } = await montar({ linhasRetrabalho, regras, horas });
    const linhas = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.placar.linhas;
    const retrabalho = linhas.find((l) => l.categoria === 'eficiencia-engenharia')?.indicadores.find((i) => i.id === 'retrabalho');
    expect(retrabalho).toMatchObject({ unidade: 'pct', atual: 25 }); // 20 000 s de 80 000 s
    const adm = linhas.find((l) => l.categoria === 'administrativo')?.indicadores.find((i) => i.id === 'custo-administrativo');
    expect(adm).toMatchObject({ unidade: 'reais', atual: 280 }); // 2 h x R$ 140
    expect(JSON.stringify(linhas)).not.toMatch(/pessoa/i);
  });

  it('L9b-2: com a linha Saúde tecnológica, `incidentes-mes` entra nela; todo indicador do Acelerato aponta uma linha existente e a leitura traz uma linha por linha do Placar', async () => {
    const regras = [...REGRAS, { regra_id: 'saude-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'saude-tecnologica' }];
    const { app } = await montar({ regras });
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    const mes = corpo.acelerato.indicadores.find((i) => i.id === 'incidentes-mes');
    expect(mes).toMatchObject({ linhaPlacar: 'saude-tecnologica', origem: 'acelerato', semDado: false });
    const linhas = corpo.businessmap.placar.linhas.map((l) => l.categoria);
    for (const i of corpo.acelerato.indicadores) expect(linhas).toContain(i.linhaPlacar);
    expect(corpo.leitura.linhas.map((l) => l.categoria)).toEqual(linhas);
    // sem base no Acelerato nenhum indicador dele entra na frase: a Leitura segue a do BusinessMap
    expect(corpo.leitura.linhas.flatMap((l) => l.indicadoresAcelerato)).toEqual([]);
  });

  it('L9b-2: os sete cruzamentos, cada um uma vez; C1 e C2 sem dado (Sustentação sem horas), C3 sem base, C6 presente com a alta de horas de Consultoria; só bloco e id do indicador', async () => {
    const regras = [
      ...REGRAS,
      { regra_id: 'saude-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'saude-tecnologica' },
      { regra_id: 'consultoria-tipo', ordem: 12, tipo_regra: 'tipo', valor: 'consultoria', categoria: 'consultoria' },
      { regra_id: 'capacitacao-tipo', ordem: 13, tipo_regra: 'tipo', valor: 'treinamento', categoria: 'capacitacao' },
      { regra_id: 'administrativo-tipo', ordem: 14, tipo_regra: 'tipo', valor: 'gestao', categoria: 'administrativo' },
    ];
    const horas = [
      { mes: '2026-10', tipo: 'produto', tipo_nome: 'Consultoria', objetivo: null, categoria_tipo: null, apontamentos: 25, segundos: '50000' },
      ...HORAS,
    ];
    const { app } = await montar({ regras, horas });
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    const c = Object.fromEntries((corpo.cruzamentos ?? []).map((x) => [x.id, x]));
    expect(Object.keys(c)).toEqual(['sustentacao-incidentes-alta', 'sustentacao-incidentes-estaveis', 'saude-incidentes-queda', 'capacitacao-sem-evolucao', 'administrativo-sem-melhora', 'consultoria-alta', 'discovery-alta']);
    expect(c['sustentacao-incidentes-alta']).toEqual({ id: 'sustentacao-incidentes-alta', categoria: 'sustentacao', indicador: { bloco: 'acelerato', id: 'incidentes-contexto' }, estado: 'sem-dado' });
    expect(c['sustentacao-incidentes-estaveis']?.estado).toBe('sem-dado');
    expect(c['saude-incidentes-queda']).toMatchObject({ categoria: 'saude-tecnologica', indicador: { bloco: 'acelerato', id: 'incidentes-mes' } });
    expect(c['capacitacao-sem-evolucao']).toMatchObject({ indicador: { bloco: 'businessmap', id: 'avaliacoes-com-evolucao' }, estado: 'sem-dado' }); // indicador sem fonte
    expect(c['consultoria-alta']).toEqual({ id: 'consultoria-alta', categoria: 'consultoria', indicador: null, estado: 'presente' });
    expect(c['discovery-alta']).toMatchObject({ indicador: null, estado: 'sem-base' }); // sem a categoria Discovery não há variação das horas
    expect(JSON.stringify(corpo.cruzamentos)).not.toMatch(/"(atual|base|valor)"/);
  });

  describe('CRZ-2: o C5 lê Prazos cumpridos da linha Evolução de negócio (E1.257)', () => {
    const REGRAS_C5 = [
      ...REGRAS,
      { regra_id: 'evolucao-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'evolucao-negocio' },
      { regra_id: 'administrativo-tipo-gestao', ordem: 12, tipo_regra: 'tipo', valor: 'gestao', categoria: 'administrativo' },
    ];
    type Totais = Record<string, { acordos: number; vencidos: number }>;
    /** Põe os acordos e vencidos dados no O12 de cada linha, no mês escolhido e nos da base; o resto é a biblioteca de verdade. */
    const comPrazos = async (totais: Totais) => {
      const real = vi.mocked(bm.calcularIndicadoresCategoria).getMockImplementation()!;
      vi.mocked(bm.calcularIndicadoresCategoria).mockImplementation((...args) => {
        const r = real(...args);
        return { ...r, categorias: r.categorias.map((c) => (totais[c.categoria] === undefined ? c : { ...c, prazos: { ...c.prazos, totais: { ...c.prazos.totais, ...totais[c.categoria] } } })) };
      });
      try {
        const { app } = await montar({ regras: REGRAS_C5 });
        const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
        return { c5: corpo.cruzamentos!.find((x) => x.id === 'administrativo-sem-melhora')!, linhas: corpo.businessmap.placar.linhas };
      } finally {
        vi.mocked(bm.calcularIndicadoresCategoria).mockImplementation(real);
      }
    };

    it('com Prazos cumpridos na Evolução, o C5 cita prazos-cumpridos do businessmap e a linha da Evolução traz o indicador', async () => {
      const { c5, linhas } = await comPrazos({ 'evolucao-negocio': { acordos: 25, vencidos: 5 } });
      expect(linhas.find((l) => l.categoria === 'evolucao-negocio')?.indicadores.find((i) => i.id === 'prazos-cumpridos')).toMatchObject({ unidade: 'pct', atual: 80 });
      expect(c5).toMatchObject({ id: 'administrativo-sem-melhora', categoria: 'administrativo', indicador: { bloco: 'businessmap', id: 'prazos-cumpridos' } });
      expect(c5.estado).not.toBe('sem-dado');
    });

    it('sem Prazos cumpridos na Evolução (o Administrativo tem, a Evolução não), o C5 é sem-dado e não cita indicador: a linha errada não vale', async () => {
      const { c5, linhas } = await comPrazos({ administrativo: { acordos: 30, vencidos: 3 } });
      expect(linhas.find((l) => l.categoria === 'evolucao-negocio')?.indicadores.some((i) => i.id === 'prazos-cumpridos')).toBe(false);
      expect(c5).toEqual({ id: 'administrativo-sem-melhora', categoria: 'administrativo', indicador: null, estado: 'sem-dado' });
    });

    it('A2, G7: amostra pequena na Evolução (5 acordos) e não no Administrativo (30): o C5 é amostra-pequena, a leitura é a da Evolução', async () => {
      const { c5 } = await comPrazos({ 'evolucao-negocio': { acordos: 5, vencidos: 1 }, administrativo: { acordos: 30, vencidos: 3 } });
      expect(c5).toEqual({ id: 'administrativo-sem-melhora', categoria: 'administrativo', indicador: { bloco: 'businessmap', id: 'prazos-cumpridos' }, estado: 'amostra-pequena' });
    });
  });

  it('L9b-2, fronteira das fontes: o bloco acelerato ignora o filtro de equipe e não traz hora nem categoria; o businessmap não traz indicador do Acelerato; só leitura e cruzamentos citam os dois', async () => {
    const regras = [...REGRAS, { regra_id: 'saude-objetivo-x', ordem: 11, tipo_regra: 'objetivo', valor: 'x', categoria: 'saude-tecnologica' }];
    // chamados de duas equipes (7 do Time Alfa e 4 do Time Beta): se o filtro de equipe valesse para o bloco, `time-alfa` contaria 7 e `todas` 11
    const chamados = [...Array.from({ length: 7 }, (_, i) => incidente(i, 'Time Alfa', '05')), ...Array.from({ length: 4 }, (_, i) => incidente(i, 'Time Beta', '06'))];
    const { app } = await montar({ regras, chamados });
    const base = '/api/v1/tatico/capacidade?de=2026-10-01&ate=2026-10-31';
    const alfa = respostaCapacidadeSchema.parse((await get(app, `${base}&equipe=time-alfa`)).json());
    const todas = respostaCapacidadeSchema.parse((await get(app, `${base}&equipe=todas`)).json());
    expect(alfa.acelerato).toEqual(todas.acelerato);
    expect(alfa.acelerato.escopo).toBe('departamento');
    expect(alfa.acelerato.indicadores.find((i) => i.id === 'incidentes-mes')).toMatchObject({ atual: 11, semDado: false }); // os dois times, com equipe=time-alfa e com equipe=todas
    expect(todas.acelerato.indicadores.find((i) => i.id === 'incidentes-mes')).toMatchObject({ atual: 11 });
    const doAc = new Set(alfa.acelerato.indicadores.map((i) => i.id));
    expect(doAc.size).toBeGreaterThan(0);
    const bm = JSON.stringify(alfa.businessmap);
    expect(bm).not.toContain('"origem":"acelerato"');
    for (const id of doAc) expect(bm).not.toContain(`"${id}"`);
    expect(JSON.stringify(alfa.acelerato)).not.toMatch(/"(categoria|pessoas|investimento|segundosApontados)"/);
    // fora dos dois blocos, só a leitura (ids) e os cruzamentos (bloco e id) citam indicador de fonte
    const citam = Object.keys(alfa).filter((k) => !['businessmap', 'acelerato'].includes(k) && /"(bloco|indicadoresAcelerato|linhaPlacar|origem)"/.test(JSON.stringify((alfa as Record<string, unknown>)[k])));
    expect(citam.sort()).toEqual(['cruzamentos', 'leitura']);
  });

  it('F = B e decisão H: cada pessoa leva os percentuais e a amostra em dias úteis; quem está na lista sem hora no período aparece com zero; nunca custo', async () => {
    const { app } = await montar({ pessoas: ['2', '6'], semDias: ['6'], nomesReais: true, nomes: { 2: 'Bruno Ficticio', 6: 'Fabio Ficticio' } });
    const r = await get(app, URL_OK);
    const cap = respostaCapacidadeSchema.parse(r.json()).businessmap.capacidade;
    const zero = cap.pessoas.find((p) => p.nome === 'Fabio Ficticio')!;
    expect(zero.totais).toMatchObject({ apontadas: 0, coberturaPct: 0, diasNominais: 22, amostraPequena: false });
    expect(cap.pessoas.find((p) => p.nome === 'Bruno Ficticio')!.totais.coberturaPct).toBeGreaterThan(0);
    expect(JSON.stringify(cap.pessoas)).not.toMatch(/custo|valorHora|reais/i);
    // L9b-1: o custo é um bloco só do mês (valor da hora e vigência), ao lado do bloco de pessoas e nunca dentro dele ou de cada pessoa
    const bm = respostaCapacidadeSchema.parse(r.json()).businessmap;
    expect(bm.custo).toEqual({ valorHoraReais: 140, vigenteDesde: '2026-11-29' });
    expect(JSON.stringify(bm.capacidade)).not.toMatch(/custo|valorHora/i);
  });

  it('PE-1: a ligação pessoa-equipe é o apontamento ativo no card-alvo da equipe até o fim do período, só entre a lista do RH; sem equipe, toda a lista vigente; a versão do critério sai', async () => {
    const { app, db } = await montar({ pessoas: ['2'] });
    const r = await get(app, URL_OK);
    const q = db.chamadas.find((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'))!;
    expect(q.valores).toEqual(['2026-10-01', '2026-10-31', ['Time Alfa']]);
    expect(q.texto).toContain('FROM dspd_bm.ref_pessoa_setor r'); // (3) quem está fora da lista do RH nunca é candidato
    expect(q.texto).toContain('f.excluido_em IS NULL AND f.data_apontamento <= $2::date'); // (1) sem limite inferior: hora de meses antes vale
    expect(q.texto).not.toMatch(/data_apontamento\s*(>=|BETWEEN)/);
    expect(q.texto).toContain('COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)'); // card-alvo
    expect(q.texto).toContain('f.pessoa_ref = r.pessoa_ref'); // (2) sem apontamento na equipe, a pessoa não entra
    expect(q.texto).toContain('$3::text[] IS NULL OR EXISTS'); // (4) sem equipe, o filtro some
    expect(respostaCapacidadeSchema.parse(r.json()).criterios.map((c) => c.id)).toContain('capacidade-criterio-2026-11-30-capacidade-pessoa-equipe');
    const sem = await montar({ pessoas: ['2'] });
    await get(sem.app, '/api/v1/tatico/capacidade?de=2026-10-01&ate=2026-10-31');
    expect(sem.db.chamadas.find((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'))!.valores).toEqual(['2026-10-01', '2026-10-31', null]);
  });

  it('A1 e G3: sem equipe é o total do departamento (sem filtro de equipe, nada de lista de equipes) e `todas` dá a mesma resposta', async () => {
    const sem = await montar();
    const base = '/api/v1/tatico/capacidade?de=2026-10-01&ate=2026-10-31';
    const a = await get(sem.app, base);
    expect(a.statusCode).toBe(200);
    const corpo = respostaCapacidadeSchema.parse(a.json());
    expect(corpo.recorte).toEqual({ equipe: 'todas' });
    expect(sem.db.chamadas.some((c) => c.texto.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card'))).toBe(false);
    expect(sem.db.chamadas.find((c) => c.texto.includes('AS mes'))!.valores).toEqual(['2026-07-01', '2026-10-31', null]);
    expect(sem.db.chamadas.find((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'))!.valores).toEqual(['2026-10-01', '2026-10-31', null]);
    expect(vi.mocked(bm.calcularIndicadoresCategoria).mock.calls[0]![1]).toMatchObject({ equipe: [] });
    expect(a.body).not.toMatch(/Time (Alfa|Beta)/);
    const todas = await montar();
    const b = await get(todas.app, `${base}&equipe=todas`);
    expect(b.json()).toEqual(a.json());
  });

  it('Administrativo pelo nome do tipo: a leitura traz ref_tipo_card.nome e a hora de Gestão vira administrativo, com dim_card.tipo qualquer (BK1b, E1.176)', async () => {
    const regras = [...REGRAS, { regra_id: 'administrativo-tipo-gestao', ordem: 11, tipo_regra: 'tipo', valor: 'gestao', categoria: 'administrativo' }];
    const horas = [
      { mes: '2026-10', tipo: 'produto', tipo_nome: 'Gestão', objetivo: null, categoria_tipo: null, apontamentos: 4, segundos: '7200' },
      { mes: '2026-10', tipo: 'Gestão', tipo_nome: 'Story', objetivo: null, categoria_tipo: null, apontamentos: 2, segundos: '3600' },
    ];
    const { app, db } = await montar({ regras, horas });
    const r = await get(app, URL_OK);
    expect(r.statusCode).toBe(200);
    const inv = respostaCapacidadeSchema.parse(r.json()).businessmap.investimento;
    expect(inv.categorias.filter((c) => c.segundos > 0).map((c) => [c.categoria, c.segundos])).toEqual([['administrativo', 7200], ['nao-classificado', 3600]]);
    const consulta = db.chamadas.find((c) => c.texto.includes('AS mes'))!.texto;
    expect(consulta).toContain('t.nome AS tipo_nome');
    expect(consulta).toContain('ref_tipo_card t ON t.tipo_id = f.type_id');
  });

  it('a L6 recebe o categoriaDe da rota (espião) e o Placar traz o BusinessMap com a frase na leitura', async () => {
    const { app } = await montar();
    expect((await get(app, URL_OK)).statusCode).toBe(200);
    const chamadas = vi.mocked(bm.calcularIndicadoresCategoria).mock.calls;
    expect(chamadas).toHaveLength(2); // mês escolhido e o único mês da base
    const [, filtros, categoriaDe, categorias] = chamadas[0]!;
    expect(filtros).toMatchObject({ equipe: ['time-alfa'], tipo: [], sistema: [], periodo: { tipo: 'custom', de: '2026-10-01', ate: '2026-10-31' } });
    expect(categorias).toEqual(['regulatorio']);
    expect(categoriaDe({ card_id: 'X', tipo: 'Melhoria', objetivo_estrategico: 'obrigacao_legal', card_pai: null, eh_subtarefa: false } as never)).toBe('regulatorio');
    expect(chamadas[1]![1]).toMatchObject({ periodo: { de: '2026-09-01', ate: '2026-09-30' } });
  });

  it('com o nome ligado e sem lista de hosts: nome real em ordem alfabética, sem chave de pessoa', async () => {
    const { app } = await montar({ nomesReais: true });
    const corpo = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json());
    const cap = corpo.businessmap.capacidade;
    expect(cap.nomesReais).toBe(true);
    expect(cap.pessoas.map((p) => p.nome)).toEqual(['Ana Ficticia', 'Bruno Ficticio', 'Carla Ficticia']);
    expect(Object.keys(cap.pessoas[0]!)).toEqual(['nome', 'totais']);
    // capacidade: dias úteis ativos x 8 h 48 min (22 dias úteis em outubro de 2026, sem feriado carregado)
    expect(cap.total.nominal).toBe(3 * 22 * 31680);
    expect(cap.total.apontadas).toBe(1000 * (2 + 9 + 10));
    expect(cap.pessoas.map((p) => p.totais.apontadas)).toEqual([9000, 2000, 10000]); // o total de cada um é o dele
  });

  it('com o nome desligado: a consulta nem seleciona responsavel_nome; ordem de pessoa_ref e "Pessoa n" pela posição (A1)', async () => {
    const { app, db } = await montar({ nomesReais: false });
    const r = await get(app, URL_OK);
    const cap = respostaCapacidadeSchema.parse(r.json()).businessmap.capacidade;
    expect(cap.nomesReais).toBe(false);
    expect(cap.pessoas.map((p) => p.nome)).toEqual(['Pessoa 1', 'Pessoa 2', 'Pessoa 3']);
    expect(cap.pessoas.map((p) => p.totais.apontadas)).toEqual([2000, 9000, 10000]); // refs 2, 9 e 10
    expect(db.chamadas.some((c) => c.texto.includes('responsavel_nome'))).toBe(false);
    expect(r.body).not.toContain('Ficticia');
  });

  it('com hosts e sem a rede interna declarada, o nome some (falha fechada); na rede interna ele sai', async () => {
    const sem = await montar({ nomesReais: true, hosts: ['metricas.exemplo.local'] });
    const r = await get(sem.app, URL_OK, { host: 'metricas.exemplo.local' });
    expect(respostaCapacidadeSchema.parse(r.json()).businessmap.capacidade.nomesReais).toBe(false);
    const rede = criarRede(['10.0.0.0/8'], ['10.1.0.0/16']);
    const com = await montar({ nomesReais: true, hosts: ['metricas.exemplo.local'], rede });
    const r2 = await com.app.inject({ method: 'GET', url: URL_OK, headers: { host: 'metricas.exemplo.local', 'x-forwarded-for': '10.2.3.4' }, remoteAddress: '10.1.0.1' });
    expect(respostaCapacidadeSchema.parse(r2.json()).businessmap.capacidade.nomesReais).toBe(true);
  });

  it('pessoa eliminada (sem pessoa_ref) nunca é lida como pessoa; equipe sem correspondência dá recorte vazio, nunca todas as equipes', async () => {
    const { app, db } = await montar({ nomesReais: true });
    await get(app, URL_OK);
    // as candidatas saem da lista do RH (`ref_pessoa_setor`): quem foi eliminado a pedido, sem `pessoa_ref`, nunca é candidata
    expect(db.chamadas.find((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'))!.texto).toContain('FROM dspd_bm.ref_pessoa_setor r');
    const vazio = await montar();
    const r = await get(vazio.app, '/api/v1/tatico/capacidade?equipe=nao-existe&de=2026-10-01&ate=2026-10-31');
    expect(r.statusCode).toBe(200);
    const corpo = respostaCapacidadeSchema.parse(r.json());
    expect(corpo.businessmap.capacidade.pessoas).toEqual([]);
    expect(corpo.businessmap.investimento.total).toEqual({ segundos: 0, apontamentos: 0 });
    expect(vazio.db.chamadas.some((c) => c.texto.includes("AS mes") || c.texto.includes('SELECT DISTINCT r.pessoa_ref'))).toBe(false);
  });

  it('sem coleta do worklog: frescor sem-coleta e sem hora; o mês corrente sai parcial e a janela do L6 termina na última coleta, nunca no futuro', async () => {
    const { app } = await montar({ coletas: false });
    const r = await get(app, '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-11-01&ate=2026-11-30');
    const corpo = respostaCapacidadeSchema.parse(r.json());
    expect(corpo.periodo).toEqual({ de: '2026-11-01', ate: '2026-11-02' }); // dia ainda não vivido não é ausência
    expect(corpo.mes).toBe('2026-11');
    expect(corpo.businessmap.frescor).toEqual({ selo: 'sem-coleta', ultimaColetaOk: null });
    expect(corpo.businessmap.investimento.parcial).toBe(true);
    expect(vi.mocked(bm.calcularIndicadoresCategoria).mock.calls[0]![1]).toMatchObject({ periodo: { tipo: 'custom', de: '2026-11-01', ate: '2026-11-02' } });
  });

  it('decisão H: a lista do RH com vigência no período entra pelo SQL (parâmetros, nunca texto); quem saiu da lista no meio do período conta só até a saída; sem hora vem com zero', async () => {
    const { app, db } = await montar({
      pessoas: ['2', '5', '6'], semDias: ['6'],
      // 5: saiu da lista em 15/10, no meio do período; 6: vigência aberta mas sem nenhum apontamento no período
      vigencias: { 5: [{ de: '2026-01-01', ate: '2026-10-15' }] },
    });
    const cap = respostaCapacidadeSchema.parse((await get(app, URL_OK)).json()).businessmap.capacidade;
    expect(cap.pessoas).toHaveLength(3);
    expect(cap.pessoas.map((p) => p.totais.diasNominais)).toEqual([22, 11, 22]); // 1 a 15/10 tem 11 dias úteis
    expect(cap.pessoas.map((p) => p.totais.apontadas)).toEqual([2000, 5000, 0]); // quem não apontou no período vem com zero, não some
    const q = db.chamadas.find((c) => c.texto.includes('SELECT DISTINCT r.pessoa_ref'))!;
    expect(q.texto).toContain('r.vigente_de <= $2::date AND (r.vigente_ate IS NULL OR r.vigente_ate >= $1::date)');
    expect(q.valores).toEqual(['2026-10-01', '2026-10-31', ['Time Alfa']]);
  });

  it('o calendário da referência (feriados) tira o dia do nominal e o trabalho nele vira hora extra', async () => {
    const sem = await montar({ pessoas: ['2'] });
    const com = await montar({ pessoas: ['2'], feriados: ['2026-10-12'] });
    const nominal = async (m: Awaited<ReturnType<typeof montar>>) => respostaCapacidadeSchema.parse((await get(m.app, URL_OK)).json()).businessmap.capacidade.total.nominal;
    expect(await nominal(sem)).toBe(22 * 31680);
    expect(await nominal(com)).toBe(21 * 31680); // 12 de outubro de 2026 é segunda-feira
  });

  it('o schema do ambiente vai ao nome das tabelas; equipe vazia com o nome ligado nem consulta o nome', async () => {
    const { app, db } = await montar({ S: montarEsquemas('t_'), nomesReais: true, equipes: [] });
    expect((await get(app, URL_OK)).statusCode).toBe(200);
    expect(db.chamadas.some((c) => c.texto.includes('t_dspd_bm.dim_card'))).toBe(true);
    expect(db.chamadas.some((c) => c.texto.includes('responsavel_nome'))).toBe(false);
  });

  it('a resposta nunca traz mais de uma equipe: só o rótulo da pedida sai no corpo', async () => {
    const { app } = await montar();
    const r = await get(app, URL_OK);
    expect(r.body).not.toContain('Time Beta');
  });
});

describe('GET /api/v1/tatico/capacidade: entrada e cabeçalhos (R12-3, A5, A7)', () => {
  /** [caso, url, valor da url que a resposta e o log nunca podem repetir] */
  const recusas: [string, string, string][] = [
    ['chave desconhecida', `${URL_OK}&pessoa=pessoa-secreta`, 'pessoa-secreta'],
    ['equipe múltipla por vírgula', '/api/v1/tatico/capacidade?equipe=time-alfa,time-beta&de=2026-10-01&ate=2026-10-31', 'time-beta'],
    ['equipe múltipla repetida', '/api/v1/tatico/capacidade?equipe=time-alfa&equipe=time-beta&de=2026-10-01&ate=2026-10-31', 'time-beta'],
    // K-944: com `todas` aceito, mais de uma equipe continua 400, inclusive `todas` junto de uma equipe, em lista ou repetida
    ['todas junto de uma equipe, em lista', '/api/v1/tatico/capacidade?equipe=todas,time-beta&de=2026-10-01&ate=2026-10-31', 'time-beta'],
    ['todas junto de uma equipe, repetida', '/api/v1/tatico/capacidade?equipe=todas&equipe=time-beta&de=2026-10-01&ate=2026-10-31', 'time-beta'],
    ['três equipes repetidas', '/api/v1/tatico/capacidade?equipe=time-alfa&equipe=time-beta&equipe=time-gama&de=2026-10-01&ate=2026-10-31', 'time-gama'],
    ['período acima do teto (367 dias)', '/api/v1/tatico/capacidade?equipe=time-alfa&de=2025-11-01&ate=2026-11-02', '2025-11-01'],
    ['fim antes do início', '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-10-31&ate=2026-10-01', '2026-10-31'],
    ['sem período', '/api/v1/tatico/capacidade?equipe=time-alfa', 'time-alfa'],
    ['início no futuro', '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-12-01&ate=2026-12-31', '2026-12-01'],
    ['mês no futuro', `${URL_OK}&mes=2026-12`, '2026-12'],
  ];
  it.each(recusas)('400 sem eco, com no-store: %s', async (_caso, url, valor) => {
    const { app, logs, db } = await montar();
    const r = await get(app, url);
    expect(r.statusCode).toBe(400);
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.json().error.code).toBe('VALIDATION_ERROR');
    expect(r.body).not.toContain(valor);
    expect(logs.join('')).not.toContain(valor);
    expect(db.chamadas.some((c) => c.texto.includes('fato_apontamento'))).toBe(false);
  });
  it('o valor recebido nunca volta nem vai ao log, mesmo inválido (marcador no parâmetro)', async () => {
    const { app, logs } = await montar();
    const r = await get(app, `/api/v1/tatico/capacidade?equipe=${MARCADOR}&de=2026-10-01&ate=2026-10-31`);
    expect(r.statusCode).toBe(400);
    expect(r.body).not.toContain(MARCADOR);
    expect(logs.join('')).not.toContain(MARCADOR);
  });
  it('421 sem corpo para Host e Origin fora da lista, com o interruptor de nome ligado e desligado (A7), no-store', async () => {
    for (const nomesReais of [true, false]) {
      const { app, db } = await montar({ nomesReais });
      for (const h of [{ host: 'evil.example.com' }, { host: 'localhost:3000', origin: 'https://evil.example.com' }]) {
        const r = await app.inject({ method: 'GET', url: URL_OK, headers: h });
        expect(r.statusCode).toBe(421);
        expect(r.body).toBe('');
        expect(r.headers['cache-control']).toBe('no-store');
      }
      expect(db.chamadas).toHaveLength(0);
    }
  });
  it('não loga consulta, corpo nem nome: o registro da requisição é só "MÉTODO /caminho"', async () => {
    const { app, logs } = await montar({ nomesReais: true });
    await get(app, URL_OK);
    const todo = logs.join('');
    for (const proibido of ['time-alfa', 'Ficticia', 'Time Alfa', 'de=2026', 'segundos']) expect(todo).not.toContain(proibido);
    expect(todo).toContain('GET /api/v1/tatico/capacidade');
  });
  it('500 vindo do banco: corpo genérico com no-store, e o marcador do erro não vai ao corpo nem ao log (A7)', async () => {
    const { app, logs } = await montar({ falharEm: 'fato_apontamento' });
    const r = await get(app, URL_OK);
    expect(r.statusCode).toBe(500);
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.json()).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno.' } });
    expect(r.body).not.toContain(MARCADOR);
    expect(logs.join('')).not.toContain(MARCADOR);
    expect(logs.join('')).toContain('falha na consulta da aba Capacidade');
  });
});
