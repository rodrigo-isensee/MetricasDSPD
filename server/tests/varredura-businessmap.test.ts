import { afterEach, describe, expect, it } from 'vitest';
import { ErroColetaBm } from '../src/modulos/businessmap/coleta.js';
import { quadrosSha256 } from '../src/modulos/businessmap/controle-coleta.js';
import { createHash } from 'node:crypto';
import { analisarArgumentosVarredura, divergenciaPct, executarVarredura, varrerPresenca, type DepsVarredura } from '../src/modulos/businessmap/varredura.js';
import { INICIO_DOS_DADOS, instanteInicioDosDados } from '@metricas-dspd/metricas/core';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// F5 do plano 052 (K-530): varredura de presença e reconciliação, contra o servidor falso e o banco falso (nada vai ao BusinessMap nem ao banco reais).
const AGORA = new Date('2026-11-22T12:00:00Z');
const S = montarEsquemas('');
const abertos: ServidorBm[] = [];
afterEach(async () => { for (const s of abertos.splice(0)) await s.fechar(); });

const card = (id: number, extra: Cartao = {}): Cartao => ({ card_id: id, ...extra });
interface Base { id_origem: string; quadro_id: string; arquivado: boolean; archived_at: string | null; discarded_at: string | null }
/** `inicioCarga` fica só para provar que uma carga inicial recente não muda o recorte (o código não consulta mais inicio_carga). */
interface OpBanco { base?: Base[]; inicioCarga?: string; travaOcupada?: boolean; reconciliacaoJaGravada?: boolean; interrompidas?: string[]; baseFalha?: boolean; /** K-567 L3b: última versão sem marca de quadro fora da lista (29a) e ids já marcados fora do recorte. */ retirada?: { id_origem: string; quadro_id: string }[]; foraNaBase?: string[]; fechamentoFalha?: boolean; semRowCount?: boolean; baseCtl?: Record<string, string>; /** K-567 (5a): última versão marcada como excluída, num quadro da lista. */ excluidos?: { id_origem: string; quadro_id: string }[] }

function banco(op: OpBanco = {}) {
  const marcados: string[][] = [];
  const voltas: string[][] = [];
  const marcas: { tipo: 'excluido' | 'fora_do_recorte'; ids: string[]; quadros: (string | null)[] }[] = [];
  const reconciliacoes: unknown[][] = [];
  const falhas: unknown[][] = [];
  const contagens: unknown[][] = [];
  const fechamentos: unknown[][] = [];
  const aberturas: Record<string, unknown>[] = [];
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    const v = c.valores;
    if (t.startsWith('SELECT coleta_id')) return (op.interrompidas ?? []).map((id) => ({ coleta_id: id }));
    if (t.includes('pg_try_advisory_lock')) return [{ ok: op.travaOcupada !== true }];
    if (t.includes('AS valor FROM dspd_bm.ctl_coleta')) { const b = op.baseCtl?.[v[1] as string]; return b === undefined ? [] : [{ valor: b }]; }
    if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta (')) { aberturas.push(JSON.parse(v[2] as string) as Record<string, unknown>); return [{ coleta_id: '77' }]; }
    if (t.includes('SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado, excluido_detectado')) return op.baseFalha === true ? new Error('banco caiu: valor-sensivel') : op.base ?? [];
    if (t.startsWith('SELECT id_origem, quadro_id FROM (')) return t.includes('NOT u.excluido_detectado') ? op.retirada ?? [] : op.excluidos ?? [];
    if (t.startsWith('SELECT id_origem FROM (')) return (op.foraNaBase ?? []).map((id) => ({ id_origem: id }));
    if (t.startsWith('INSERT INTO dspd_bm.stg_card')) {
      if (t.includes(', false, false, $2')) { const ids = (v[0] as string[]).filter((i) => (op.excluidos ?? []).some((b) => b.id_origem === i)); voltas.push(ids); return { rows: [], rowCount: ids.length }; }
      const ids = (v[0] as string[]).filter((i) => (op.base ?? []).some((b) => b.id_origem === i) || (op.retirada ?? []).some((b) => b.id_origem === i));
      marcados.push(ids);
      marcas.push({ tipo: t.includes(', true, false, $2') ? 'excluido' : 'fora_do_recorte', ids: v[0] as string[], quadros: v[3] as (string | null)[] });
      return { rows: [], rowCount: op.semRowCount === true ? undefined : ids.length };
    }
    if (t.startsWith('INSERT INTO dspd_bm.ctl_reconciliacao')) { reconciliacoes.push([...v]); return { rows: [], rowCount: op.semRowCount === true ? undefined : op.reconciliacaoJaGravada === true ? 0 : 1 }; }
    if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta_falha')) { falhas.push([...v]); return []; }
    if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta_contagem')) { contagens.push([...v]); return []; }
    if (t.includes('SET status = $2, finalizado_em')) { fechamentos.push([...v]); if (op.fechamentoFalha === true) return new Error('fechar falhou'); return { rows: [], rowCount: 1 }; }
    if (t.includes('INSERT INTO dspd_core.outbox')) return [{ evento_id: '1' }];
    return [];
  };
  return { ...criarDublePg(responder), marcados, voltas, marcas, reconciliacoes, falhas, contagens, fechamentos, aberturas };
}

async function montar(cards: Record<string, Cartao[]>, op: OpBanco = {}, quadros: number[] = [35], status: Record<string, number> = {}) {
  const servidor = await subirServidorBm({ cards, porPagina: 2, users: {}, status, corpos: {} });
  abertos.push(servidor);
  const bd = banco(op);
  const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-k530-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
  const deps: DepsVarredura = { cliente, pool: bd.pool, S, quadros, hostBase: 'bm.exemplo.test', agora: () => AGORA };
  return { servidor, bd, deps };
}
const base = (ids: number[], quadro = '35', arquivado = false, datas: Partial<Pick<Base, 'archived_at' | 'discarded_at'>> = {}): Base[] =>
  ids.map((i) => ({ id_origem: String(i), quadro_id: quadro, arquivado, archived_at: null, discarded_at: null, ...datas }));

describe('K-530: varredura de presença', () => {
  it('exclusão abaixo da guarda: nova versão com excluido_detectado, nenhum UPDATE/DELETE em stg_card, contagem da base já sem o marcado', async () => {
    const ativos = Array.from({ length: 19 }, (_, i) => card(i + 1));
    const { bd, deps } = await montar(
      { '35|active': ativos, '35|archived': [card(30, { archived_at: '2026-06-01T00:00:00Z' }), card(31, { archived_at: '2024-01-01T00:00:00Z' }), card(32, { archived_at: '2026-07-01T00:00:00Z' })], '35|discarded': [] },
      { base: [...base(ativos.map((c) => c.card_id as number)), ...base([99]), ...base([30, 31, 32], '35', true)], inicioCarga: '2025-11-02' },
      [35],
    );
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.excluidos).toEqual({ candidatos: 1, marcados: 1, guardaDeMassa: false, adiadosPorLeituraIncompleta: false });
    expect(bd.marcados).toEqual([['99']]);
    const sql = bd.chamadas.map((c) => c.texto).join('\n');
    expect(sql).not.toMatch(/\b(UPDATE|DELETE)\b[^;]*stg_card/);
    expect(sql).not.toMatch(/(DELETE FROM|TRUNCATE)/);
    expect(sql).toMatch(/INSERT INTO dspd_bm\.stg_card[\s\S]*, true, false, \$2/);
    expect(bd.marcas).toEqual([{ tipo: 'excluido', ids: ['99'], quadros: [null] }]);
    // recorte: o arquivado de 2024 fica fora da contagem da ferramenta; a base tem os 3 arquivados e 19 ativos (sem o 99)
    const [dia, entidade, tipo, ferr, naBase] = bd.reconciliacoes[0]!;
    expect([dia, entidade, tipo, ferr, naBase]).toEqual(['2026-11-22', 'card_35', 'cards_no_recorte', 21, 22]);
    expect(bd.reconciliacoes[1]!.slice(0, 5)).toEqual(['2026-11-22', 'card_35', 'arquivados_no_recorte', 2, 3]);
    expect(bd.reconciliacoes[0]![5]).toBe(divergenciaPct(21, 22));
  });

  it('só pede campos sem pessoa, título nem descrição, e só por GET', async () => {
    const { servidor, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    await varrerPresenca(deps);
    const pedidos = servidor.pedidos.filter((p) => p.caminho === '/cards');
    expect(pedidos.length).toBe(3);
    for (const p of pedidos) {
      expect(p.metodo).toBe('GET');
      expect(p.consulta.get('fields')).toBe('card_id,archived_at,discarded_at');
      expect(p.consulta.has('expand')).toBe(false);
    }
    expect(new Set(pedidos.map((p) => p.consulta.get('state')))).toEqual(new Set(['active', 'archived', 'discarded']));
  });

  it('pagina até a última página (porPagina 2, 5 cards)', async () => {
    const { servidor, deps, bd } = await montar({ '35|active': [card(1), card(2), card(3), card(4), card(5)] }, { base: base([1, 2, 3, 4, 5]) });
    await varrerPresenca(deps);
    expect(servidor.pedidos.filter((p) => p.consulta.get('state') === 'active').map((p) => p.consulta.get('page'))).toEqual(['1', '2', '3']);
    expect(bd.marcados).toEqual([]);
  });

  it('leitura incompleta: nenhuma exclusão, nenhuma linha de reconciliação, execução parcial com o código da falha', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1, 2]) }, [35], { '35|archived': 500 });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(r.excluidos).toMatchObject({ candidatos: 0, marcados: 0, adiadosPorLeituraIncompleta: true });
    expect(r.quadros[0]!.completo).toBe(false);
    expect(bd.marcados).toEqual([]);
    expect(bd.reconciliacoes).toEqual([]);
    expect(bd.falhas.length).toBeGreaterThan(0);
  });

  it('card movido para outro quadro configurado não é excluído (some da lista de um e aparece na do outro)', async () => {
    const { bd, deps } = await montar(
      { '35|active': [card(1)], '36|active': [card(2)] },
      { base: [...base([1]), ...base([2], '35')] },
      [35, 36],
    );
    const r = await varrerPresenca(deps);
    expect(r.excluidos.candidatos).toBe(0);
    expect(bd.marcados).toEqual([]);
  });

  it('um quadro com leitura incompleta adia a exclusão dos outros também', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)], '36|active': [card(2)] }, { base: [...base([1]), ...base([2, 3], '36')] }, [35, 36], { '35|discarded': 500 });
    const r = await varrerPresenca(deps);
    expect(r.excluidos.adiadosPorLeituraIncompleta).toBe(true);
    expect(bd.marcados).toEqual([]);
    expect(bd.reconciliacoes.length).toBe(2); // o quadro 36 fechou as três leituras: a contagem dele vale
    expect(bd.reconciliacoes.every((l) => l[1] === 'card_36')).toBe(true);
  });

  it('guarda de massa: acima de 20 % da base nada é marcado, a falha vai ao controle e a execução fecha parcial', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1, 2, 3, 4, 5]) });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(r.falhas).toEqual({ exclusao_em_massa: 1 });
    expect(r.excluidos).toMatchObject({ candidatos: 4, marcados: 0, guardaDeMassa: true });
    expect(bd.marcados).toEqual([]);
    expect(bd.falhas.some((f) => f[2] === 'exclusao_em_massa')).toBe(true);
  });

  it('fronteira da guarda: exatamente 20 % da base (1 de 5) marca; acima (2 de 8 = 25 %) segura', async () => {
    const exato = await montar({ '35|active': [card(1), card(2), card(3), card(4)] }, { base: base([1, 2, 3, 4, 5]) });
    const r1 = await varrerPresenca(exato.deps);
    expect(r1.excluidos).toMatchObject({ candidatos: 1, marcados: 1, guardaDeMassa: false });
    expect(r1.estado).toBe('sucesso');
    expect(exato.bd.marcados).toEqual([['5']]);
    const acima = await montar({ '35|active': [card(1), card(2), card(3), card(4), card(5), card(6)] }, { base: base([1, 2, 3, 4, 5, 6, 7, 8]) });
    const r2 = await varrerPresenca(acima.deps);
    expect(r2.excluidos).toMatchObject({ candidatos: 2, marcados: 0, guardaDeMassa: true });
    expect(acima.bd.marcados).toEqual([]);
  });

  it('guarda de massa: a reconciliação grava a base inteira (os candidatos não saem da contagem) e a contagem do controle registra a falha', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1, 2, 3, 4, 5]) });
    await varrerPresenca(deps);
    expect(bd.reconciliacoes.length).toBe(2);
    expect(bd.reconciliacoes[0]!.slice(0, 5)).toEqual(['2026-11-22', 'card_35', 'cards_no_recorte', 1, 5]);
    expect(bd.reconciliacoes[1]!.slice(0, 5)).toEqual(['2026-11-22', 'card_35', 'arquivados_no_recorte', 0, 0]);
    expect(bd.reconciliacoes[0]![5]).toBe(divergenciaPct(1, 5));
    // [coleta, entidade, lidos, inseridos, ja_existentes, falhas]
    expect(bd.contagens.find((c) => c[1] === 'varredura_excluido_detectado')).toEqual([77, 'varredura_excluido_detectado', 4, 0, 0, 4]);
  });

  it('card sem id na lista: o quadro fica incompleto (formato), nada é marcado nem reconciliado', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1), { card_id: null } as unknown as Cartao] }, { base: base([1, 2]) });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(r.falhas).toEqual({ formato: 1 });
    expect(r.quadros[0]!.completo).toBe(false);
    expect(r.excluidos).toMatchObject({ candidatos: 0, marcados: 0, adiadosPorLeituraIncompleta: true });
    expect(bd.marcados).toEqual([]);
    expect(bd.reconciliacoes).toEqual([]);
    expect(bd.falhas.map((f) => f[2])).toEqual(['formato']);
  });

  it('falha de leitura que se repetiria (autenticação) interrompe as demais leituras do quadro; falha transitória não', async () => {
    const auth = await montar({ '35|active': [card(1)] }, { base: base([1]) }, [35], { '35|active': 401 });
    const r1 = await varrerPresenca(auth.deps);
    expect(r1.falhas).toEqual({ autenticacao: 1 });
    expect(auth.servidor.pedidos.filter((p) => p.caminho === '/cards').length).toBe(1);
    const transitoria = await montar({ '35|active': [card(1)] }, { base: base([1]) }, [35], { '35|archived': 500 });
    const r2 = await varrerPresenca(transitoria.deps);
    expect(r2.falhas).toEqual({ indisponivel: 1 });
    expect(transitoria.servidor.pedidos.some((p) => p.consulta.get('state') === 'discarded')).toBe(true);
  });

  it('quadro que volta vazio (200) mas tinha cards na base: leitura incompleta, nada é marcado, execução parcial com motivo próprio', async () => {
    const nove = Array.from({ length: 9 }, (_, i) => card(i + 1));
    const { bd, deps } = await montar(
      { '35|active': nove, '36|active': [] },
      { base: [...base(nove.map((c) => c.card_id as number)), ...base([50], '36')] },
      [35, 36],
    );
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(r.falhas).toEqual({ quadro_vazio: 1 });
    expect(r.quadros.find((q) => q.quadro === 36)!.completo).toBe(false);
    expect(r.excluidos).toMatchObject({ candidatos: 0, marcados: 0, adiadosPorLeituraIncompleta: true });
    expect(bd.marcados).toEqual([]);
    expect(bd.reconciliacoes.every((l) => l[1] === 'card_35')).toBe(true);
    expect(bd.falhas.some((f) => f[1] === 'varredura_36' && f[2] === 'quadro_vazio')).toBe(true);
  });

  it('quadro só com cards arquivados (nenhum ativo) e com cards na base não é vazio: sucesso, sem quadro_vazio, nada marcado', async () => {
    const arquivados = [card(50, { archived_at: '2026-06-01T00:00:00Z' }), card(51, { archived_at: '2026-07-01T00:00:00Z' })];
    const { bd, deps } = await montar(
      { '35|active': [card(1)], '36|active': [], '36|archived': arquivados, '36|discarded': [] },
      { base: [...base([1]), ...base([50, 51], '36', true)] },
      [35, 36],
    );
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.falhas).toEqual({});
    expect(r.quadros.find((q) => q.quadro === 36)!.completo).toBe(true);
    expect(bd.marcados).toEqual([]);
    expect(bd.falhas.some((f) => f[2] === 'quadro_vazio')).toBe(false);
  });

  it('quadro vazio que também está vazio na base não é falha', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)], '36|active': [] }, { base: base([1]) }, [35, 36]);
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.falhas).toEqual({});
    expect(bd.reconciliacoes.some((l) => l[1] === 'card_36')).toBe(true);
  });

  it('segunda execução no mesmo dia: a primeira linha do dia vale (ON CONFLICT DO NOTHING), sem erro', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]), reconciliacaoJaGravada: true });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.quadros[0]!.reconciliacao.every((l) => !l.gravada)).toBe(true);
    expect(bd.chamadas.find((c) => c.texto.includes('ctl_reconciliacao'))!.texto).toContain('ON CONFLICT ON CONSTRAINT ctl_reconciliacao_pkey DO NOTHING');
  });

  it('o resultado e o controle não carregam id de card nem texto livre', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1, 2, 3, 4, 5]) });
    const r = await varrerPresenca(deps);
    expect(JSON.stringify(r)).not.toMatch(/"(id_origem|card_id|title|titulo|email)"/);
    expect(bd.contagens.every((c) => typeof c[1] === 'string' && /^varredura_/.test(c[1]))).toBe(true);
  });

  it('sem quadros configurados: recusa por configuração, sem tocar o banco', async () => {
    const { bd, deps } = await montar({}, {}, []);
    await expect(varrerPresenca(deps)).rejects.toMatchObject({ codigo: 'configuracao' });
    expect(bd.chamadas).toEqual([]);
  });

  it('trava da fonte ocupada: recusa com o código trava e não lê nada', async () => {
    const { servidor, deps } = await montar({ '35|active': [card(1)] }, { travaOcupada: true });
    await expect(executarVarredura(deps)).rejects.toMatchObject({ codigo: 'trava' });
    expect(servidor.pedidos).toEqual([]);
  });

  it('execução anterior que morreu sem fechar: fecha como falha interrompida, sem apagar nada, e a nova segue', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]), interrompidas: ['41', '42'] });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    const falhasFechadas = bd.fechamentos.filter((f) => f.includes('falha'));
    expect(falhasFechadas).toHaveLength(2);
    expect(falhasFechadas.map((f) => f.join('|')).join('\n')).toContain('execução anterior interrompida');
    expect(bd.chamadas.map((c) => c.texto).join('\n')).not.toMatch(/(DELETE FROM|TRUNCATE)/);
  });

  it('erro de banco no meio: fecha a coleta como falha erro-interno, sem a mensagem do erro, e repassa o erro', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { baseFalha: true });
    await expect(varrerPresenca(deps)).rejects.toThrow('banco caiu');
    expect(bd.fechamentos).toHaveLength(1);
    const f = bd.fechamentos[0]!.map(String).join('|');
    expect(f).toContain('falha');
    expect(f).toContain('desconhecido: erro-interno');
    expect(f).not.toContain('valor-sensivel');
  });

  it('erro de banco e o fechamento também falha: o erro original sobe, não o do fechamento', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { baseFalha: true, fechamentoFalha: true });
    await expect(varrerPresenca(deps)).rejects.toThrow('banco caiu');
    expect(bd.fechamentos).toHaveLength(1);
  });

  it('com a trava livre, executarVarredura devolve o resultado da varredura', async () => {
    const { deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    const r = await executarVarredura(deps);
    expect(r.estado).toBe('sucesso');
    expect(r.quadros).toHaveLength(1);
  });

  it('resposta sem bloco de paginação vale como página única; descartados entram no recorte pela data; arquivado sem data conta como dentro', async () => {
    const { servidor, bd, deps } = await montar(
      {
        '35|active': [card(1)],
        '35|archived': [card(2), card(3, { archived_at: '2024-01-01T00:00:00Z' })],
        '35|discarded': [card(4, { discarded_at: '2026-06-01T00:00:00Z' }), card(5, { discarded_at: '2024-01-01T00:00:00Z' })],
      },
      { base: [...base([1, 4, 5]), ...base([2, 3], '35', true)], inicioCarga: '2025-11-02' },
    );
    servidor.cenario.semPaginacao = true;
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(servidor.pedidos.filter((p) => p.caminho === '/cards')).toHaveLength(3);
    // recorte: 1 ativo + arquivado 2 (sem data) + descartado 4 (2026); fora: 3 e 5 (2024)
    expect(bd.reconciliacoes[0]!.slice(2, 5)).toEqual(['cards_no_recorte', 3, 5]);
    expect(bd.reconciliacoes[1]!.slice(2, 5)).toEqual(['arquivados_no_recorte', 1, 2]);
  });

  it.each([[7], [null]])('elemento da lista que não é objeto (%s): quadro incompleto por formato, nada é marcado', async (elemento) => {
    const { bd, deps } = await montar({}, { base: base([1]) });
    const cliente = { get: () => Promise.resolve({ data: [elemento] }) } as unknown as DepsVarredura['cliente'];
    const r = await varrerPresenca({ ...deps, cliente });
    expect(r.estado).toBe('falha');
    expect(r.falhas).toEqual({ formato: 3 }); // um por estado lido
    expect(bd.marcados).toEqual([]);
  });

  it('erro que não é do BusinessMap na leitura (programação) não vira falha de quadro: fecha como erro-interno e sobe', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] });
    const cliente = { get: () => Promise.reject(new TypeError('bug-sensivel')) } as unknown as DepsVarredura['cliente'];
    await expect(varrerPresenca({ ...deps, cliente })).rejects.toThrow('bug-sensivel');
    expect(bd.falhas).toEqual([]);
    expect(bd.fechamentos[0]!.map(String).join('|')).toContain('desconhecido: erro-interno');
  });

  it('banco sem contagem de linhas (rowCount ausente): marca zero e a reconciliação vale como não gravada', async () => {
    const { bd, deps } = await montar({ '35|active': [1, 2, 3, 4, 5].map((i) => card(i)) }, { base: base([1, 2, 3, 4, 5, 6]), semRowCount: true });
    const r = await varrerPresenca(deps);
    expect(r.excluidos.marcados).toBe(0);
    expect(bd.marcados).toEqual([['6']]);
    expect(r.quadros[0]!.reconciliacao.every((l) => !l.gravada)).toBe(true);
  });

  it('sem esquemas nas dependências: usa os do ambiente', async () => {
    const { deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    const semS: DepsVarredura = { ...deps, S: undefined };
    const r = await varrerPresenca(semS);
    expect(r.estado).toBe('sucesso');
  });

  it('argumentos: nenhum é aceito', () => {
    expect(() => analisarArgumentosVarredura([])).not.toThrow();
    expect(() => analisarArgumentosVarredura(['--x'])).toThrow(ErroColetaBm);
  });
});

const sha = (t: string): string => createHash('sha256').update(t).digest('hex');

describe('K-234 Lote 2b: a varredura compara endereço e quadros com a base da coleta', () => {
  it('endereco-mudou: recusa antes de qualquer GET, fecha falha só com o nome da chave e não grava o hash novo', async () => {
    const { bd, deps, servidor } = await montar({ '35|active': [card(1)] }, { baseCtl: { host_sha256: sha('outro.exemplo.test') } });
    await expect(varrerPresenca(deps)).rejects.toMatchObject({ codigo: 'parametros-mudaram', message: 'parametros-mudaram (host_sha256); reconheça com bm:coleta incremental --reconhecer-mudanca' });
    expect(servidor.pedidos?.length ?? 0).toBe(0);
    expect(bd.aberturas[0]).not.toHaveProperty('host_sha256');
    expect(bd.fechamentos[0]).toContain('falha');
    expect(bd.marcados).toEqual([]);
    expect(bd.falhas).toEqual([[77, 'coleta', 'parametros-mudaram']]); // QA A1 e review A3: a linha de falha é gravada, com a entidade 'coleta' e só o código
    expect(bd.fechamentos[0]).toContain('parametros-mudaram (host_sha256)');
  });

  it('quadros-mudaram: recusa pelo nome quadros_sha256', async () => {
    const { deps } = await montar({ '35|active': [card(1)] }, { baseCtl: { quadros_sha256: quadrosSha256([35, 36]) } });
    await expect(varrerPresenca(deps)).rejects.toMatchObject({ codigo: 'parametros-mudaram', message: 'parametros-mudaram (quadros_sha256); reconheça com bm:coleta incremental --reconhecer-mudanca' });
  });

  it('quadros-sha256-forma-nova: ids ordenados e sem repetição; mesma base na outra ordem não recusa e a linha grava a forma nova', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)], '36|active': [card(2)] }, { baseCtl: { quadros_sha256: quadrosSha256([35, 36]) }, base: base([1]).concat(base([2], '36')) }, [36, 35, 36]);
    await expect(varrerPresenca(deps)).resolves.toMatchObject({ estado: 'sucesso' });
    expect(bd.aberturas[0]).toMatchObject({ quadros_sha256: quadrosSha256([35, 36]), host_sha256: sha('bm.exemplo.test') });
  });

  it('quadros-mudaram: a linha de falha também é gravada (entidade coleta, só o código)', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { baseCtl: { quadros_sha256: quadrosSha256([35, 36]) } });
    await expect(varrerPresenca(deps)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    expect(bd.falhas).toEqual([[77, 'coleta', 'parametros-mudaram']]);
  });

  it('chave-nao-comparada: a base com dominio_sha256 diferente não recusa a varredura (a lista não é dela)', async () => {
    const { deps } = await montar({ '35|active': [card(1)] }, {
      base: base([1]), baseCtl: { host_sha256: sha('bm.exemplo.test'), quadros_sha256: quadrosSha256([35]), dominio_sha256: sha('lista-mudada') } });
    await expect(varrerPresenca(deps)).resolves.toMatchObject({ estado: 'sucesso' });
  });

  it('base-alargada: a varredura e o toque também servem de base para o endereço; os quadros só a varredura; a lista só a coleta', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    await varrerPresenca(deps);
    const tarefas = (chave: string): unknown => bd.chamadas.find((c) => c.texto.includes('AS valor FROM dspd_bm.ctl_coleta') && c.valores[1] === chave)?.valores[0];
    expect(tarefas('host_sha256')).toEqual(['coleta_incremental', 'varredura', 'carga_toque']);
    expect(tarefas('quadros_sha256')).toEqual(['coleta_incremental', 'varredura']);
    expect(tarefas('dominio_sha256')).toBeUndefined(); // a varredura não compara a lista
  });

  it('quadros-sha256-vetor: a forma persistida é o sha256 de "9,10,35" para [35, 9, 10, 9] (ordem numérica, sem repetição, vírgula)', () => {
    expect(quadrosSha256([35, 9, 10, 9])).toBe('9acc87930bf4e1998b36dfbb84a108e66e0ee92e53f8447b90c2d80a9e7de084');
  });

  it('sem-base: sem linha de sucesso com a chave, não compara', async () => {
    const { deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    await expect(varrerPresenca(deps)).resolves.toMatchObject({ estado: 'sucesso' });
  });
});

describe('K-567: card excluído que reaparece volta a contar', () => {
  const contagem = (bd: ReturnType<typeof banco>, entidade: string): unknown[] | undefined => bd.contagens.find((c) => c[1] === entidade);
  it('visto no mesmo quadro da última versão: volta com versão nova sem a marca, só por INSERT, e entra na base da reconciliação', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1), card(2)] }, { base: base([1]), excluidos: [{ id_origem: '2', quadro_id: '35' }] });
    const r = await varrerPresenca(deps);
    expect(r.reaparecidos).toEqual({ restaurados: 1, outroQuadro: 0 });
    expect(bd.voltas).toEqual([['2']]);
    expect(contagem(bd, 'varredura_reaparecido')!.slice(2)).toEqual([1, 1, 0, 0]);
    const sql = bd.chamadas.map((c) => c.texto).join('\n');
    expect(sql).not.toMatch(/\b(UPDATE|DELETE)\b[^;]*stg_card/);
    // a volta acontece antes da leitura da base (a base já a enxerga)
    const iVolta = bd.chamadas.findIndex((c) => c.texto.startsWith('INSERT INTO dspd_bm.stg_card'));
    const iBase = bd.chamadas.findIndex((c) => c.texto.includes('SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado, excluido_detectado'));
    expect(iVolta).toBeGreaterThan(-1);
    expect(iVolta).toBeLessThan(iBase);
  });
  it('visto só em outro quadro da lista: só conta, nada é gravado', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)], '36|active': [card(2)] }, { base: base([1]), excluidos: [{ id_origem: '2', quadro_id: '35' }] }, [35, 36]);
    const r = await varrerPresenca(deps);
    expect(r.reaparecidos).toEqual({ restaurados: 0, outroQuadro: 1 });
    expect(bd.voltas).toEqual([]);
    expect(contagem(bd, 'varredura_reaparecido_outro_quadro')!.slice(2, 4)).toEqual([1, 0]);
  });
  it('card excluído que continua sumido não volta nem conta', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]), excluidos: [{ id_origem: '2', quadro_id: '35' }] });
    const r = await varrerPresenca(deps);
    expect(r.reaparecidos).toEqual({ restaurados: 0, outroQuadro: 0 });
    expect(bd.voltas).toEqual([]);
  });
  it('a volta acontece com leitura parcial (ver o card é prova positiva), sem exclusão', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1), card(2)] }, { base: base([1, 9]), excluidos: [{ id_origem: '2', quadro_id: '35' }] }, [35], { '35|archived': 500 } as Record<string, number>);
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(r.excluidos.adiadosPorLeituraIncompleta).toBe(true);
    expect(r.reaparecidos.restaurados).toBe(1);
    expect(bd.marcados).toEqual([]);
  });
  it('A5: o INSERT da volta só copia a última versão marcada como excluída (e desliga as duas marcas); o da marca só copia a sem marca (e liga só a pedida)', async () => {
    const vistos = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => card(i));
    const { bd, deps } = await montar({ '35|active': vistos }, { base: base([1, 3, 4, 5, 6, 7, 8, 9, 10]), excluidos: [{ id_origem: '2', quadro_id: '35' }] });
    await varrerPresenca(deps);
    const inserts = bd.chamadas.filter((c) => c.texto.startsWith('INSERT INTO dspd_bm.stg_card'));
    expect(inserts.length).toBeGreaterThanOrEqual(2);
    const volta = inserts.filter((i) => i.texto.includes(', false, false, $2'));
    const marca = inserts.filter((i) => i.texto.includes(', true, false, $2'));
    expect(volta).toHaveLength(1);
    expect(marca).toHaveLength(1);
    expect(volta[0]!.texto).toMatch(/WHERE s\.excluido_detectado\n/);
    expect(marca[0]!.texto).toMatch(/WHERE NOT s\.excluido_detectado AND NOT s\.fora_do_recorte/);
    expect(volta[0]!.valores[0]).toEqual(['2']);
    expect(marca[0]!.valores[0]).toEqual(['10']);
  });
  it('a guarda de massa não conta as voltas: restaurar não é candidato à exclusão', async () => {
    const { deps } = await montar({ '35|active': [card(1), card(2), card(3)] }, { base: base([1, 2, 3]), excluidos: [{ id_origem: '4', quadro_id: '35' }] });
    const r = await varrerPresenca(deps);
    expect(r.excluidos.candidatos).toBe(0);
    expect(r.excluidos.guardaDeMassa).toBe(false);
  });
});

describe('K-569: a reconciliação conta arquivados e descartados a partir de 01/01/2025 nos dois lados', () => {
  const cenario = async (inicioCarga?: string) =>
    montar(
      {
        '35|active': [card(1)],
        '35|archived': [card(2, { archived_at: '2025-01-01T02:59:59Z' }), card(3, { archived_at: '2025-01-01T03:00:00Z' })],
        '35|discarded': [card(4, { discarded_at: '2025-01-01T02:59:59Z' }), card(5, { discarded_at: '2025-01-01T03:00:00Z' })],
      },
      {
        base: [
          ...base([1]),
          ...base([2], '35', true, { archived_at: '2025-01-01T02:59:59Z' }),
          ...base([3], '35', true, { archived_at: '2025-01-01T03:00:00Z' }),
          ...base([4], '35', false, { discarded_at: '2025-01-01T02:59:59Z' }),
          ...base([5], '35', false, { discarded_at: '2025-01-01T03:00:00Z' }),
        ],
        inicioCarga,
      },
    );

  it('borda 02:59:59Z (fora) e 03:00:00Z (dentro): arquivado e descartado ficam fora ou dentro nos dois lados (fronteira >=)', async () => {
    const { bd, deps } = await cenario();
    await varrerPresenca(deps);
    // dentro: ativo 1, arquivado 3, descartado 5; a base conta o mesmo, sem divergência
    expect(bd.reconciliacoes[0]!.slice(2, 6)).toEqual(['cards_no_recorte', 3, 3, 0]);
    expect(bd.reconciliacoes[1]!.slice(2, 6)).toEqual(['arquivados_no_recorte', 1, 1, 0]);
  });

  it('S1: arquivado com archived_at em 2025 e discarded_at em 2024 conta nos dois lados (a base decide pelo estado gravado)', async () => {
    const { bd, deps } = await montar(
      { '35|active': [], '35|archived': [card(7, { archived_at: '2025-06-01T00:00:00Z', discarded_at: '2024-06-01T00:00:00Z' })], '35|discarded': [] },
      { base: base([7], '35', true, { archived_at: '2025-06-01T00:00:00Z', discarded_at: '2024-06-01T00:00:00Z' }) },
    );
    await varrerPresenca(deps);
    expect(bd.reconciliacoes[0]!.slice(2, 6)).toEqual(['cards_no_recorte', 1, 1, 0]);
    expect(bd.reconciliacoes[1]!.slice(2, 6)).toEqual(['arquivados_no_recorte', 1, 1, 0]);
  });

  it('base com carga inicial recente (2025-11-02) usa o mesmo corte de 01/01/2025, e o recorte_desde do controle é o corte', async () => {
    const { bd, deps } = await cenario('2025-11-02');
    await varrerPresenca(deps);
    expect(bd.reconciliacoes[0]!.slice(2, 5)).toEqual(['cards_no_recorte', 3, 3]);
    const abertura = bd.chamadas.find((c) => c.texto.startsWith('INSERT INTO dspd_bm.ctl_coleta ('))!;
    expect(JSON.parse(abertura.valores[2] as string).recorte_desde).toBe(INICIO_DOS_DADOS);
    expect(instanteInicioDosDados()).toBe(Date.parse('2025-01-01T03:00:00Z'));
  });

  it('oráculo ADR 0037 §3: a leitura da API não leva parâmetro de data (o corte é aplicado na reconciliação, não na consulta)', async () => {
    const { servidor, deps } = await cenario();
    await varrerPresenca(deps);
    const consultas = servidor.pedidos.filter((p) => p.caminho.endsWith('/cards'));
    expect(consultas.length).toBeGreaterThan(0);
    for (const p of consultas) {
      const chaves = [...p.consulta.keys()];
      expect(chaves.filter((k) => /(_from|_to|_after|_before|_since|_until|date)/i.test(k))).toEqual([]);
      expect([...p.consulta.values()].some((v) => v.includes('2025-01-01'))).toBe(false);
    }
  });

  it('oráculo ADR 0037 §3: arquivado às 01:00Z de 01/01/2025 (22:00 de 31/12 em Brasília) fica fora do recorte e não vira excluído', async () => {
    const { bd, deps } = await montar(
      { '35|active': [card(1)], '35|archived': [card(8, { archived_at: '2025-01-01T01:00:00Z' })], '35|discarded': [] },
      { base: [...base([1]), ...base([8], '35', true, { archived_at: '2025-01-01T01:00:00Z' })] },
    );
    const r = await varrerPresenca(deps);
    expect(r.excluidos.marcados).toBe(0);
    expect(r.excluidos.candidatos).toBe(0);
    expect(bd.marcados).toEqual([]);
    // fora do recorte nos dois lados: só o ativo conta
    expect(bd.reconciliacoes[0]!.slice(2, 6)).toEqual(['cards_no_recorte', 1, 1, 0]);
    expect(bd.reconciliacoes[1]!.slice(2, 6)).toEqual(['arquivados_no_recorte', 0, 0, 0]);
  });

  it('a base traz as datas do payload (archived_at e discarded_at) na consulta da contagem', async () => {
    const { bd, deps } = await cenario();
    await varrerPresenca(deps);
    const sql = bd.chamadas.map((c) => c.texto).find((t) => t.includes('SELECT DISTINCT ON (id_origem)') && t.includes('payload'))!;
    expect(sql).toContain("payload ->> 'archived_at'");
    expect(sql).toContain("payload ->> 'discarded_at'");
  });
});

describe('K-567 L3b: card movido (6a) e quadro retirado (29a)', () => {
  const dez = base([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const ativos = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => card(i));
  const conferencias = (servidor: ServidorBm) => servidor.pedidos.filter((p) => p.caminho === '/cards' && p.consulta.has('card_ids'));

  it('6a: achado em quadro fora da lista vira fora do recorte (quadro novo, não excluído); não achado vira excluído, na mesma execução', async () => {
    const { bd, deps } = await montar({ '35|active': ativos, '99|active': [card(9, { board_id: 99 })] }, { base: dez });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(bd.marcas).toEqual([
      { tipo: 'excluido', ids: ['10'], quadros: [null] },
      { tipo: 'fora_do_recorte', ids: ['9'], quadros: ['99'] },
    ]);
    expect(r.excluidos).toEqual({ candidatos: 2, marcados: 1, guardaDeMassa: false, adiadosPorLeituraIncompleta: false });
    expect(r.foraDoRecorte).toMatchObject({ movidos: 1, marcados: 1, quadroRetirado: 0, conferenciaFalhou: false });
    // [coleta, entidade, lidos, inseridos, ja_existentes, falhas]
    expect(bd.contagens.find((c) => c[1] === 'varredura_excluido_detectado')).toEqual([77, 'varredura_excluido_detectado', 1, 1, 0, 0]);
    expect(bd.contagens.find((c) => c[1] === 'varredura_fora_do_recorte')).toEqual([77, 'varredura_fora_do_recorte', 1, 1, 0, 0]);
    // os dois saíram da contagem da base na reconciliação
    expect(bd.reconciliacoes[0]!.slice(2, 5)).toEqual(['cards_no_recorte', 8, 8]);
  });

  it('6a: achado num quadro da lista não é marcado (a coleta relê o card); o achado fora da lista e o não achado seguem', async () => {
    const { bd, deps, servidor } = await montar({ '35|active': ativos, 'card_ids|active': [card(9, { board_id: 35 })] }, { base: dez });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    expect(bd.marcas).toEqual([{ tipo: 'excluido', ids: ['10'], quadros: [null] }]);
    expect(r.foraDoRecorte.movidos).toBe(0);
    expect(r.excluidos.marcados).toBe(1);
    expect(bd.contagens.find((c) => c[1] === 'varredura_excluido_detectado')).toEqual([77, 'varredura_excluido_detectado', 1, 1, 0, 0]);
    expect(conferencias(servidor).length).toBeGreaterThan(0);
  });

  it('a conferência é só GET de /cards com card_ids e fields=card_id,board_id, nos três estados e só para quem ainda não foi achado', async () => {
    const { servidor, deps } = await montar({ '35|active': ativos, '99|active': [card(9, { board_id: 99 })] }, { base: dez });
    await varrerPresenca(deps);
    const c = conferencias(servidor);
    expect(c.every((p) => p.metodo === 'GET' && p.consulta.get('fields') === 'card_id,board_id' && !p.consulta.has('expand'))).toBe(true);
    expect(c.map((p) => [p.consulta.get('state'), p.consulta.get('card_ids')])).toEqual([['active', '9,10'], ['archived', '10'], ['discarded', '10']]);
  });

  it('a conferência pede no máximo 200 ids por chamada', async () => {
    const { servidor, bd, deps } = await montar({ '35|active': [card(1)] }, { base: base(Array.from({ length: 250 }, (_, i) => i + 1)) });
    const r = await varrerPresenca({ ...deps, limiteMassaPercentual: 100 });
    const ativos2 = conferencias(servidor).filter((p) => p.consulta.get('state') === 'active').map((p) => p.consulta.get('card_ids')!.split(',').length);
    expect(ativos2).toEqual([200, 49]);
    expect(r.excluidos.marcados).toBe(249);
    expect(bd.marcas.map((m) => m.tipo)).toEqual(['excluido']);
  });

  it('falha da conferência: nenhuma marca na execução (nem a do quadro retirado), execução parcial com o código da falha', async () => {
    const { bd, deps } = await montar({ '35|active': ativos }, { base: dez, retirada: [{ id_origem: '50', quadro_id: '77' }] }, [35], { 'card_ids|active': 500 });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(bd.marcas).toEqual([]);
    expect(r.foraDoRecorte).toMatchObject({ movidos: 0, marcados: 0, quadroRetirado: 0, conferenciaFalhou: true });
    expect(r.excluidos.marcados).toBe(0);
    expect(Object.keys(r.falhas)).toEqual(['conferencia']);
    expect(bd.falhas.some((f) => f[1] === 'varredura_conferencia')).toBe(true);
    // lidos, inseridos, ja_existentes, falhas: os candidatos ficam como falha
    expect(bd.contagens.find((c) => c[1] === 'varredura_excluido_detectado')).toEqual([77, 'varredura_excluido_detectado', 2, 0, 0, 2]);
    // K-646: a guarda !conferenciaFalhou do 29a: o quadro retirado nem é calculado (sem contagem por quadro, sem total) quando a conferência falhou
    expect(r.foraDoRecorte.quadroRetiradoPorQuadro).toEqual({});
    expect(bd.contagens.find((c) => c[1] === 'varredura_quadro_retirado')).toEqual([77, 'varredura_quadro_retirado', 0, 0, 0, 0]);
    expect(bd.contagens.some((c) => String(c[1]).startsWith('varredura_quadro_retirado_'))).toBe(false);
  });

  it('K-645: erro que não é do BusinessMap na conferência (programação) não vira falha de conferência: fecha como erro-interno, sem marca, e sobe', async () => {
    const { bd, deps } = await montar({ '35|active': ativos }, { base: dez });
    const real = deps.cliente;
    const cliente = {
      get: (caminho: string, opcoes?: { consulta?: Record<string, string | number> }) =>
        opcoes?.consulta?.card_ids !== undefined ? Promise.reject(new TypeError('bug-sensivel')) : real.get(caminho, opcoes),
    } as unknown as DepsVarredura['cliente'];
    await expect(varrerPresenca({ ...deps, cliente })).rejects.toThrow('bug-sensivel');
    expect(bd.marcas).toEqual([]);
    expect(bd.falhas.some((f) => f[1] === 'varredura_conferencia')).toBe(false);
    expect(bd.contagens.some((c) => c[1] === 'varredura_excluido_detectado')).toBe(false);
    expect(bd.fechamentos).toHaveLength(1);
    expect(bd.fechamentos[0]!.map(String).join('|')).toContain('desconhecido: erro-interno');
  });

  it('K-647: varredura_excluido_detectado fecha: lidos = inseridos + já existentes + falhas, com card movido e achado na lista entre os candidatos', async () => {
    const { bd, deps } = await montar({ '35|active': ativos.slice(0, 7), 'card_ids|active': [card(8, { board_id: 35 }), card(9, { board_id: 99 })] }, { base: dez });
    const r = await varrerPresenca({ ...deps, limiteMassaPercentual: 100 });
    expect(r.excluidos.candidatos).toBe(3);
    const c = bd.contagens.find((x) => x[1] === 'varredura_excluido_detectado')!;
    const [lidos, inseridos, jaExistentes, falhas] = [c[2], c[3], c[4], c[5]] as number[];
    expect(lidos).toBe(inseridos! + jaExistentes! + falhas!);
    expect(c).toEqual([77, 'varredura_excluido_detectado', 1, 1, 0, 0]);
    expect(bd.contagens.find((x) => x[1] === 'varredura_fora_do_recorte')).toEqual([77, 'varredura_fora_do_recorte', 1, 1, 0, 0]);
  });

  it.each([
    ['board_id em texto', [card(9, { board_id: '99' })]],
    ['board_id zero', [card(9, { board_id: 0 })]],
    ['board_id negativo', [card(9, { board_id: -3 })]],
    ['board_id fracionário', [card(9, { board_id: 1.5 })]],
    ['board_id ausente', [card(9)]],
    ['card que ninguém pediu', [card(777, { board_id: 99 })]],
    ['card sem id', [{ board_id: 99 } as Cartao]],
  ])('A2: resposta fora do formato (%s) é falha da conferência: nenhuma marca, parcial, nada estranho gravado', async (_nome, resposta) => {
    const { bd, deps } = await montar({ '35|active': ativos, 'card_ids|active': resposta }, { base: dez });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(bd.marcas).toEqual([]);
    expect(r.falhas).toEqual({ conferencia_formato: 1 });
    expect(r.foraDoRecorte.conferenciaFalhou).toBe(true);
    expect(JSON.stringify(bd.chamadas.map((c) => c.valores))).not.toContain('777');
  });

  it('guarda de massa: conta os candidatos ANTES da conferência; acima do limite não há GET por card_ids nem marca', async () => {
    const { servidor, bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1, 2, 3, 4, 5]) });
    const r = await varrerPresenca(deps);
    expect(r.excluidos).toMatchObject({ candidatos: 4, marcados: 0, guardaDeMassa: true });
    expect(conferencias(servidor)).toEqual([]);
    expect(bd.marcas).toEqual([]);
    expect(r.foraDoRecorte.conferenciaFalhou).toBe(false);
  });

  it('leitura incompleta de um quadro: não confere nem marca ninguém', async () => {
    const { servidor, bd, deps } = await montar({ '35|active': ativos }, { base: dez, retirada: [{ id_origem: '50', quadro_id: '77' }] }, [35], { '35|archived': 500 });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('parcial');
    expect(conferencias(servidor)).toEqual([]);
    expect(bd.marcas).toEqual([]);
    expect(r.foraDoRecorte.quadroRetirado).toBe(0);
  });

  it('29a: com todos os quadros completos, marca só quem nenhum quadro da lista mostra, sem GET e sem a guarda de massa, e conta por quadro de origem', async () => {
    const { servidor, bd, deps } = await montar({ '35|active': [card(1), card(2), card(51)] }, {
      base: base([1, 2]),
      retirada: [{ id_origem: '50', quadro_id: '77' }, { id_origem: '51', quadro_id: '77' }, { id_origem: '52', quadro_id: '88' }, { id_origem: '53', quadro_id: '88' }],
    });
    const r = await varrerPresenca(deps);
    expect(r.estado).toBe('sucesso');
    // 3 de 2 cards da base: acima de qualquer limite da guarda, e mesmo assim marca (a lista só muda com o reconhecimento do dono)
    expect(bd.marcas).toEqual([{ tipo: 'fora_do_recorte', ids: ['50', '52', '53'], quadros: [null, null, null] }]);
    expect(r.foraDoRecorte).toMatchObject({ movidos: 0, quadroRetirado: 3, quadroRetiradoPorQuadro: { 77: 1, 88: 2 }, conferenciaFalhou: false });
    expect(r.excluidos.guardaDeMassa).toBe(false);
    expect(conferencias(servidor)).toEqual([]);
    expect(bd.contagens.find((c) => c[1] === 'varredura_quadro_retirado')).toEqual([77, 'varredura_quadro_retirado', 3, 3, 0, 0]);
    expect(bd.contagens.find((c) => c[1] === 'varredura_quadro_retirado_77')).toEqual([77, 'varredura_quadro_retirado_77', 1, 0, 0, 0]);
    expect(bd.contagens.find((c) => c[1] === 'varredura_quadro_retirado_88')).toEqual([77, 'varredura_quadro_retirado_88', 2, 0, 0, 0]);
  });

  it('29a: o nome da contagem por quadro só leva dígitos (cabe em varchar(40))', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]), retirada: [{ id_origem: '50', quadro_id: 'x; DROP' }, { id_origem: '51', quadro_id: '123456789012' }] });
    await varrerPresenca(deps);
    const nomes = bd.contagens.map((c) => c[1] as string).filter((n) => n.startsWith('varredura_quadro_retirado_'));
    expect(nomes.sort()).toEqual(['varredura_quadro_retirado_123456789012', 'varredura_quadro_retirado_outro']);
    expect(nomes.every((n) => n.length <= 40)).toBe(true);
  });

  it('quadro vazio com cards na base (quadro_vazio): a leitura incompleta também segura o 29a', async () => {
    const { bd, deps } = await montar({}, { base: base([1, 2]), retirada: [{ id_origem: '50', quadro_id: '77' }] });
    const r = await varrerPresenca(deps);
    expect(r.falhas).toEqual({ quadro_vazio: 1 });
    expect(bd.marcas).toEqual([]);
  });

  it('card marcado fora do recorte e visto num quadro da lista: só a contagem varredura_fora_visto (a volta é da coleta)', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1), card(5)] }, { base: base([1]), foraNaBase: ['5', '6'] });
    const r = await varrerPresenca(deps);
    expect(r.foraDoRecorte.foraVisto).toBe(1);
    expect(bd.marcas).toEqual([]);
    expect(bd.contagens.find((c) => c[1] === 'varredura_fora_visto')).toEqual([77, 'varredura_fora_visto', 1, 0, 0, 0]);
  });

  it('nenhuma marca nova usa UPDATE nem DELETE em stg_card, e a marca copia a última versão sem marca (nunca parte de card já marcado)', async () => {
    const { bd, deps } = await montar({ '35|active': ativos, '99|active': [card(9, { board_id: 99 })] }, { base: dez, retirada: [{ id_origem: '50', quadro_id: '77' }] });
    await varrerPresenca(deps);
    const sql = bd.chamadas.map((c) => c.texto).join('\n');
    expect(sql).not.toMatch(/\b(UPDATE|DELETE)\b[^;]*stg_card/);
    const ins = bd.chamadas.map((c) => c.texto).filter((t) => t.startsWith('INSERT INTO dspd_bm.stg_card'));
    expect(ins.length).toBe(3);
    for (const t of ins) {
      expect(t).toContain('WHERE NOT s.excluido_detectado AND NOT s.fora_do_recorte');
      expect(t).toContain('ON CONFLICT ON CONSTRAINT uq_stg_card DO NOTHING');
    }
    expect(ins.filter((t) => t.includes(', false, true, $2')).length).toBe(2); // 6a e 29a
    expect(ins.filter((t) => t.includes(', true, false, $2')).length).toBe(1);
  });

  it('a base da contagem e dos candidatos não traz card já marcado fora do recorte', async () => {
    const { bd, deps } = await montar({ '35|active': [card(1)] }, { base: base([1]) });
    await varrerPresenca(deps);
    const sql = bd.chamadas.map((c) => c.texto).find((t) => t.includes('SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado'))!;
    expect(sql).toContain('NOT u.excluido_detectado AND NOT u.fora_do_recorte');
  });
});

describe('divergenciaPct', () => {
  it('é |ferramenta - base| / ferramenta em %, com 4 casas', () => {
    expect(divergenciaPct(100, 101)).toBe(1);
    expect(divergenciaPct(3, 2)).toBe(33.3333);
  });
  it('ferramenta zero: 0 com base zero, 100 com base maior; respeita o teto da coluna numeric(7,4)', () => {
    expect(divergenciaPct(0, 0)).toBe(0);
    expect(divergenciaPct(0, 5)).toBe(100);
    expect(divergenciaPct(1, 100_000)).toBe(999.9999);
  });
});
