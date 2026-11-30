import { describe, expect, it } from 'vitest';
import { derivarBloqueios, derivarBloqueiosPorTempos, type VersaoBloqueio } from '../src/modulos/businessmap/bloqueios.js';
import { lerBloqueios } from '../src/modulos/metricas/repositorio.js';

// K-757 L3 (ADR 0041 item 3): derivação pela lista `block_times`, um caso por regra.
const C1 = '2026-11-02T10:00:00.000Z', C2 = '2026-11-03T10:00:00.000Z', C3 = '2026-11-04T10:00:00.000Z';
const S1 = '2026-11-02T08:00:00Z', E1 = '2026-11-02T09:00:00Z';
const v = (coletadoEm: string, blockTimes: unknown, extra: Partial<VersaoBloqueio> = {}): VersaoBloqueio =>
  ({ cardId: 'C1', coletadoEm, blockTimes, isBlocked: false, columnId: 7, ...extra });
const item = (start: unknown, end: unknown, extra: object = {}) => ({ reason_id: 5, start, end, column_id: 7, lane_id: 1, ...extra });
const resumo = (r: ReturnType<typeof derivarBloqueiosPorTempos>) => r.eventos.map((e) => [e.tipo, e.ocorridoEm, e.motivoCodigo]);

describe('derivarBloqueiosPorTempos (via B)', () => {
  it('usa start e end reais, inclusive bloqueio curto que abre e fecha entre duas coletas', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, E1)])]);
    expect(resumo(r)).toEqual([['inicio', '2026-11-02T08:00:00.000Z', '5'], ['fim', '2026-11-02T09:00:00.000Z', null]]);
    expect(r.eventos[1]!.idOrigem).toBe(r.eventos[0]!.idOrigem);
  });
  it('id_origem: 32 hex, estável, sem a coluna, e diferente do da via A', () => {
    const a = derivarBloqueiosPorTempos([v(C1, [item(S1, E1, { column_id: 7 })])]).eventos[0]!.idOrigem;
    const b = derivarBloqueiosPorTempos([v(C1, [item(S1, E1, { column_id: 9 })])]).eventos[0]!.idOrigem;
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(a).toBe(b);
    const viaA = derivarBloqueios([{ cardId: 'C1', coletadoEm: S1.replace('Z', '.000Z'), isBlocked: true, blockReasonId: 5, columnId: 7 }]).eventos[0]!.idOrigem;
    expect(a).not.toBe(viaA);
  });
  it('a ordem dos itens não muda o resultado', () => {
    const x = item('2026-11-02T08:00:00Z', E1), y = item('2026-11-01T08:00:00Z', '2026-11-01T09:00:00Z', { reason_id: 6 });
    expect(derivarBloqueiosPorTempos([v(C1, [x, y])])).toEqual(derivarBloqueiosPorTempos([v(C1, [y, x])]));
  });
  it('item em aberto fica sem fim; o fim chega numa versão seguinte e o primeiro end vale', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true }), v(C2, [item(S1, E1)]), v(C3, [item(S1, '2026-11-03T09:00:00Z')])]);
    expect(resumo(r)).toEqual([['inicio', '2026-11-02T08:00:00.000Z', '5'], ['fim', '2026-11-02T09:00:00.000Z', null]]);
    expect(r.notas).toEqual([]);
  });
  it('motivo diferente em versão seguinte não gera evento e vale o da primeira versão; coluna diferente conta coluna_mudou', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, null, { reason_id: 5 })], { isBlocked: true }), v(C2, [item(S1, E1, { reason_id: 9, column_id: 8 })])]);
    expect(r.eventos).toHaveLength(2);
    expect(r.eventos[0]).toMatchObject({ motivoCodigo: '5', colunaId: '7' });
    expect(r.notas).toEqual(['coluna_mudou']);
  });
  it('mesmo start duas vezes na versão: vale o primeiro na ordem e conta inicio_repetido', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, E1, { column_id: 9, reason_id: 2 }), item(S1, E1, { column_id: 3, reason_id: 4 })])]);
    expect(r.eventos).toHaveLength(2);
    expect(r.eventos[0]).toMatchObject({ colunaId: '3', motivoCodigo: '4' });
    expect(r.notas).toEqual(['inicio_repetido']);
  });
  it('start inválido: sem evento e nota inicio_invalido; item que não é objeto é ignorado', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item('ontem', null), item(null, null), 'lixo', 7, null, [1]])]);
    expect(r.eventos).toEqual([]);
    expect(r.notas).toEqual(['inicio_invalido', 'inicio_invalido']);
  });
  it('end antes de start: fim = início e nota fim_antes_do_inicio', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, '2026-11-02T07:00:00Z')])]);
    expect(r.eventos.map((e) => e.ocorridoEm)).toEqual(['2026-11-02T08:00:00.000Z', '2026-11-02T08:00:00.000Z']);
    expect(r.notas).toEqual(['fim_antes_do_inicio']);
  });
  it.each([[12, '12'], ['0034', '34'], [null, null], [undefined, null], ['abc', null]])('motivo reason_id %j vira %j com as notas da via A', (entrada, esperado) => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, E1, { reason_id: entrada })])]);
    expect(r.eventos[0]!.motivoCodigo).toBe(esperado);
    expect(r.notas).toEqual(esperado !== null ? [] : entrada === null || entrada === undefined ? ['motivo_ausente'] : ['motivo_codigo_invalido']);
  });
  it('item em aberto com o card num marco de saída fecha no instante do marco; arquivado nunca depois da coleta', () => {
    const marcos = { entrega: (c: string) => c === '90' };
    const porColuna = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true }), v(C2, [item(S1, null)], { isBlocked: true, columnId: 90 })], marcos);
    expect(porColuna.eventos[1]).toMatchObject({ tipo: 'fim', ocorridoEm: C2 });
    const arquivado = derivarBloqueiosPorTempos([v(C2, [item(S1, null)], { isBlocked: true, archivedAt: '2099-01-01T00:00:00.000Z' })]);
    expect(arquivado.eventos[1]).toMatchObject({ ocorridoEm: C2 });
    const excluido = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true }), v(C2, [], { excluidoDetectado: true })]);
    expect(excluido.eventos[1]).toMatchObject({ ocorridoEm: C2 });
  });
  it('item em aberto que some da lista sem marco NÃO fecha e conta bloqueio_sumiu_da_lista uma vez', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true }), v(C2, [], { isBlocked: false }), v(C3, [], { isBlocked: false })]);
    expect(r.eventos.map((e) => e.tipo)).toEqual(['inicio']);
    expect(r.notas.filter((n) => n === 'bloqueio_sumiu_da_lista')).toHaveLength(1);
  });
  it('is_blocked diverge da lista: só a nota, sem efeito no evento', () => {
    const a = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: false })]);
    expect(a.notas).toEqual(['is_blocked_diverge']);
    expect(a.eventos).toHaveLength(1);
    const b = derivarBloqueiosPorTempos([v(C1, [], { isBlocked: true })]);
    expect(b.notas).toEqual(['is_blocked_diverge']);
    expect(b.eventos).toEqual([]);
    expect(derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true })]).notas).toEqual([]);
  });
  it('block_times que não é lista é "não lido": sem evento e sem nota; lista vazia é lido sem bloqueio', () => {
    for (const x of [undefined, null, {}, 'texto']) expect(derivarBloqueiosPorTempos([v(C1, x, { isBlocked: true })])).toEqual({ eventos: [], notas: [] });
    expect(derivarBloqueiosPorTempos([v(C1, [], { isBlocked: false })])).toEqual({ eventos: [], notas: [] });
  });
  it('fornecedor do custom_fields da primeira versão que mostrou o bloqueio', () => {
    const mapa = new Map([['F1', 'fornecedor']]);
    const campo = (valor: unknown) => ({ customFields: [{ field_id: 'F1', valor }] });
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, null)], { isBlocked: true, ...campo('A') }), v(C2, [item(S1, E1)], campo('B'))], {}, mapa);
    expect(r.eventos.map((e) => e.fornecedorCodigo)).toEqual(['A', null]);
  });
  it('comment, user_id e chaves desconhecidas do item não chegam à saída; coletadoEm inválido lança sem eco', () => {
    const r = derivarBloqueiosPorTempos([v(C1, [item(S1, E1, { comment: 'COMMENT_X', user_id: 'USER_X', outra: 'OUTRA_X' })])]);
    for (const m of ['COMMENT_X', 'USER_X', 'OUTRA_X']) expect(JSON.stringify(r)).not.toContain(m);
    expect(() => derivarBloqueiosPorTempos([v('LIXO-X', [])])).toThrow(/^coletadoEm inválido$/);
  });
  it('é determinística', () => {
    const vs = [v(C1, [item(S1, null)], { isBlocked: true }), v(C2, [item(S1, E1)])];
    expect(derivarBloqueiosPorTempos(vs)).toEqual(derivarBloqueiosPorTempos(vs));
  });
});

describe('lerBloqueios, troca por base (L4, ADR 0041 item 6)', () => {
  const lerCom = async (cargas: unknown[]) => {
    const chamadas: Array<[string, unknown[] | undefined]> = [];
    const db = { query: async (t: string, a?: unknown[]) => { chamadas.push([t, a]); return { rows: t.includes('ctl_coleta') ? cargas.map((parametros) => ({ parametros })) : [] }; } };
    await lerBloqueios(db as never, 'bm-f3/2', { bm: 'x' } as never);
    return chamadas;
  };
  it('base com carga bm-f3/2 desde o início dos dados lê só tempos; a consulta filtra a versão do coletor', async () => {
    const c = await lerCom([{ inicio_carga: '2025-01-01' }]);
    expect(c[0]![0]).toContain(`versao_coletor = $1`);
    expect(c[0]![1]).toEqual(['bm-f3/2']);
    expect(c[1]![1]).toEqual(['tempos']);
    expect(c[1]![0]).not.toContain('inicio >=');
  });
  it('base sem a carga, ou com carga que começa depois de 01/01/2025, segue na comparacao', async () => {
    expect((await lerCom([]))[1]![1]).toEqual(['comparacao']);
    expect((await lerCom([{ inicio_carga: '2025-06-01' }]))[1]![1]).toEqual(['comparacao']);
    expect((await lerCom([{ inicio_carga: 'lixo' }]))[1]![1]).toEqual(['comparacao']);
  });
  it('lê uma fonte só, nunca as duas somadas', async () => {
    const c = await lerCom([{ inicio_carga: '2025-01-01' }]);
    expect(c[1]![0]).toContain('fonte = $1');
  });
});
