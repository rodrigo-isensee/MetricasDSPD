import { CATALOGO_CARTOES, marcacaoExibicaoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { JANELA_GRAVACOES_MS, MAX_GRAVACOES } from '../src/modulos/exibicao/limite.js';
import { criarDublePg, type Chamada } from './duble-pg.js';

// Pedidos 117 e 122, B3b-2 (E1.101; ADR 0040, S3 a S6; CA-S5 a CA-S10 e o critério de parada do 117): `PUT /api/v1/exibicao` sem código de edição (decisão do dono de 10:26). Sem Postgres: o dublê guarda
// as versões em memória e responde a leitura da vigente e o INSERT. A corrida de verdade (CA-S7) e os papéis reais estão em `exibicao-escrita.pg.test.ts`.
const T0 = new Date('2026-11-28T12:00:00Z');
const nucleo = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo')!;
const nucleo2 = CATALOGO_CARTOES.find((c) => c.grupo === 'nucleo' && c.painel === nucleo.painel && c.id !== nucleo.id)!;
const compl = CATALOGO_CARTOES.find((c) => c.grupo === 'complementar' && c.painel === nucleo.painel)!;
const perc = CATALOGO_CARTOES.find((c) => c.grupo === 'percepcao')!;
const outroPainel = CATALOGO_CARTOES.find((c) => c.painel !== nucleo.painel && c.grupo !== 'percepcao')!;

type Linha = { versao_id: number; conteudo: unknown; registrado_em: Date; revisao_base: number };

/** Banco em memória: a vigente é a de maior id; o INSERT só grava se a base for a vigente e ainda não usada (a mesma regra do SQL real). */
function banco(inicial: Linha[] = []) {
  const linhas = [...inicial];
  const vigente = (): Linha | undefined => [...linhas].sort((a, b) => b.versao_id - a.versao_id)[0];
  let perdeCorrida = false;
  const responder = (c: Chamada) => {
    if (c.texto.startsWith('SELECT versao_id')) { const v = vigente(); return v === undefined ? [] : [v]; }
    if (c.texto.includes('INSERT INTO')) {
      const base = Number(c.valores[1]);
      const atual = vigente()?.versao_id ?? 0;
      if (perdeCorrida || base !== atual || linhas.some((l) => l.revisao_base === base)) return [];
      const nova = { versao_id: atual + 1, conteudo: JSON.parse(c.valores[0] as string) as unknown, registrado_em: T0, revisao_base: base };
      linhas.push(nova);
      return [{ versao_id: String(nova.versao_id), registrado_em: nova.registrado_em }];
    }
    return [];
  };
  return { linhas, responder, perderCorrida: () => { perdeCorrida = true; } };
}

async function montar(opcoes: { inicial?: Linha[]; relogio?: { t: number }; redeLocal?: string; hosts?: readonly string[] } = {}) {
  const b = banco(opcoes.inicial);
  const api = criarDublePg((c) => (c.texto.startsWith('SELECT versao_id') ? b.linhas.slice(-1).map((l) => ({ ...l })) : []));
  const exibicao = criarDublePg(b.responder);
  const logs: string[] = [];
  const relogio = opcoes.relogio ?? { t: T0.getTime() };
  const app = await buildApp({
    db: api.pool, agora: () => new Date(relogio.t), nivelLog: 'info', modoMock: true, destinoLog: { write: (m) => { logs.push(m); } },
    exibicao: { pool: exibicao.pool, ...(opcoes.redeLocal === undefined ? {} : { redeLocal: opcoes.redeLocal }), ...(opcoes.hosts === undefined ? {} : { hosts: opcoes.hosts }) },
  });
  const put = (payload: unknown, headers: Record<string, string | string[]> = {}, tipo = 'application/json') =>
    app.inject({ method: 'PUT', url: '/api/v1/exibicao', payload: typeof payload === 'string' ? payload : JSON.stringify(payload), headers: { 'content-type': tipo, ...headers } });
  const inserts = () => exibicao.chamadas.filter((c) => c.texto.includes('INSERT INTO'));
  return { app, api, exibicao, banco: b, logs, put, inserts, relogio };
}
const corpo = (revisao: number, paineis: object = { [nucleo.painel]: { lugar: {}, desabilitar: [nucleo.id] } }) => ({ revisao, paineis });
const eventos = (logs: string[], msg: string) => logs.map((l) => JSON.parse(l) as Record<string, unknown>).filter((l) => l.msg === msg);

describe('PUT /api/v1/exibicao: gravação (200)', () => {
  it('grava a versão nova com os dois controles de uma vez, sobre a revisão lida, e devolve a marcação nova', async () => {
    const { put, inserts, exibicao, api, banco: b } = await montar();
    const ordem = [nucleo.id, nucleo2.id].sort();
    const r = await put(corpo(0, { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: [...ordem].reverse() } }));
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    const j = r.json();
    expect(marcacaoExibicaoSchema.safeParse(j).success).toBe(true);
    expect(j).toEqual({
      versao: 2, revisao: 1, atualizadoEm: T0.toISOString(),
      paineis: { [nucleo.painel]: { lugar: { [compl.id]: 'painel' }, desabilitar: ordem } },
    });
    // Conteúdo canônico (ids em ordem), base = revisão lida; só `conteudo` e `revisao_base` no INSERT (nunca `origem`, `versao_id` nem `registrado_em`).
    expect(inserts()).toHaveLength(1);
    const q = inserts()[0]!;
    expect(q.texto).toMatch(/INSERT INTO dspd_core\.pref_exibicao_versao \(conteudo, revisao_base\)/);
    expect(q.texto).toContain('ON CONFLICT ON CONSTRAINT uq_pref_exibicao_versao_base DO NOTHING');
    expect(q.texto).toContain('coalesce((SELECT max(versao_id)');
    expect(q.texto).not.toMatch(/origem/);
    expect(JSON.parse(q.valores[0] as string)).toEqual({ versao: 2, paineis: j.paineis });
    expect(q.valores[1]).toBe(0);
    expect(b.linhas).toHaveLength(1);
    // Uma transação só, no pool da escrita (em produção é o mesmo da API; o teste os separa para ver por onde cada coisa passa); o do GET não recebe a escrita.
    expect(exibicao.chamadas.map((c) => c.texto.split(/\s/)[0])).toEqual(['BEGIN', 'SELECT', 'INSERT', 'COMMIT']);
    expect(api.chamadas.filter((c) => /INSERT|UPDATE|DELETE/.test(c.texto))).toEqual([]);
  });

  it('o log exibicao.gravada conta lugar e habilitada mudados e o total desabilitado por painel, sem conteúdo nem IP', async () => {
    const { put, logs } = await montar();
    const r = await put(corpo(0, { [nucleo.painel]: { lugar: { [compl.id]: 'painel', [nucleo.id]: 'painel' }, desabilitar: [nucleo.id, nucleo2.id] } }));
    expect(r.statusCode).toBe(200);
    const [gravada] = eventos(logs, 'exibicao.gravada');
    // `nucleo.id: 'painel'` é o lugar do catálogo (não muda); só o `compl.id` muda de lugar.
    expect(gravada).toMatchObject({ versaoId: 1, revisaoBase: 0, lugaresMudados: 1, habilitadasMudadas: 2, desabilitadasTotal: 2, desabilitadasPorPainel: { [nucleo.painel]: 2 } });
    expect(typeof gravada!.requestId).toBe('string');
    const todo = logs.join('\n');
    for (const proibido of ['127.0.0.1', nucleo.id, compl.id]) expect(todo, proibido).not.toContain(proibido);
  });

  it('gravar de novo a versão anterior desfaz (inclusive a que desabilita todo o núcleo, P-122-S1 = a: sem trava) e o log mostra o total', async () => {
    const { put, banco: b, logs } = await montar();
    const todos = Object.fromEntries(['operacional', 'tatico', 'estrategico', 'sustentacao'].map((p) => [
      p, { lugar: {}, desabilitar: CATALOGO_CARTOES.filter((c) => c.painel === p && c.grupo !== 'percepcao').map((c) => c.id) },
    ]));
    const massa = await put(corpo(0, todos));
    expect(massa.statusCode).toBe(200);
    const total = CATALOGO_CARTOES.filter((c) => c.grupo !== 'percepcao').length;
    expect(eventos(logs, 'exibicao.gravada')[0]).toMatchObject({ habilitadasMudadas: total, desabilitadasTotal: total });
    const volta = await put(corpo(1, {}));
    expect(volta.statusCode).toBe(200);
    expect(volta.json().paineis).toEqual({});
    expect(b.linhas.map((l) => l.revisao_base)).toEqual([0, 1]);
  });

  it('corpo igual à vigente: 200 com a vigente, nenhuma versão nova e não conta no limite por hora', async () => {
    const { put, inserts, relogio } = await montar();
    expect((await put(corpo(0))).statusCode).toBe(200);
    const n = inserts().length;
    for (let i = 0; i < MAX_GRAVACOES + 5; i++) {
      const igual = await put(corpo(1, { [nucleo.painel]: { desabilitar: [nucleo.id] } }));
      expect(igual.statusCode, `igual ${i}`).toBe(200);
      expect(igual.json().revisao).toBe(1);
    }
    expect(inserts()).toHaveLength(n);
    // Bloco vazio equivale a bloco ausente.
    expect((await put(corpo(1, { [nucleo.painel]: { lugar: {}, desabilitar: [nucleo.id] }, [outroPainel.painel]: { lugar: {}, desabilitar: [] } }))).json().revisao).toBe(1);
    expect(relogio.t).toBe(T0.getTime());
  });

  it('a ordem dos ids não muda a marcação: a mesma lista em outra ordem é igual (nenhuma versão nova)', async () => {
    const { put, inserts } = await montar();
    const [a, b] = [nucleo.id, nucleo2.id].sort() as [string, string];
    const gravada = await put(corpo(0, { [nucleo.painel]: { desabilitar: [b, a] } }));
    expect(gravada.json().paineis[nucleo.painel].desabilitar).toEqual([a, b]);
    const outra = await put(corpo(1, { [nucleo.painel]: { desabilitar: [a, b] } }));
    expect(outra.statusCode).toBe(200);
    expect(outra.json().revisao).toBe(1);
    expect(inserts()).toHaveLength(1);
  });

  it('A1 do B3a: conteúdo inválido ou de versão 3 na vigente lê como padrão com a revisão da coluna, e o PUT sobre ela grava (sem 409 permanente)', async () => {
    for (const conteudo of [{ versao: 3, paineis: {} }, [], 'x', { paineis: {} }]) {
      const { put, app, banco: b } = await montar({ inicial: [{ versao_id: 5, conteudo, registrado_em: T0, revisao_base: 4 }] });
      const lida = (await app.inject('/api/v1/exibicao')).json();
      expect(lida.revisao).toBe(5);
      expect((await put(corpo(0))).statusCode, 'a revisão 0 já não vale').toBe(409);
      const ok = await put(corpo(5));
      expect(ok.statusCode).toBe(200);
      expect(ok.json().revisao).toBe(6);
      expect(b.linhas.at(-1)!.revisao_base).toBe(5);
    }
  });
});

describe('PUT /api/v1/exibicao: o que recusa', () => {
  it('desligada (sem deps.exibicao): 404 e nenhuma consulta de escrita', async () => {
    const d = criarDublePg();
    const app = await buildApp({ db: d.pool, agora: () => T0, nivelLog: 'silent', modoMock: true });
    const r = await app.inject({ method: 'PUT', url: '/api/v1/exibicao', payload: corpo(0), headers: { 'content-type': 'application/json' } });
    expect(r.statusCode).toBe(404);
    expect(d.chamadas).toEqual([]);
  });

  it('limite de gravações: a 61.ª na hora dá 429 (e a 60.ª passa); uma hora depois libera', async () => {
    const { put, relogio, inserts } = await montar();
    for (let i = 0; i < MAX_GRAVACOES; i++) {
      const r = await put(corpo(i, i % 2 === 0 ? { [nucleo.painel]: { desabilitar: [nucleo.id] } } : {}));
      expect(r.statusCode, `gravação ${i + 1}`).toBe(200);
    }
    const n = inserts().length;
    const r = await put(corpo(MAX_GRAVACOES, { [nucleo.painel]: { desabilitar: [nucleo2.id] } }));
    expect(r.statusCode).toBe(429);
    expect(inserts()).toHaveLength(n);
    relogio.t += JANELA_GRAVACOES_MS;
    expect((await put(corpo(MAX_GRAVACOES, { [nucleo.painel]: { desabilitar: [nucleo2.id] } }))).statusCode).toBe(200);
  });

  it('conflito de revisão não conta no limite de gravações', async () => {
    const { put } = await montar();
    for (let i = 0; i < MAX_GRAVACOES + 3; i++) expect((await put(corpo(99))).statusCode).toBe(409);
    expect((await put(corpo(0))).statusCode).toBe(200);
  });

  it('CA-S5 e CA-S12: corpo fora do contrato dá 400 e nenhuma linha nova', async () => {
    const { put, exibicao, inserts } = await montar();
    const p = nucleo.painel;
    const casos: Record<string, unknown> = {
      'lugar com id de outro painel': corpo(0, { [p]: { lugar: { [outroPainel.id]: 'painel' } } }),
      'lugar com id da percepção': corpo(0, { [p]: { lugar: { [perc.id]: 'painel' } } }),
      'desabilitar com id de outro painel': corpo(0, { [p]: { desabilitar: [outroPainel.id] } }),
      'desabilitar com id da percepção': corpo(0, { [p]: { desabilitar: [perc.id] } }),
      'desabilitar repetido': corpo(0, { [p]: { desabilitar: [nucleo.id, nucleo.id] } }),
      'desabilitar com valor não texto': corpo(0, { [p]: { desabilitar: [7] } }),
      'desabilitar que não é lista': corpo(0, { [p]: { desabilitar: nucleo.id } }),
      'valor de lugar oculto': corpo(0, { [p]: { lugar: { [compl.id]: 'oculto' } } }),
      'chave extra no bloco do painel': corpo(0, { [p]: { lugar: {}, oculta: [nucleo.id] } }),
      'painel desconhecido': corpo(0, { fantasma: { lugar: {} } }),
      'chave extra na raiz': { ...corpo(0), extra: 1 },
      'origem do cliente': { ...corpo(0), origem: 'time' },
      'atualizadoEm do cliente': { ...corpo(0), atualizadoEm: '2026-01-01T00:00:00Z' },
      'versao 1 no corpo': { ...corpo(0), versao: 1 },
      'revisao negativa': corpo(-1),
      'revisao fracionária': corpo(0.5),
      'revisao em texto': corpo('0' as never),
      'sem revisao': { paineis: {} },
      'sem paineis': { revisao: 0 },
      'lista no lugar do objeto': [],
      JSON_nulo: 'null',
    };
    for (const [nome, payload] of Object.entries(casos)) {
      const r = await put(payload);
      expect(r.statusCode, nome).toBe(400);
    }
    expect(JSON.parse((await put('{quebrado')).body).error).toBeDefined();
    expect(exibicao.chamadas).toEqual([]);
    expect(inserts()).toEqual([]);
  });

  it('o 400 registra exibicao.recusada com o motivo corpo e nada do corpo', async () => {
    const { put, logs } = await montar();
    await put(corpo(0, { [nucleo.painel]: { desabilitar: ['segredo-no-corpo'] } }));
    const [rec] = eventos(logs, 'exibicao.recusada');
    expect(rec).toMatchObject({ motivo: 'corpo' });
    expect(logs.join('\n')).not.toContain('segredo-no-corpo');
  });

  it('CA-S6: corpo de 17 KiB dá 413, content-type de texto ou outro tipo dá 415, e nenhuma linha nova', async () => {
    const { put, exibicao } = await montar();
    const grande = JSON.stringify({ revisao: 0, paineis: {}, lixo: 'x'.repeat(17 * 1024) });
    expect((await put(grande)).statusCode).toBe(413);
    expect((await put(corpo(0), {}, 'text/plain')).statusCode).toBe(415);
    expect((await put(corpo(0), {}, 'application/x-www-form-urlencoded')).statusCode).toBe(415);
    expect((await put(corpo(0), {}, 'application/xml')).statusCode).toBe(415);
    expect(exibicao.chamadas).toEqual([]);
  });

  it('corpo de 16 KiB é aceito pelo parser (o limite é acima disso); o que passa do schema segue para o 400', async () => {
    const { put } = await montar();
    const base = JSON.stringify({ revisao: 0, paineis: {}, l: '' });
    const folga = 16 * 1024 - base.length;
    const r = await put(JSON.stringify({ revisao: 0, paineis: {}, l: 'x'.repeat(folga) }));
    expect(Buffer.byteLength(JSON.stringify({ revisao: 0, paineis: {}, l: 'x'.repeat(folga) }))).toBe(16 * 1024);
    expect(r.statusCode).toBe(400);
  });

  it('409: revisão diferente da vigente, e a corrida perdida (o banco devolve nada), sem linha nova e com o motivo revisao no log', async () => {
    const m = await montar();
    expect((await m.put(corpo(0))).statusCode).toBe(200);
    const velha = await m.put(corpo(0, {}));
    expect(velha.statusCode).toBe(409);
    expect(velha.json().error.code).toBe('REVISAO_DESATUALIZADA');
    const futura = await m.put(corpo(2, {}));
    expect(futura.statusCode).toBe(409);
    expect(m.banco.linhas).toHaveLength(1);
    // Corrida: a leitura dentro da transação ainda vê a base certa, mas o INSERT perde para a gravação do outro (ON CONFLICT DO NOTHING).
    m.banco.perderCorrida();
    const perdida = await m.put(corpo(1, {}));
    expect(perdida.statusCode).toBe(409);
    expect(m.banco.linhas).toHaveLength(1);
    expect(eventos(m.logs, 'exibicao.recusada').filter((e) => e.motivo === 'revisao')).toHaveLength(3);
    expect(eventos(m.logs, 'exibicao.gravada')).toHaveLength(1);
  });

  it('banco fora: 500 sem detalhe interno, a transação é desfeita e a conexão volta ao pool', async () => {
    const e = criarDublePg((c) => (c.texto.includes('INSERT INTO') ? new Error('senha=segredo host=10.0.0.1') : c.texto.startsWith('SELECT') ? [] : []));
    const app = await buildApp({ db: criarDublePg().pool, agora: () => T0, nivelLog: 'silent', modoMock: true, exibicao: { pool: e.pool } });
    const r = await app.inject({ method: 'PUT', url: '/api/v1/exibicao', payload: corpo(0), headers: { 'content-type': 'application/json' } });
    expect(r.statusCode).toBe(500);
    expect(r.body).not.toContain('segredo');
    expect(e.chamadas.map((c) => c.texto).at(-1)).toBe('ROLLBACK');
    expect(e.estado.liberados).toBe(1);
  });
});

describe('PUT /api/v1/exibicao: vazamento e origem (CA-S9, CA-S10)', () => {
  it('CA-S9: nenhum PUT (200, 400, 409, 429) deixa o IP ou o conteúdo no log nem na resposta', async () => {
    const { put, logs } = await montar();
    const respostas = [await put(corpo(0)), await put('{quebrado'), await put(corpo(99))];
    for (let i = 1; i < MAX_GRAVACOES; i++) respostas.push(await put(corpo(i, i % 2 === 0 ? { [nucleo.painel]: { desabilitar: [nucleo.id] } } : {})));
    respostas.push(await put(corpo(MAX_GRAVACOES, { [nucleo.painel]: { desabilitar: [nucleo2.id] } })));
    expect(respostas.map((r) => r.statusCode)).toContain(429);
    const tudo = [logs.join('\n'), ...respostas.map((r) => r.body + JSON.stringify(r.headers))].join('\n');
    expect(tudo).not.toContain('127.0.0.1');
    expect(logs.join('\n')).not.toContain(nucleo.id);
    // A requisição em si não deixa linha de log com o endereço do cliente (o log de requisição do Fastify o trazia): só os eventos da marcação e os avisos.
    expect(logs.map((l) => (JSON.parse(l) as { req?: unknown }).req).filter((x) => x !== undefined)).toEqual([]);
  });

  it('CA-S10: nenhuma resposta do PUT, do GET nem do OPTIONS leva Access-Control-Allow-*', async () => {
    const { app, put } = await montar();
    const origem = { origin: 'https://outro-site.example', 'access-control-request-method': 'PUT' };
    const respostas = [
      await app.inject({ method: 'OPTIONS', url: '/api/v1/exibicao', headers: origem }),
      await app.inject({ method: 'OPTIONS', url: '/api/exibicao', headers: origem }),
      await app.inject({ method: 'GET', url: '/api/v1/exibicao', headers: origem }),
      await put(corpo(0), { origin: 'https://outro-site.example' }),
    ];
    for (const r of respostas) expect(Object.keys(r.headers).filter((h) => h.startsWith('access-control-'))).toEqual([]);
    expect(respostas[0]!.statusCode).toBe(404);
  });

  it('E1.162 (A3): Origin ou Host fora da lista dá 421 sem gravar nem ecoar o valor; Origin local e ausente passam', async () => {
    const { put, inserts, logs } = await montar();
    const fora = await put(corpo(0), { origin: 'https://atacante.example' });
    expect(fora.statusCode).toBe(421);
    expect(fora.body).not.toContain('atacante');
    const hostFora = await put(corpo(0), { host: 'rebind.example' });
    expect(hostFora.statusCode).toBe(421);
    expect(inserts()).toHaveLength(0);
    expect(logs.join('\n')).not.toContain('atacante');
    expect(logs.join('\n')).not.toContain('rebind');
    expect((await put(corpo(0), { origin: 'http://localhost:5173' })).statusCode).toBe(200);
    expect((await put(corpo(1))).statusCode).toBe(200);
  });

  it('E1.166 (A1 do QA): com hosts e com redeLocal declarados, o Host e o Origin desses nomes gravam (200) e o resto segue 421', async () => {
    const { put, inserts } = await montar({ hosts: ['Metricas.Homol.Example'], redeLocal: '192.168.10.20' });
    const oficial = await put(corpo(0), { host: 'metricas.homol.example', origin: 'https://metricas.homol.example' });
    expect(oficial.statusCode).toBe(200);
    const rede = await put(corpo(1, {}), { host: '192.168.10.20:3000', origin: 'http://192.168.10.20:5173' });
    expect(rede.statusCode).toBe(200);
    expect(inserts()).toHaveLength(2);
    expect((await put(corpo(2), { host: 'metricas.homol.example', origin: 'https://atacante.example' })).statusCode).toBe(421);
    expect((await put(corpo(2), { host: 'rebind.example' })).statusCode).toBe(421);
    expect(inserts()).toHaveLength(2);
  });

  it('E1.166: sem hosts nem redeLocal, o nome oficial da homologação é recusado (421): a lista vem da configuração', async () => {
    const { put, inserts } = await montar();
    expect((await put(corpo(0), { host: 'metricas.homol.example' })).statusCode).toBe(421);
    expect((await put(corpo(0), { host: '192.168.10.20' })).statusCode).toBe(421);
    expect(inserts()).toHaveLength(0);
  });

  it('só o PUT é escrita: POST, PATCH e DELETE em /exibicao seguem 404 com a escrita ligada', async () => {
    const { app, exibicao } = await montar();
    for (const method of ['POST', 'PATCH', 'DELETE'] as const) {
      const r = await app.inject({ method, url: '/api/v1/exibicao', payload: corpo(0) });
      expect(r.statusCode, method).toBe(404);
    }
    expect(exibicao.chamadas).toEqual([]);
  });

  it('o GET e o PUT não pedem código nem cabeçalho especial; o GET lê pelo pool da API', async () => {
    const { app, api, exibicao } = await montar();
    expect((await app.inject('/api/v1/exibicao')).statusCode).toBe(200);
    expect(api.chamadas.length).toBe(1);
    expect(exibicao.chamadas).toEqual([]);
  });
});
