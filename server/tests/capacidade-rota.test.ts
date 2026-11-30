import { respostaCapacidadeSchema } from '@metricas-dspd/contratos';
import { acelerato, businessmap, CALENDARIO_PADRAO } from '@metricas-dspd/metricas';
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
  return { ...o, calcularIndicadoresCategoria: vi.fn(o.calcularIndicadoresCategoria) };
});

const MARCADOR = 'PESSOA-FICTICIA-MARCADOR-119';
const AGORA = new Date('2026-11-02T15:00:00Z'); // 2026-11-02 12:00 em America/Sao_Paulo
const BASE_AC = { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } };
const contextos = (): Promise<ContextosDaCapacidade> => Promise.resolve({
  bm: businessmap.criarContextoBM(BASE_BM_VAZIA, '2026-11-02T12:00:00-03:00', CALENDARIO_PADRAO),
  ac: acelerato.criarContextoAC(BASE_AC, '2026-11-02T12:00:00-03:00', CALENDARIO_PADRAO),
  extensaoAC: undefined,
  frescorAC: { selo: 'atual', ultimaColetaOk: '2026-11-02T09:10:00-03:00' },
});

interface Opcoes {
  equipes?: string[];
  /** Linhas de hora (por mês, tipo, objetivo, categoria do tipo). */
  horas?: { mes: string; tipo: string | null; tipo_nome?: string | null; objetivo: string | null; categoria_tipo: string | null; apontamentos: number; segundos: string }[];
  /** `pessoa_ref` da lista do RH com vigência no período e ligada à equipe (decisão H); o filtro em si é do SQL, o banco falso devolve esta lista. */
  pessoas?: string[];
  vigencias?: Record<string, { de: string; ate: string | null }[]>;
  /** Pessoas sem nenhum dia apontado no período. */
  semDias?: string[];
  nomes?: Record<string, string>;
  falharEm?: string;
  /** `false`: nenhuma coleta do worklog registrada. */
  coletas?: boolean;
  /** Feriados do calendário da aba (domínio businessmap, classe apontamento); ausente = sem calendário na referência. */
  feriados?: string[];
  regras?: { regra_id: string; ordem: number; tipo_regra: string; valor: string; categoria: string }[];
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
    if (t.includes("to_char(f.data_apontamento, 'YYYY-MM') AS mes")) return op.horas ?? HORAS;
    if (t.includes('SELECT DISTINCT r.pessoa_ref')) return (op.pessoas ?? ['10', '2', '9']).map((pessoa_ref) => ({ pessoa_ref }));
    // lista do RH: por padrão vigência aberta desde janeiro; `vigencias` troca a de uma pessoa (lista vazia = fora da lista do RH)
    if (t.includes('FROM dspd_bm.ref_pessoa_setor')) return (c.valores[0] as string[]).flatMap((pessoa_ref) => (op.vigencias?.[pessoa_ref] ?? [{ de: '2026-01-01', ate: null }]).map((v) => ({ pessoa_ref, ...v })));
    if (t.includes('GROUP BY pessoa_ref, data_apontamento')) return (c.valores[0] as string[]).filter((pessoa_ref) => !(op.semDias ?? []).includes(pessoa_ref)).map((pessoa_ref) => ({ pessoa_ref, data: '2026-10-05', segundos: String(1000 * Number(pessoa_ref)) }));
    if (t.includes('responsavel_nome')) return Object.entries(op.nomes ?? { 10: 'Carla Ficticia', 2: 'Bruno Ficticio', 9: 'Ana Ficticia' }).map(([pessoa_ref, responsavel_nome]) => ({ pessoa_ref, responsavel_nome }));
    return [];
  });
}

async function montar(op: Opcoes & { nomesReais?: boolean; hosts?: string[]; rede?: ReturnType<typeof criarRede>; S?: ReturnType<typeof montarEsquemas> } = {}) {
  const db = banco(op);
  const logs: string[] = [];
  const app = Fastify({ logger: { ...opcoesLog('info'), stream: { write: (m: string) => { logs.push(m); } } } });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.setErrorHandler(tratarErro);
  await rotasCapacidade(app, { db: db.pool, S: op.S, agora: () => AGORA, nomesReais: op.nomesReais ?? false, contextos, hosts: op.hosts, rede: op.rede });
  return { app, db, logs };
}
const URL_OK = '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-10-01&ate=2026-10-31';
const get = (app: Awaited<ReturnType<typeof montar>>['app'], url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers: { host: 'localhost:3000', ...headers } });

afterEach(() => { vi.mocked(bm.calcularIndicadoresCategoria).mockClear(); });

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
    expect(corpo.acelerato.indicadores).toEqual([]);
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

  it('F = B e decisão H: cada pessoa leva os percentuais e a amostra em dias úteis; quem está na lista sem hora no período aparece com zero; nunca custo', async () => {
    const { app } = await montar({ pessoas: ['2', '6'], semDias: ['6'], nomesReais: true, nomes: { 2: 'Bruno Ficticio', 6: 'Fabio Ficticio' } });
    const r = await get(app, URL_OK);
    const cap = respostaCapacidadeSchema.parse(r.json()).businessmap.capacidade;
    const zero = cap.pessoas.find((p) => p.nome === 'Fabio Ficticio')!;
    expect(zero.totais).toMatchObject({ apontadas: 0, coberturaPct: 0, diasNominais: 22, amostraPequena: false });
    expect(cap.pessoas.find((p) => p.nome === 'Bruno Ficticio')!.totais.coberturaPct).toBeGreaterThan(0);
    expect(JSON.stringify(cap.pessoas)).not.toMatch(/custo|valorHora|reais/i);
    expect(JSON.stringify(respostaCapacidadeSchema.parse(r.json()).businessmap)).not.toContain('valorHoraReais');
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
