import { COLUNAS_API_APONTAMENTO } from '../src/plataforma/db/grants.js';
import { respostaRegularidadeSchema, type RespostaRegularidade } from '@metricas-dspd/contratos';
import { VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE } from '@metricas-dspd/metricas/core';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { criarRede, type RedeDaAba } from '../src/modulos/apontamento/index.js';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// Pedido 113, lote B3 (exceção 2, ADR 0020 R10-1 a R10-8): rota `GET /api/apontamento/regularidade` contra banco falso (o SQL de verdade é provado em
// `apontamento-regularidade.pg.test.ts`). Casos de abuso do parecer: AB-R1, AB-R2 e AB-R8 (só o que a rota lê), AB-R3, AB-R4, AB-R6, AB-R7 (cabeçalho), AB-R11 e AB-R12 (rota).
// Nenhum nome de pessoa: só "Pessoa n" e marcadores que não são nome.

const extra = vi.hoisted(() => ({ modo: 'nenhum' as 'nenhum' | 'pessoa' | 'mes' | 'raiz' }));
vi.mock('../src/modulos/apontamento/regularidade.js', async (importOriginal) => {
  const original = await importOriginal<typeof import('../src/modulos/apontamento/regularidade.js')>();
  return {
    ...original,
    montarRegularidade: async (...a: Parameters<typeof original.montarRegularidade>) => {
      const corpo = await original.montarRegularidade(...a);
      if (extra.modo === 'nenhum') return corpo;
      const c = structuredClone(corpo) as Record<string, unknown> & { pessoas: Record<string, unknown>[] };
      if (extra.modo === 'raiz') c.media = 1;
      else if (extra.modo === 'pessoa') c.pessoas[0]!.posicao = 1;
      else (c.pessoas[0]!.meses as Record<string, unknown>[])[0]!.segundos = 3600;
      return c as unknown as RespostaRegularidade;
    },
  };
});

const MARCADOR = 'MARCADOR-REGULARIDADE-113';
const AGORA = new Date('2026-11-25T15:00:00Z'); // 2026-11-25 12:00 em America/Sao_Paulo (quarta-feira)
const ULTIMA_OK = '2026-11-25';
const JORNADA = 31_680;

type Dia = { pessoa_ref: string; data: string; segundos: number; ausencia: boolean };
const diasUteis = (de: string, ate: string): string[] => {
  const r: string[] = [];
  for (let t = Date.parse(`${de}T00:00:00Z`); t <= Date.parse(`${ate}T00:00:00Z`); t += 86_400_000) {
    const d = new Date(t);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) r.push(d.toISOString().slice(0, 10));
  }
  return r;
};
const dia = (pessoa_ref: string, data: string, segundos = JORNADA, ausencia = false): Dia => ({ pessoa_ref, data, segundos, ausencia });
const diasAntes = (n: number): string => new Date(Date.parse(`${ULTIMA_OK}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

interface Opcoes {
  dias?: Dia[];
  /** `pessoa_ref` -> vigência aberta (true) ou só fechada (false); quem não está aqui é terceiro. */
  rh?: Record<string, boolean>;
  nomes?: Record<string, string>;
  falharEm?: string;
  semColeta?: boolean;
  inicioCarga?: string | null;
  feriados?: string[];
}
function banco(op: Opcoes = {}) {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (op.falharEm !== undefined && t.includes(op.falharEm)) return new Error(`falha do banco com ${MARCADOR}`);
    if (t.includes('ref_versao_criterio')) return [
      { versao_id: '5', vigente_desde: '2026-11-01', descricao: 'Dicionário de subgrupo v1', familia: 'dicionario' },
      { versao_id: '6', vigente_desde: '2026-01-01', descricao: 'Feriados 2026', familia: 'calendario' },
    ];
    if (t.includes('FROM dspd_bm.ref_pessoa_setor')) return Object.entries(op.rh ?? {}).map(([pessoa_ref, vigente]) => ({ pessoa_ref, vigente }));
    if (t.includes("min(parametros ->> 'inicio_carga')")) return [{ inicio: op.inicioCarga === undefined ? '2025-11-01' : op.inicioCarga }];
    if (t.includes('GROUP BY f.pessoa_ref, f.data_apontamento')) return op.dias ?? [];
    if (t.includes('responsavel_nome')) return Object.entries(op.nomes ?? {}).map(([pessoa_ref, responsavel_nome]) => ({ pessoa_ref, responsavel_nome }));
    if (t.includes('ref_calendario_aplicacao')) return op.feriados === undefined ? [] : [{ calendario_id: '1', offset_minutos: -180 }];
    if (t.includes('FROM dspd_core.ref_feriado WHERE')) return (op.feriados ?? []).map((data) => ({ data }));
    if (t.includes('FROM dspd_bm.ctl_coleta')) {
      if (op.semColeta === true) return [];
      return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-25T09:00:00Z'), finalizado_em: new Date('2026-11-25T09:10:00Z') }];
    }
    return [];
  };
  return criarDublePg(responder);
}

type Montagem = Opcoes & { regularidade?: boolean; nomesReais?: boolean; hosts?: string[]; rede?: RedeDaAba };
async function montar(op: Montagem = {}) {
  const db = banco(op);
  const logs: string[] = [];
  const app = await buildApp({
    db: db.pool, agora: () => AGORA, nivelLog: 'info', destinoLog: { write: (m) => { logs.push(m); } },
    apontamento: { pool: db.pool, nomesReais: op.nomesReais ?? false, regularidade: op.regularidade ?? true, hosts: op.hosts, rede: op.rede },
  });
  return { app, db, logs };
}
const URL = '/api/apontamento/regularidade';
const get = (app: Awaited<ReturnType<typeof montar>>['app'], url = URL, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers: { host: 'localhost:3000', ...headers } });
const ler = async (op: Montagem = {}): Promise<{ corpo: RespostaRegularidade; db: ReturnType<typeof banco>; logs: string[] }> => {
  const { app, db, logs } = await montar(op);
  const r = await get(app);
  expect(r.statusCode).toBe(200);
  const corpo = respostaRegularidadeSchema.parse(r.json());
  await app.close();
  return { corpo, db, logs };
};
const mesDe = (p: RespostaRegularidade['pessoas'][number], mes: string) => p.meses.find((m) => m.mes === mes)!;

describe('GET /api/apontamento/regularidade: resposta (R10-2, R10-9)', () => {
  it('devolve o contrato com a janela fixa de 13 meses, só BusinessMap, calculada pela biblioteca, no-store e sem CORS', async () => {
    const { app } = await montar({ dias: [dia('1', '2026-10-05')], rh: { '1': true } });
    const r = await get(app);
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    expect(Object.keys(r.headers).filter((h) => h.startsWith('access-control-'))).toEqual([]);
    const corpo = respostaRegularidadeSchema.parse(r.json());
    expect(corpo.dominio).toBe('businessmap');
    expect(corpo.janela).toEqual({ de: '2025-11', ate: '2026-11' });
    expect(corpo.pessoas[0]!.meses.map((m) => m.mes)).toEqual(['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']);
    expect(corpo.frescor).toEqual({ selo: 'atual', ultimaColetaOk: '2026-11-25T06:10:00-03:00' });
    // só o que marca esta tela: feriados do banco e a regularidade (a marca de capacidade da aba fica de fora)
    expect(corpo.criterios.map((c) => c.id)).toEqual(['calendario-6', `regularidade-${VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE.id}`]);
    await app.close();
  });
  it('classifica pela biblioteca: completo, abaixo, acima, sem; ausência e fim de semana fora da conta; porcentagem inteira de dias completos', async () => {
    const uteis = diasUteis('2026-10-01', '2026-10-30'); // 22 dias úteis (sem feriado cadastrado)
    const dias = uteis.map((d, i) => dia('1', d, i < 12 ? JORNADA : i < 15 ? 3600 : i < 18 ? 40_000 : i < 21 ? 0 : JORNADA, i === 21));
    dias.push(dia('1', '2026-10-03', 7200)); // sábado com apontamento: só a contagem à parte
    const { corpo } = await ler({ dias, rh: { '1': true } });
    const out = mesDe(corpo.pessoas[0]!, '2026-10');
    expect(out).toEqual({
      mes: '2026-10', estado: 'fechado', amostraPequena: false, diasUteisNaConta: 21,
      sem: 3, abaixo: 3, completo: 12, acima: 3, pctCompleto: 57, // 12 de 21 = 57,1 %
      diasForaDaConta: 1, diasForaDosUteisComApontamento: 1,
    });
    const nov = mesDe(corpo.pessoas[0]!, '2026-11');
    expect(nov.estado).toBe('em-andamento');
    expect(mesDe(corpo.pessoas[0]!, '2025-11').estado).not.toBe('em-andamento');
  });
  it('mês antes do início da carga sai sem-dado (nunca "sem apontamento"); sem carga inicial, tudo sem-dado', async () => {
    const { corpo } = await ler({ dias: [dia('1', '2026-10-05')], rh: { '1': true }, inicioCarga: '2026-03-10' });
    const p = corpo.pessoas[0]!;
    for (const m of ['2025-11', '2026-01', '2026-02']) expect(mesDe(p, m)).toMatchObject({ estado: 'sem-dado', diasUteisNaConta: 0, sem: 0, pctCompleto: null });
    const { corpo: semCarga } = await ler({ dias: [dia('1', '2026-10-05')], rh: { '1': true }, inicioCarga: null });
    expect(semCarga.pessoas[0]!.meses.every((m) => m.estado === 'sem-dado')).toBe(true);
  });
  it('sem coleta concluída: selo sem-coleta, ultimaColetaOk nulo e todos os meses sem-dado', async () => {
    const { corpo } = await ler({ dias: [dia('1', '2026-10-05')], rh: { '1': true }, semColeta: true });
    expect(corpo.frescor).toEqual({ selo: 'sem-coleta', ultimaColetaOk: null });
    expect(corpo.pessoas[0]!.meses.every((m) => m.estado === 'sem-dado')).toBe(true);
  });
  it('amostra pequena: menos de 20 dias úteis na conta sai marcada, com a contagem (11a)', async () => {
    const { corpo } = await ler({ dias: diasUteis('2026-11-02', '2026-11-25').map((d) => dia('1', d)), rh: { '1': true } });
    const nov = mesDe(corpo.pessoas[0]!, '2026-11');
    expect(nov).toMatchObject({ estado: 'em-andamento', diasUteisNaConta: 18, amostraPequena: true, completo: 18, pctCompleto: 100 });
  });
  it('a lista vem em ordem alfabética do rótulo (sem nomes: pelo número), nunca por valor', async () => {
    const { corpo } = await ler({
      dias: [dia('10', '2026-10-05'), dia('2', '2026-10-05', 0), dia('9', '2026-10-05', 50_000)],
      rh: { '10': true, '2': true, '9': true },
    });
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p2', 'p9', 'p10']);
    expect(corpo.pessoas.map((p) => p.rotulo)).toEqual(['Pessoa 2', 'Pessoa 9', 'Pessoa 10']);
  });
});

describe('AB-R1: consulta própria e fechada, 400 sem eco (R10-3, A3)', () => {
  const chaves = ['de', 'ate', 'pessoa', 'subgrupo', 'ordem', 'pagina', 'pageSize', 'limite', 'offset', 'cursor', 'nivelMatriz', 'qualquer'];
  it.each(chaves)('?%s=<valor> responde 400 com a forma de erro, sem repetir o valor nem a chave', async (chave) => {
    const { app, db, logs } = await montar({ dias: [dia('1', '2026-10-05')], rh: { '1': true } });
    const r = await get(app, `${URL}?${chave}=${MARCADOR}`);
    expect(r.statusCode).toBe(400);
    expect(r.json().error.code).toBe('VALIDATION_ERROR');
    expect(r.body).not.toContain(MARCADOR);
    expect(r.body).not.toContain(`"${chave}"`);
    expect(logs.join('')).not.toContain(MARCADOR);
    expect(db.chamadas).toEqual([]); // recusada antes de qualquer leitura
    await app.close();
  });
  it('chave vazia, repetida ou com colchetes também é recusada; consulta vazia vale', async () => {
    const { app } = await montar({ rh: { '1': true } });
    for (const q of ['?de=', '?pessoa=p1&pessoa=p2', '?pessoa[]=p1', '?%20=1']) expect((await get(app, `${URL}${q}`)).statusCode, q).toBe(400);
    expect((await get(app, `${URL}?`)).statusCode).toBe(200);
    await app.close();
  });
  it('a janela vem do servidor: nenhum parâmetro de leitura sai da requisição', async () => {
    const { app, db } = await montar({ rh: { '1': true } });
    await get(app);
    const lida = db.chamadas.find((c) => c.texto.includes('GROUP BY f.pessoa_ref, f.data_apontamento'))!;
    expect(lida.valores).toEqual(['2025-11-01', '2026-11-25', 'ausencia']);
    expect(lida.texto).not.toContain('2025-11-01');
    await app.close();
  });
});

describe('AB-R3: forma fechada da resposta (R10-2)', () => {
  it.each(['raiz', 'pessoa', 'mes'] as const)('chave a mais no corpo montado (%s): 500 INTERNAL_ERROR sem o dado', async (modo) => {
    const { app } = await montar({ dias: [dia('1', '2026-10-05')], rh: { '1': true } });
    extra.modo = 'nenhum';
    expect((await get(app)).statusCode).toBe(200);
    extra.modo = modo;
    try {
      const r = await get(app);
      expect(r.statusCode).toBe(500);
      expect(r.json()).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno.' } });
    } finally {
      extra.modo = 'nenhum';
    }
    await app.close();
  });
  it('a resposta não traz horas, segundos, card, subgrupo nem nenhuma chave de comparação', async () => {
    const { app } = await montar({ dias: diasUteis('2026-10-01', '2026-10-30').map((d) => dia('1', d, JORNADA, true)), rh: { '1': true } });
    const r = await get(app);
    const chaves = new Set<string>();
    const percorrer = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(percorrer);
      else if (typeof v === 'object' && v !== null) for (const [k, x] of Object.entries(v)) { chaves.add(k); percorrer(x); }
    };
    percorrer(r.json());
    for (const k of chaves) expect(k, k).not.toMatch(/ausencia|segundo|hora|card|subgrupo|motivo|media|mediana|meta|posicao|faixa|ranking|semaforo|comentario/i);
    await app.close();
  });
});

describe('AB-R4: quem aparece (R10-5, 50a)', () => {
  const dados = (): Opcoes => ({
    rh: { '1': true, '2': false, '6': true },
    dias: [
      dia('1', diasAntes(2)), // CLT com vigência aberta
      dia('2', diasAntes(2)), // CLT com vigência fechada: some, mesmo apontando
      dia('3', diasAntes(31)), // terceiro com o último apontamento há 31 dias: some
      dia('4', diasAntes(29)), // terceiro há 29 dias: aparece
      dia('5', diasAntes(0)), // terceiro com apontamento no dia da última coleta: aparece
      dia('7', diasAntes(30)), // borda da 50a: aparece até o 30º dia sem apontamento (há 30 dias ainda aparece; há 31 some)
    ],
  });
  it('só o CLT vigente (mesmo sem apontar) e o terceiro com apontamento nos últimos 30 dias corridos', async () => {
    const { corpo } = await ler(dados());
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p1', 'p4', 'p5', 'p6', 'p7']);
  });
  it('só o terceiro com apontamento recente aparece; o CLT vigente sem apontar também', async () => {
    const { corpo } = await ler({ ...dados(), dias: [dia('4', diasAntes(29))] });
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p1', 'p4', 'p6']);
  });
  it('sem coleta concluída nenhum terceiro aparece; o CLT vigente aparece', async () => {
    const { corpo } = await ler({ ...dados(), semColeta: true });
    expect(corpo.pessoas.map((p) => p.pessoaRef)).toEqual(['p1', 'p6']);
  });
  it('pessoa sem `pessoa_ref` ou excluída nem entra na consulta: o SQL filtra no banco e usa só colunas do papel', async () => {
    const { db } = await ler(dados());
    const sql = db.chamadas.find((c) => c.texto.includes('GROUP BY f.pessoa_ref, f.data_apontamento'))!.texto;
    expect(sql).toContain('f.excluido_em IS NULL');
    expect(sql).toContain('f.pessoa_ref IS NOT NULL');
    expect(sql).toContain('sum(f.segundos)'); // soma no banco: a linha por card não sai
    expect(sql).not.toMatch(/card_id|comentario|logged_time_id|responsavel_id|\*/);
  });
});

describe('AB-R2 e AB-R8 (rota): a leitura fica no perímetro do papel dspd_api_apontamento, sem objeto novo', () => {
  it('toda tabela lida está no GRANT por coluna da aba; nenhuma tabela de pessoa nova, sem `SELECT *` e sem coluna fora da lista', async () => {
    const { db } = await ler({ dias: [dia('1', '2026-10-05')], rh: { '1': true }, nomes: { '1': 'x' }, nomesReais: true });
    const conhecidas = new Set(Object.keys(COLUNAS_API_APONTAMENTO).map((t) => t.replace(/^bm\./, 'dspd_bm.').replace(/^core\./, 'dspd_core.')));
    const sql = db.chamadas.map((c) => c.texto).join('\n');
    expect(sql).not.toMatch(/SELECT\s+\*/i);
    expect(sql).not.toMatch(/responsavel_id|user_id|comentario|logged_time_id|centro_custo|\bcreate\b|\binsert\b|\bupdate\b|\bdelete\b/i);
    const usadas = [...sql.matchAll(/(?:FROM|JOIN)\s+(dspd_\w+\.\w+)/g)].map((m) => m[1]!);
    expect(usadas.length).toBeGreaterThan(3);
    for (const t of usadas) expect(conhecidas.has(t), t).toBe(true);
    expect(sql).not.toContain(S_PADRAO.ac); // nunca o Acelerato
    expect(sql).not.toMatch(/\bFROM dspd_bm\.(stg_|evt_|cfg_)/);
  });
  it('a vigência do RH sai só como booleano: nem o centro de custo nem o setor são lidos', async () => {
    const { db } = await ler({ rh: { '1': true } });
    const rh = db.chamadas.find((c) => c.texto.includes('ref_pessoa_setor'))!.texto;
    expect(rh).toContain('bool_or(vigente_ate IS NULL)');
    expect(rh).not.toContain('centro_custo');
  });
});

describe('AB-R6: Host e Origin fora da lista, 421 sem corpo (R4-5, R7-1)', () => {
  const hosts = ['metricas.homol.exemplo.com'];
  const casos: [string, Record<string, string>][] = [
    ['Host desconhecido', { host: 'outro.exemplo.com' }],
    ['subdomínio de nome cadastrado', { host: `sub.${hosts[0]!}` }],
    ['nome cadastrado como sufixo', { host: `x${hosts[0]!}` }],
    ['Origin fora da lista', { host: hosts[0]!, origin: 'https://evil.example.com' }],
    ['Origin de subdomínio de nome cadastrado', { host: hosts[0]!, origin: `https://sub.${hosts[0]!}` }],
    ['IP de LAN não cadastrado', { host: '192.168.1.21' }],
  ];
  it.each(casos)('421 sem corpo e sem eco: %s', async (_n, cab) => {
    const { app, db } = await montar({ hosts, dias: [dia('1', '2026-10-05')], rh: { '1': true } });
    const r = await app.inject({ method: 'GET', url: URL, headers: cab });
    expect(r.statusCode).toBe(421);
    expect(r.body).toBe('');
    expect(r.headers['cache-control']).toBe('no-store');
    expect(db.chamadas).toEqual([]);
    await app.close();
  });
  it('o nome cadastrado passa e a conferência vale também com o interruptor desligado (421 antes do 404)', async () => {
    const ligada = await montar({ hosts, dias: [dia('1', '2026-10-05')], rh: { '1': true } });
    expect((await ligada.app.inject({ method: 'GET', url: URL, headers: { host: hosts[0]! } })).statusCode).toBe(200);
    await ligada.app.close();
    const desligada = await montar({ hosts, regularidade: false });
    expect((await desligada.app.inject({ method: 'GET', url: URL, headers: { host: 'outro.exemplo.com' } })).statusCode).toBe(421);
    expect((await desligada.app.inject({ method: 'GET', url: URL, headers: { host: hosts[0]! } })).statusCode).toBe(404);
    await desligada.app.close();
  });
});

describe('AB-R7 (cabeçalho) e log: no-store em toda resposta, sem corpo, rótulo nem pessoa_ref no log (M-R4)', () => {
  it('Cache-Control: no-store no 200, no 400, no 404, no 421 e no 500; nenhum Access-Control-*', async () => {
    const ligada = await montar({ dias: [dia('1', '2026-10-05')], rh: { '1': true }, hosts: ['metricas.exemplo.com'] });
    const hdr = { host: 'metricas.exemplo.com' };
    const respostas = [
      await ligada.app.inject({ method: 'GET', url: URL, headers: hdr }),
      await ligada.app.inject({ method: 'GET', url: `${URL}?pessoa=p1`, headers: hdr }),
      await ligada.app.inject({ method: 'GET', url: URL, headers: { host: 'outro.exemplo.com' } }),
    ];
    await ligada.app.close();
    const desligada = await montar({ regularidade: false });
    respostas.push(await get(desligada.app));
    await desligada.app.close();
    const quebrada = await montar({ falharEm: 'GROUP BY f.pessoa_ref' });
    const r500 = await get(quebrada.app);
    respostas.push(r500);
    await quebrada.app.close();
    expect(respostas.map((r) => r.statusCode)).toEqual([200, 400, 421, 404, 500]);
    for (const r of respostas) {
      expect(r.headers['cache-control']).toBe('no-store');
      expect(Object.keys(r.headers).filter((h) => h.startsWith('access-control-'))).toEqual([]);
    }
    expect(r500.body).not.toContain(MARCADOR);
  });
  it('o log não traz corpo, rótulo, pessoa_ref, consulta nem a mensagem do driver', async () => {
    const { app, logs } = await montar({ dias: [dia('7', '2026-10-05')], rh: { '7': true }, nomes: { '7': MARCADOR }, nomesReais: true });
    await get(app);
    await get(app, `${URL}?pessoa=p7`);
    await app.close();
    const quebrada = await montar({ falharEm: 'GROUP BY f.pessoa_ref', dias: [dia('7', '2026-10-05')] });
    await get(quebrada.app);
    await quebrada.app.close();
    const todos = [...logs, ...quebrada.logs].join('\n');
    expect(todos).not.toContain(MARCADOR);
    expect(todos).not.toMatch(/"p7"|Pessoa 7|pessoa_ref|pessoa=p7|regularidade\?/);
    expect(todos).toContain('falha na consulta da regularidade do apontamento');
  });
});

describe('AB-R11: o nome real só com o interruptor de nome ligado e cliente da rede interna (R8-2)', () => {
  const rede = criarRede(['10.0.0.0/8'], ['10.244.0.0/16']);
  const hosts = ['metricas.homol.exemplo.com'];
  const base = { dias: [dia('1', '2026-10-05')], rh: { '1': true }, nomes: { '1': MARCADOR } };
  const pedir = (app: Awaited<ReturnType<typeof montar>>['app'], remoteAddress: string, xff?: string) =>
    app.inject({ method: 'GET', url: URL, remoteAddress, headers: { host: hosts[0]!, ...(xff === undefined ? {} : { 'x-forwarded-for': xff }) } });

  it('interruptor de nome desligado: "Pessoa n", mesmo da rede interna e com o nome cadastrado', async () => {
    const { app, db } = await montar({ ...base, nomesReais: false, rede, hosts });
    const r = await pedir(app, '10.244.1.7', '10.20.1.5');
    expect(r.statusCode).toBe(200);
    expect(r.body).not.toContain(MARCADOR);
    expect(respostaRegularidadeSchema.parse(r.json())).toMatchObject({ nomesReais: false, pessoas: [{ pessoaRef: 'p1', rotulo: 'Pessoa 1' }] });
    expect(db.chamadas.some((c) => c.texto.includes('responsavel_nome'))).toBe(false); // a coluna do nome nem é lida
    await app.close();
  });
  it('ligado: o nome só para quem vem da rede interna; fora dela ou com XFF forjado, "Pessoa n" e 200', async () => {
    const { app } = await montar({ ...base, nomesReais: true, rede, hosts });
    const interno = await pedir(app, '10.244.1.7', '10.20.1.5');
    expect(interno.statusCode).toBe(200);
    expect(respostaRegularidadeSchema.parse(interno.json())).toMatchObject({ nomesReais: true, pessoas: [{ rotulo: MARCADOR }] });
    for (const xff of ['200.1.2.3', '10.20.1.5, 200.1.2.3', undefined]) {
      const r = await pedir(app, '10.244.1.7', xff);
      expect(r.statusCode, String(xff)).toBe(200);
      expect(r.body).not.toContain(MARCADOR);
      expect(respostaRegularidadeSchema.parse(r.json())).toMatchObject({ nomesReais: false, pessoas: [{ rotulo: 'Pessoa 1' }] });
    }
    await app.close();
  });
  it('com hosts e sem rede configurada, o nome some (falha fechada)', async () => {
    const { app } = await montar({ ...base, nomesReais: true, hosts });
    const r = await app.inject({ method: 'GET', url: URL, headers: { host: hosts[0]! } });
    expect(r.statusCode).toBe(200);
    expect(r.body).not.toContain(MARCADOR);
    await app.close();
  });
});

describe('AB-R12: interruptor REGULARIDADE_APONTAMENTO (R10-8)', () => {
  it('desligado (e ausente): 404 sem corpo, sem ler o banco, mesmo com consulta inválida; a aba segue funcionando', async () => {
    for (const regularidade of [false, undefined]) {
      const db = banco({ dias: [dia('1', '2026-10-05')], rh: { '1': true } });
      const app = await buildApp({ db: db.pool, agora: () => AGORA, nivelLog: 'silent', apontamento: { pool: db.pool, nomesReais: false, ...(regularidade === undefined ? {} : { regularidade }) } });
      for (const url of [URL, `${URL}?pessoa=p1`, `${URL}?x=1&y=2`]) {
        const r = await get(app, url);
        expect(r.statusCode, url).toBe(404);
        expect(r.body).toBe('');
        expect(r.headers['cache-control']).toBe('no-store');
      }
      expect(db.chamadas).toEqual([]);
      expect((await get(app, '/api/apontamento')).statusCode).toBe(200);
      await app.close();
    }
  });
  it('ligado: 200 com o contrato', async () => {
    const { app } = await montar({ regularidade: true, rh: { '1': true } });
    expect((await get(app)).statusCode).toBe(200);
    await app.close();
  });
});

describe('desempenho (ADR 0003, A1: p95 de GET de painel < 300 ms), resposta única com todas as pessoas (55b)', () => {
  it('84 pessoas e 13 meses de dias: p95 da montagem e da serialização, com o banco falso (o SQL é medido no teste pg)', async () => {
    const uteis = diasUteis('2025-11-03', '2026-11-25');
    const refs = Array.from({ length: 84 }, (_, i) => String(i + 1));
    const dias = refs.flatMap((ref, i) => uteis.map((d, j) => dia(ref, d, (i + j) % 7 === 0 ? 0 : JORNADA + ((i * j) % 5) * 600)));
    const rh = Object.fromEntries(refs.map((r) => [r, true]));
    const { app } = await montar({ dias, rh });
    const tempos: number[] = [];
    let tamanho = 0;
    for (let i = 0; i < 21; i++) {
      const t0 = performance.now();
      const r = await get(app);
      tempos.push(performance.now() - t0);
      expect(r.statusCode).toBe(200);
      tamanho = r.body.length;
    }
    await app.close();
    const frio = tempos[0]!;
    const resto = tempos.slice(1).sort((a, b) => a - b);
    const p95 = resto[Math.ceil(resto.length * 0.95) - 1]!;
    process.stderr.write(`regularidade B3: ${refs.length} pessoas x 13 meses, ${dias.length} dias lidos; frio ${frio.toFixed(0)} ms; p95 ${p95.toFixed(0)} ms (n=${resto.length}); corpo ${tamanho} bytes\n`);
    expect(p95).toBeLessThan(300);
  });
});
