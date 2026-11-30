import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  CAMPOS_CARD, CAMPOS_REVISAO, CAMPOS_WEBHOOK, extrairResponsaveis, gravarResponsaveis, gravarStgCard, gravarStgRevision,
  registroCard, registroRevisao, registroWebhook, rotasWebhook,
} from '../src/modulos/businessmap/index.js';
import { CAMPOS_NUMERICOS_CARD, CAMPOS_TEMPO_BLOQUEIO, reduzirCamposCustomizados, reduzirCamposNumericos, reduzirTemposBloqueio, serializar, tipoParaLog, type DominiosCamposCustomizados } from '../src/modulos/businessmap/allow-list.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg } from './duble-pg.js';

/**
 * ADR 0020, item 7 (B-1). A lista de PROIBIDOS é escrita aqui, à mão, e NÃO deriva das constantes de `allow-list.ts`:
 * se alguém acrescentar `owner_user_id` à constante, estes testes falham.
 */
const PROIBIDOS = [
  'owner_user_id', 'co_owner_ids', 'user_id', 'reporter', 'watcher_ids', 'author', 'author_id', 'text', 'comment', 'discard_comment',
  'description', 'subtasks', 'logged_times', 'last_comment', 'comment_count', 'tag_ids', 'initiative_details', 'transitions',
  'lead_time_per_column', 'email', 'name', 'username',
];

/** Fixture com as chaves do schema `Card` e `CardRevision` da API (businessmap-api-configuracao.md §4.2 e §4.3) + uma chave desconhecida. */
const MARCADOR = 'MARCADOR-PESSOA-777';
const CARD_API = {
  card_id: 10, custom_id: 'DSPD-10', title: 'Titulo', description: MARCADOR, type_id: 2, size: 3, priority: 1, deadline: '2026-10-30',
  created_at: '2026-10-01T10:00:00Z', revision: 4, last_modified: '2026-10-10T10:00:00Z', board_id: 5, workflow_id: 6, column_id: 7,
  lane_id: 8, section: 2, last_column_id: 6, last_lane_id: 8, archived_at: null, reason_id: null, discard_comment: MARCADOR,
  discarded_at: null, is_blocked: 1, block_reason: { reason_id: 9, label: MARCADOR, comment: MARCADOR }, current_block_time: 120,
  current_cycle_time: 3600, child_card_stats: { child_card_count: 2, texto: MARCADOR, ok: true }, first_request_time: null,
  first_start_time: '2026-10-02T10:00:00Z', first_end_time: null, last_request_time: null, last_start_time: null, last_end_time: null,
  owner_user_id: 111, co_owner_ids: [222, 333], reporter: { name: MARCADOR }, watcher_ids: [444], logged_times: [{ user_id: 555, comment: MARCADOR }],
  last_comment: MARCADOR, comment_count: 3, subtasks: [{ description: MARCADOR, owner_user_id: 666 }], tag_ids: [1], initiative_details: { x: MARCADOR },
  transitions: [{ user_id: 777 }],
  block_times: [
    { reason_id: 9, start: '2026-10-05T10:00:00Z', end: null, column_id: 7, lane_id: 8, workflow_id: 6, comment: MARCADOR, user_id: 888, chave_nova: MARCADOR },
    { reason_id: 9, start: '2026-10-01T09:00:00-03:00', end: '2026-10-02T09:00:00Z', column_id: 7, comment: { texto: MARCADOR }, user_id: 888 },
    { reason_id: 8, start: '2026-10-03T09:00:00Z', end: null, column_id: 7, comment: [MARCADOR, { autor: MARCADOR }] },
    'texto-solto', null,
  ], lead_time_per_column: [],
  linked_cards: [{ card_id: 11, link_type: 'parent', title: MARCADOR, owner_user_id: 999 }],
  custom_fields: [{ field_id: 'sistema', value: 'a', text: MARCADOR }, { field_id: 'livre', value: MARCADOR }, { field_id: 'time', value: MARCADOR }],
  campo_desconhecido_novo: MARCADOR, e_mail: MARCADOR,
};
const REVISAO_API = {
  card_id: 10, board_id: 5, column_id: 7, lane_id: 8, revision: 4, created_at: '2026-10-01T10:00:00Z', replaced_at: null, user_id: 111,
  owner_user_id: 111, co_owner_ids: [222], subtasks: [{ description: MARCADOR }],
  custom_fields: [{ field_id: 'sistema', value: 'a' }, { field_id: 'livre', value: MARCADOR }],
  linked_cards: [{ card_id: 11, link_type: 'child', title: MARCADOR }], campo_desconhecido_novo: MARCADOR,
};
const DOMINIOS = new Map([['sistema', new Map([['a', 'sis_a']])], ['time', new Map([['x', 'time_x']])]]);

const chavesProfundas = (v: unknown): string[] =>
  v !== null && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...chavesProfundas(x)]) : [];

describe('allow-list do card (stg_card, 4a, M-1)', () => {
  const r = registroCard(CARD_API, DOMINIOS);
  it('nenhuma chave proibida nem valor de texto livre sai, em nenhum nível', () => {
    const chaves = chavesProfundas(r);
    for (const p of PROIBIDOS) expect(chaves).not.toContain(p);
    expect(JSON.stringify(r)).not.toContain(MARCADOR);
    expect(chaves).not.toContain('campo_desconhecido_novo');
    expect(chaves).not.toContain('e_mail');
  });
  it('só as chaves da lista fechada saem (mais os campos reduzidos)', () => {
    const permitidas = new Set<string>([...CAMPOS_CARD, 'block_reason_id', 'child_card_stats', 'linked_cards', 'custom_fields', 'block_times']);
    expect(Object.keys(r).filter((k) => !permitidas.has(k))).toEqual([]);
    expect(r.card_id).toBe(10);
    expect(r.title).toBe('Titulo');
  });
  it('block_reason reduz ao id do motivo; vínculos a (card_id, link_type); child_card_stats só números e booleanos', () => {
    expect(r.block_reason_id).toBe(9);
    expect(r.linked_cards).toEqual([{ card_id: 11, link_type: 'parent' }]);
    expect(r.child_card_stats).toEqual({ child_card_count: 2, ok: true });
  });
  it('ADR 0041: block_times sai reduzido às 5 chaves, ordenado por (start, column_id), sem comment, user_id nem chave desconhecida; item que não é objeto não entra', () => {
    expect(CAMPOS_TEMPO_BLOQUEIO).toEqual(['reason_id', 'start', 'end', 'column_id', 'lane_id']);
    expect(r.block_times).toEqual([
      { reason_id: 9, start: '2026-10-01T09:00:00-03:00', end: '2026-10-02T09:00:00Z', column_id: 7 },
      { reason_id: 8, start: '2026-10-03T09:00:00Z', end: null, column_id: 7 },
      { reason_id: 9, start: '2026-10-05T10:00:00Z', end: null, column_id: 7, lane_id: 8 },
    ]);
    const bruto = serializar(r);
    expect(bruto).not.toContain(MARCADOR);
    for (const k of ['comment', 'user_id', 'chave_nova']) expect(bruto).not.toContain(`"${k}"`);
    for (const i of r.block_times as Record<string, unknown>[]) expect(Object.keys(i).every((k) => (CAMPOS_TEMPO_BLOQUEIO as readonly string[]).includes(k))).toBe(true);
  });
  it('ADR 0041: a ordem dos itens da resposta não muda o hash; lista vazia = lido; não lista = chave ausente', () => {
    const a = registroCard({ card_id: 1, block_times: [{ start: '2026-10-01T10:00:00Z', column_id: 2 }, { start: '2026-10-01T10:00:00Z', column_id: 1 }] });
    const b = registroCard({ card_id: 1, block_times: [{ column_id: 1, start: '2026-10-01T10:00:00Z' }, { column_id: 2, start: '2026-10-01T10:00:00Z' }] });
    expect(serializar(a)).toBe(serializar(b));
    expect(registroCard({ card_id: 1, block_times: [] }).block_times).toEqual([]);
    expect('block_times' in registroCard({ card_id: 1, block_times: { start: 'x' } })).toBe(false);
    expect('block_times' in registroCard({ card_id: 1 })).toBe(false);
  });
  it.each([
    ['id com letra', { reason_id: '12a', start: '2026-10-01T10:00:00Z' }, 'reason_id'],
    ['id de 11 dígitos', { column_id: '12345678901', start: '2026-10-01T10:00:00Z' }, 'column_id'],
    ['id zero', { lane_id: 0, start: '2026-10-01T10:00:00Z' }, 'lane_id'],
    ['id nulo', { reason_id: null, start: '2026-10-01T10:00:00Z' }, 'reason_id'],
    ['start de 41 caracteres', { start: `2026-10-01T10:00:00.123456+03:00${'0'.repeat(9)}` }, 'start'],
    ['start sem padrão de data', { start: '01/10/2026 10:00' }, 'start'],
    ['start nulo', { start: null }, 'start'],
    ['end sem padrão de data', { start: '2026-10-01T10:00:00Z', end: 'ontem' }, 'end'],
    ['end numérico', { start: '2026-10-01T10:00:00Z', end: 20261001 }, 'end'],
  ])('ADR 0041: forma inválida (%s): a chave não entra e só o nome dela é devolvido', (_nome, item, chave) => {
    const t = reduzirTemposBloqueio([item]);
    expect(t!.chavesInvalidas).toEqual([chave]);
    expect(t!.itens[0] ?? {}).not.toHaveProperty(chave);
    expect(JSON.stringify(t!.chavesInvalidas)).not.toContain(String((item as Record<string, unknown>)[chave]));
  });
  it('ADR 0041: formas válidas (id inteiro ou texto de dígitos; instante com fração e deslocamento; end nulo) entram sem falha', () => {
    const t = reduzirTemposBloqueio([{ reason_id: '12', column_id: 3, lane_id: '4', start: '2026-10-01T10:00:00.123Z', end: '2026-10-01T11:00+0300' }, { start: '2026-10-02T10:00', end: null }]);
    expect(t!.chavesInvalidas).toEqual([]);
    expect(t!.itens).toHaveLength(2);
  });
  it('child_card_stats sai com chaves em ordem e o hash não depende da ordem das chaves da API', () => {
    const a = registroCard({ card_id: 1, child_card_stats: { b: 1, a: 2 }, custom_fields: [{ z: 1, a: 2 }] });
    const b = registroCard({ child_card_stats: { a: 2, b: 1 }, card_id: 1, custom_fields: [{ a: 2, z: 1 }] });
    expect(Object.keys(a.child_card_stats as object)).toEqual(['a', 'b']);
    expect(serializar(a)).toBe(serializar(b));
    expect(serializar({ x: [{ b: 1, a: [{ d: 1, c: 2 }] }], k: null })).toBe('{"k":null,"x":[{"a":[{"c":2,"d":1}],"b":1}]}');
  });
  it('campo que vira objeto na API (por exemplo o título) não passa: só escalares', () => {
    expect(registroCard({ card_id: 1, title: { nome: MARCADOR } }).title).toBeUndefined();
  });
  it('entrada que não é objeto, ou sem os campos reduzidos, gera registro vazio', () => {
    expect(registroCard(null)).toEqual({});
    expect(registroCard({ block_reason: 'x', child_card_stats: 1, linked_cards: 1, custom_fields: 1 })).toEqual({});
    expect(registroCard({ block_reason: { reason_id: { a: 1 } } })).toEqual({});
  });
  it('vínculo com campo fora do tipo escalar vira nulo', () => {
    expect(registroCard({ linked_cards: [{ card_id: { a: 1 }, link_type: [1] }, 'x'] }).linked_cards).toEqual([{ card_id: null, link_type: null }]);
  });
});

describe('E7.214: campo 51 (Responsabilidade do Atraso) casado pelo value_id (dados fictícios)', () => {
  const D = new Map([['51', new Map([['137', 'Interno'], ['138', 'Solicitante'], ['139', 'Terceiro']])]]);
  it('casa os três value_id com o código do contrato e manda o value_id fora do catálogo para desconhecido', () => {
    expect(reduzirCamposCustomizados([{ field_id: 51, values: [{ value_id: 137, position: 1 }] }], D)).toEqual([{ field_id: '51', valor: 'Interno' }]);
    expect(reduzirCamposCustomizados([{ field_id: '51', values: [{ value_id: '139' }] }], D)).toEqual([{ field_id: '51', valor: 'Terceiro' }]);
    expect(reduzirCamposCustomizados([{ field_id: 51, values: [{ value_id: 999 }] }], D)).toEqual([{ field_id: '51', valor: 'desconhecido' }]);
  });
});

describe('E7.203: campos 48 e 49 casados pelo value_id (dados fictícios)', () => {
  const D = new Map([
    ['48', new Map([['114', 'configuracao_ambiente'], ['122', 'outros']])],
    ['49', new Map([['126', 'Erro em entrega anterior'], ['131', 'Demanda nova']])],
  ]);
  it('a API manda só value_id e position, sem rótulo: casa pelo value_id', () => {
    expect(reduzirCamposCustomizados([
      { field_id: 48, values: [{ value_id: 114, position: 1 }] }, { field_id: 49, values: [{ value_id: 126, position: 1 }] },
    ], D)).toEqual([{ field_id: '48', valor: 'configuracao_ambiente' }, { field_id: '49', valor: 'Erro em entrega anterior' }]);
    expect(reduzirCamposCustomizados([{ field_id: '49', values: [{ value_id: '131' }] }], D)).toEqual([{ field_id: '49', valor: 'Demanda nova' }]);
  });
  it('value_id fora do catálogo vira desconhecido, que a projeção conta como campo_fora_do_dominio', () => {
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [{ value_id: 999, position: 1 }] }], D)).toEqual([{ field_id: '48', valor: 'desconhecido' }]);
    expect(reduzirCamposCustomizados([{ field_id: 49, values: [{ value_id: 114 }] }], D)).toEqual([{ field_id: '49', valor: 'desconhecido' }]);
  });
});

describe('E7.86: causa raiz (field 48, dropdown) na fronteira', () => {
  const D = new Map([['48', new Map([['Erro de lógica / codificação', 'erro_logica_codificacao'], ['Outros', 'outros']])]]);
  const DESCRICAO = 'descricao-livre-de-outros-ZZ-NUNCA';
  it('forma escalar `value` (texto da opção)', () => {
    expect(reduzirCamposCustomizados([{ field_id: 48, value: 'Erro de lógica / codificação' }], D)).toEqual([{ field_id: '48', valor: 'erro_logica_codificacao' }]);
  });
  it('forma `values[]` (value_id ou texto da opção)', () => {
    // o arquivo real só gera chaves por rótulo (texto da opção): `value_id` sozinho não casa e vira `desconhecido` (contado); com o rótulo junto, casa
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [{ value_id: 12 }] }], D)).toEqual([{ field_id: '48', valor: 'desconhecido' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [{ value_id: 12, value: 'Outros' }] }], D)).toEqual([{ field_id: '48', valor: 'outros' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [{ value_id: 99, value: 'Outros' }] }], D)).toEqual([{ field_id: '48', valor: 'outros' }]);
  });
  it('valor desconhecido com texto em comment, text ou description não vaza: sai só o código do domínio ou `desconhecido`', () => {
    const extras = { comment: DESCRICAO, text: DESCRICAO, description: DESCRICAO, label: DESCRICAO };
    const r = reduzirCamposCustomizados([
      { field_id: 48, value: 'Opção que não existe', ...extras },
      { field_id: 48, values: [{ value_id: 'sem-chave', ...extras }], ...extras },
      { field_id: 48, value: 'Outros', ...extras },
    ], D);
    expect(r).toEqual([{ field_id: '48', valor: 'desconhecido' }, { field_id: '48', valor: 'desconhecido' }, { field_id: '48', valor: 'outros' }]);
    expect(JSON.stringify(r)).not.toContain(DESCRICAO);
    const card = registroCard({ card_id: 1, custom_fields: [{ field_id: 48, value: 'Opção que não existe', ...extras }] }, D);
    expect(JSON.stringify(card)).not.toContain(DESCRICAO);
  });
  it('values[] com itens escalares (string ou número) casam pelo domínio; item que não é chave (nulo, booleano, lista) e value_id ou value que não são chave são ignorados', () => {
    const D3 = new Map([['48', new Map([['12', 'outros'], ['Efeito colateral', 'efeito_colateral']])]]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [12] }], D3)).toEqual([{ field_id: '48', valor: 'outros' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: ['Efeito colateral'] }], D3)).toEqual([{ field_id: '48', valor: 'efeito_colateral' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [null, true, ['12'], { value_id: null, value: false }, { value_id: { x: 1 }, value: ['12'] }] }], D3))
      .toEqual([{ field_id: '48', valor: 'desconhecido' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [null, { value_id: true, value: 12 }] }], D3)).toEqual([{ field_id: '48', valor: 'outros' }]);
  });
  it('a descrição de Outros e qualquer texto extra são descartados; valor fora da lista vira desconhecido, nunca o texto', () => {
    const r = reduzirCamposCustomizados([
      { field_id: 48, value: 'Outros', comment: DESCRICAO, text: DESCRICAO, values: [{ value_id: 1, description: DESCRICAO }] },
      { field_id: 48, value: DESCRICAO },
      { field_id: 48, values: [{ value_id: 77, description: DESCRICAO }] },
      { field_id: 48 },
    ], D);
    expect(r).toEqual([
      { field_id: '48', valor: 'outros' }, { field_id: '48', valor: 'desconhecido' }, { field_id: '48', valor: 'desconhecido' }, { field_id: '48', valor: null }, // K-631: sem seleção
    ]);
    expect(JSON.stringify(r)).not.toContain(DESCRICAO);
    const card = registroCard({ card_id: 1, custom_fields: [{ field_id: 48, value: DESCRICAO }, { field_id: 40, value: 'x' }] }, D);
    expect(JSON.stringify(card)).not.toContain(DESCRICAO);
    expect(card.custom_fields).toEqual([{ field_id: '48', valor: 'desconhecido' }]);
  });
});

describe('campos customizados (4d, B-5)', () => {
  it('campo fora da lista de referência não entra; valor fora do domínio grava `desconhecido`, nunca o texto', () => {
    const r = registroCard(CARD_API, DOMINIOS);
    expect(r.custom_fields).toEqual([{ field_id: 'sistema', valor: 'sis_a' }, { field_id: 'time', valor: 'desconhecido' }]);
    expect(JSON.stringify(r)).not.toContain(MARCADOR);
  });
  it('K-631: campo sem seleção (value nulo ou vazio, values vazio) sai com valor nulo, distinto de desconhecido', () => {
    const D4 = new Map([['48', new Map([['12', 'outros']])]]);
    for (const c of [{ field_id: 48 }, { field_id: 48, value: null }, { field_id: 48, value: '' }, { field_id: 48, values: [] }, { field_id: 48, value: null, values: null }]) {
      expect(reduzirCamposCustomizados([c], D4)).toEqual([{ field_id: '48', valor: null }]);
    }
  });
  it('K-631: valor presente fora da lista continua desconhecido (campo_fora_do_dominio)', () => {
    const D4 = new Map([['48', new Map([['12', 'outros']])]]);
    expect(reduzirCamposCustomizados([{ field_id: 48, value: 'x' }], D4)).toEqual([{ field_id: '48', valor: 'desconhecido' }]);
    expect(reduzirCamposCustomizados([{ field_id: 48, values: [{ value_id: 99 }] }], D4)).toEqual([{ field_id: '48', valor: 'desconhecido' }]);
  });
  it('sem domínios nada entra; valor não escalar vira `desconhecido`; formato inesperado é ignorado', () => {
    expect(registroCard(CARD_API).custom_fields).toEqual([]);
    expect(reduzirCamposCustomizados([{ field_id: 1, value: { a: 1 } }, null, { value: 'a' }, { field_id: 'sistema', value: 7 }], new Map([['1', new Map()], ['sistema', new Map([['7', 's7']])]])))
      .toEqual([{ field_id: '1', valor: 'desconhecido' }, { field_id: 'sistema', valor: 's7' }]);
    expect(reduzirCamposCustomizados('x', DOMINIOS)).toBeUndefined();
  });
});

describe('allow-list da revisão (stg_revision, 4c, M-3)', () => {
  const r = registroRevisao(REVISAO_API, true, DOMINIOS);
  it('user_id, owner, co_owner, subtasks e texto não saem; só a lista fechada', () => {
    const chaves = chavesProfundas(r);
    for (const p of PROIBIDOS) expect(chaves).not.toContain(p);
    expect(JSON.stringify(r)).not.toContain(MARCADOR);
    const permitidas = new Set<string>([...CAMPOS_REVISAO, 'troca_responsavel', 'linked_cards', 'custom_fields']);
    expect(Object.keys(r).filter((k) => !permitidas.has(k))).toEqual([]);
    expect(r).toMatchObject({ card_id: 10, revision: 4, troca_responsavel: true, custom_fields: [{ field_id: 'sistema', valor: 'sis_a' }] });
    expect(r.linked_cards).toEqual([{ card_id: 11, link_type: 'child' }]);
  });
  it('sem troca calculada, a chave não existe; entrada inválida gera vazio', () => {
    expect('troca_responsavel' in registroRevisao(REVISAO_API, undefined)).toBe(false);
    expect(registroRevisao(7, undefined)).toEqual({});
  });
});

describe('gravarStgCard e gravarStgRevision gravam só o registro filtrado', () => {
  const S = montarEsquemas('t_');
  const base = { coletaId: 1, agora: new Date(0) };
  it('stg_card: o payload do INSERT não tem proibido nem texto livre; o hash é o do registro filtrado', async () => {
    const d = criarDublePg((c) => (c.texto.startsWith('SELECT') ? [] : [{ stg_sk: '1' }]));
    await gravarStgCard(d.pool, { ...base, idOrigem: '10', card: CARD_API, dominios: DOMINIOS, quadroId: '5', arquivado: false, excluidoDetectado: false }, S);
    const ins = d.chamadas[1]!;
    const payload = ins.valores[3] as string;
    for (const p of PROIBIDOS) expect(payload).not.toContain(`"${p}"`);
    expect(payload).not.toContain(MARCADOR);
    expect(ins.valores[2]).toEqual(createHash('sha256').update(payload).digest());
    expect(JSON.stringify(ins.valores)).not.toContain('111');
  });
  it('mudança só em campo fora da lista não gera versão nova (mesmo hash)', async () => {
    const hashes: unknown[] = [];
    const d = criarDublePg((c) => { if (!c.texto.startsWith('SELECT')) hashes.push(c.valores[2]); return c.texto.startsWith('SELECT') ? [] : [{ stg_sk: '1' }]; });
    const g = (card: unknown) => gravarStgCard(d.pool, { ...base, idOrigem: '10', card, quadroId: '5', arquivado: false, excluidoDetectado: false }, S);
    await g({ card_id: 1, owner_user_id: 1 });
    await g({ card_id: 1, owner_user_id: 2, discard_comment: 'x' });
    expect(hashes[0]).toEqual(hashes[1]);
  });
  it('stg_revision: INSERT com o registro filtrado, ON CONFLICT DO NOTHING, devolve se gravou', async () => {
    const d = criarDublePg(() => [{ revision_sk: '1' }]);
    expect(await gravarStgRevision(d.pool, { ...base, cardId: '10', revisionId: '4', revisao: REVISAO_API, trocaResponsavel: false, dominios: DOMINIOS }, S)).toBe(true);
    const c = d.chamadas[0]!;
    expect(c.texto).toContain('INSERT INTO t_dspd_bm.stg_revision');
    expect(c.texto).toContain('ON CONFLICT ON CONSTRAINT uq_stg_revision DO NOTHING');
    const payload = c.valores[3] as string;
    for (const p of PROIBIDOS) expect(payload).not.toContain(`"${p}"`);
    expect(payload).not.toContain(MARCADOR);
    expect(JSON.parse(payload).troca_responsavel).toBe(false);
    const repetida = criarDublePg(() => []);
    expect(await gravarStgRevision(repetida.pool, { ...base, cardId: '10', revisionId: '4', revisao: REVISAO_API })).toBe(false);
  });
});

describe('webhook: allow-list (4f, M-2)', () => {
  const CORPO = {
    evento: 'card_moved', card: { id: 10, board_id: 5, workflow_id: 6, column_id: 7, lane_id: 8, title: MARCADOR, description: MARCADOR, owner_user_id: 1 },
    anterior: { column_id: 6, lane_id: 8, comment: MARCADOR }, timestamp: '2026-10-10T10:00:00Z',
    user: { id: 1, name: MARCADOR, email: MARCADOR }, author: MARCADOR, text: MARCADOR, discard_comment: MARCADOR,
  };
  it('corpo com autor, texto e discard_comment gera registro sem eles', () => {
    const r = registroWebhook(CORPO)!;
    expect(r).toEqual({
      evento: 'card_moved', card_id: 10, board_id: 5, workflow_id: 6, column_id: 7, lane_id: 8, column_id_anterior: 6, lane_id_anterior: 8,
      instante: '2026-10-10T10:00:00Z',
    });
    const chaves = chavesProfundas(r);
    for (const p of PROIBIDOS) expect(chaves).not.toContain(p);
    expect(JSON.stringify(r)).not.toContain(MARCADOR);
    expect(Object.keys(r).filter((k) => !['evento', 'instante', ...CAMPOS_WEBHOOK].includes(k))).toEqual([]);
  });
  it('ids no topo do corpo também são lidos; valor não escalar e instante longo são descartados', () => {
    expect(registroWebhook({ evento: 'card_moved', card_id: 1, board_id: { x: 1 }, column_id_anterior: 2, occurred_at: 'x'.repeat(41) }))
      .toEqual({ evento: 'card_moved', card_id: 1, column_id_anterior: 2 });
    expect(registroWebhook({ evento: 'card_moved', card_id: 'c1', card: { card_id: 'x' }, occurred_at: 'ok' })).toMatchObject({ card_id: 'x', instante: 'ok' });
  });
  it.each([[{ evento: 'card_deleted' }], [{}], [{ evento: 3 }], [null], ['x']])('tipo fora da lista ou corpo sem tipo: sem registro (%j)', (c) => {
    expect(registroWebhook(c)).toBeNull();
  });
  it('log leva só tipo com forma de identificador', () => {
    expect(tipoParaLog({ evento: 'card_deleted' })).toBe('card_deleted');
    expect(tipoParaLog({ evento: `Fulano ${MARCADOR}` })).toBe('invalido');
    expect(tipoParaLog(null)).toBe('invalido');
    expect(typeof rotasWebhook).toBe('function');
  });
});

describe('responsáveis em memória (4b, M-1)', () => {
  it('extrai dono e co-donos como texto, sem repetição, em ordem; ausência = null (não sobrescreve)', () => {
    expect(extrairResponsaveis({ owner_user_id: 5, co_owner_ids: [3, '5', 4, null] })).toEqual(['3', '4', '5']);
    expect(extrairResponsaveis({ owner_user_id: null, co_owner_ids: [] })).toEqual([]);
    expect(extrairResponsaveis({ co_owner_ids: 'x' })).toEqual([]);
    expect(extrairResponsaveis({ title: 'x' })).toBeNull();
    expect(extrairResponsaveis(null)).toBeNull();
  });
  const S = montarEsquemas('t_');
  const e = { cardId: '10', responsaveis: ['1', '2'], stgCardSk: '9', vigenteDe: new Date(0), coletaId: 3, agora: new Date(1) };
  it('grava só em dim_card e dim_card_versao: nenhum SQL toca stg_', async () => {
    const d = criarDublePg((c) => (c.texto.startsWith('INSERT') ? [{ card_versao_sk: '1' }] : { rows: [], rowCount: 1 }));
    expect(await gravarResponsaveis(d.pool, e, S)).toEqual({ dimCard: true, versao: true });
    expect(d.chamadas).toHaveLength(3);
    expect(d.chamadas[0]!.texto).toMatch(/^SELECT vigente_de, responsaveis FROM t_dspd_bm\.dim_card_versao/);
    expect(d.chamadas[1]!.texto).toContain('UPDATE t_dspd_bm.dim_card SET responsaveis');
    expect(d.chamadas[2]!.texto).toContain('INSERT INTO t_dspd_bm.dim_card_versao');
    expect(d.chamadas[2]!.texto).toContain('ON CONFLICT ON CONSTRAINT uq_dim_card_versao DO NOTHING');
    expect(d.chamadas[2]!.texto).not.toMatch(/UPDATE t_dspd_bm\.dim_card_versao/);
    for (const c of d.chamadas) expect(c.texto).not.toContain('stg_revision');
    expect(d.chamadas[1]!.valores[1]).toEqual(['1', '2']);
  });
  it('nada mudou: nada é gravado; null nem consulta o banco', async () => {
    const d = criarDublePg(() => ({ rows: [], rowCount: 0 }));
    expect(await gravarResponsaveis(d.pool, e)).toEqual({ dimCard: false, versao: false });
    expect(d.chamadas[0]!.texto).toContain('dspd_bm.dim_card');
    const n = criarDublePg();
    expect(await gravarResponsaveis(n.pool, { ...e, responsaveis: null })).toEqual({ dimCard: false, versao: false });
    expect(n.chamadas).toHaveLength(0);
  });
  it('rowCount nulo conta como nada alterado', async () => {
    const d = criarDublePg(() => ({ rows: [], rowCount: undefined as unknown as number }));
    expect((await gravarResponsaveis(d.pool, e, S)).dimCard).toBe(false);
  });
});

describe('119 C1 (E1.83): Finalidade principal (field 52, dropdown) na fronteira', () => {
  const D = new Map([['52', new Map([['140', 'evolucao_negocio'], ['141', 'saude_tecnologica'], ['142', 'eficiencia_engenharia']])]]);
  it('casa pelo value_id 140, 141 e 142 e grava só o código do domínio', () => {
    for (const [id, codigo] of [[140, 'evolucao_negocio'], [141, 'saude_tecnologica'], [142, 'eficiencia_engenharia']] as const) {
      expect(reduzirCamposCustomizados([{ field_id: 52, values: [{ value_id: id, position: 1 }] }], D)).toEqual([{ field_id: '52', valor: codigo }]);
    }
  });
  it('value_id fora das 3 opções (inclusive um Regulatório futuro) vira desconhecido, nunca texto livre; sem seleção vira nulo', () => {
    expect(reduzirCamposCustomizados([{ field_id: 52, values: [{ value_id: 143, value: 'Regulatório' }] }], D)).toEqual([{ field_id: '52', valor: 'desconhecido' }]);
    expect(JSON.stringify(reduzirCamposCustomizados([{ field_id: 52, values: [{ value_id: 143, value: 'Regulatório' }] }], D))).not.toContain('Regulat');
    expect(reduzirCamposCustomizados([{ field_id: 52, values: [] }], D)).toEqual([{ field_id: '52', valor: null }]);
  });
});

describe('119 K916-C1 (E1.141): Esforço (field 45, número) na fronteira', () => {
  const D: DominiosCamposCustomizados = new Map();
  const cf = (value: unknown, id: number | string = 45): { custom_fields: unknown[] } => ({ custom_fields: [{ field_id: id, value }] });
  it('só o 45 entra e vira esforco; 44, 36, 42 e id desconhecido ficam de fora', () => {
    expect(registroCard({ card_id: 1, custom_fields: [{ field_id: 45, value: 8.8 }, { field_id: 44, value: 5 }, { field_id: 36, value: 7 }, { field_id: 42, value: 9 }, { field_id: 999, value: 1 }] }, D).esforco).toBe(8.8);
    for (const id of [44, 36, 42, 999]) expect(registroCard({ card_id: 1, ...cf(5, id) }, D)).not.toHaveProperty('esforco');
    expect(CAMPOS_NUMERICOS_CARD).toEqual({ '45': 'esforco' });
  });
  it('forma válida: 0 a 9999 com até 2 casas, número ou texto; revisão leva esforco também', () => {
    expect(reduzirCamposNumericos(cf('1.50').custom_fields)).toEqual({ valores: { esforco: 1.5 }, invalidos: [] });
    expect(reduzirCamposNumericos(cf(0).custom_fields)?.valores).toEqual({ esforco: 0 });
    expect(reduzirCamposNumericos(cf(9999).custom_fields)?.valores).toEqual({ esforco: 9999 });
    expect(registroRevisao({ card_id: 1, revision: 2, ...cf(4.4) }, undefined, D).esforco).toBe(4.4);
  });
  it('forma inválida é descartada e contada; o valor nunca aparece no resultado', () => {
    for (const v of ['MARCADOR-PESSOA-777', { x: 'MARCADOR-PESSOA-777' }, -1, 1e9, NaN, Infinity, 10000, 9999.5, '9999.50', '9999.99', 1.234, '1e9', '-3', ' 5', '5,5', [5], true]) {
      const r = reduzirCamposNumericos(cf(v).custom_fields);
      expect(r).toEqual({ valores: {}, invalidos: ['esforco'] });
      const reg = registroCard({ card_id: 1, ...cf(v) }, D);
      expect(reg).not.toHaveProperty('esforco');
      expect(JSON.stringify(reg)).not.toContain('MARCADOR');
    }
  });
  it('sem valor (nulo, vazio, ausente) não é inválido; custom_fields que não é lista = não lido', () => {
    for (const v of [null, '', undefined]) expect(reduzirCamposNumericos(cf(v).custom_fields)).toEqual({ valores: {}, invalidos: [] });
    expect(reduzirCamposNumericos(undefined)).toBeUndefined();
  });
});
