import { afterEach, describe, expect, it } from 'vitest';
import { varrerPresenca, type DepsVarredura } from '../src/modulos/businessmap/varredura.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do K-567 L3b (pedido 113, desenho §3): o card movido que está ARQUIVADO ou DESCARTADO na ferramenta é achado só no 2.º ou 3.º estado
// da conferência; ainda assim vira fora do recorte (quadro novo), nunca excluído. Quebra se a conferência parar no estado ativo, ou se um
// achado tardio for lido como "não achado".
const AGORA = new Date('2026-11-22T12:00:00Z');
const abertos: ServidorBm[] = [];
afterEach(async () => { for (const s of abertos.splice(0)) await s.fechar(); });

const base = (ids: number[]) => ids.map((i) => ({ id_origem: String(i), quadro_id: '35', arquivado: false, archived_at: null, discarded_at: null }));

async function rodar(cards: Record<string, Cartao[]>, ids: number[]) {
  const marcas: { fora: boolean; ids: string[]; quadros: (string | null)[] }[] = [];
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.startsWith('SELECT coleta_id')) return [];
    if (t.includes('pg_try_advisory_lock')) return [{ ok: true }];
    if (t.includes('AS valor FROM dspd_bm.ctl_coleta')) return [];
    if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta (')) return [{ coleta_id: '77' }];
    if (t.includes('SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado, excluido_detectado')) return base(ids);
    if (t.startsWith('SELECT id_origem, quadro_id FROM (') || t.startsWith('SELECT id_origem FROM (')) return [];
    if (t.startsWith('INSERT INTO dspd_bm.stg_card')) {
      marcas.push({ fora: !t.includes(', true, false, $2'), ids: c.valores[0] as string[], quadros: c.valores[3] as (string | null)[] });
      return { rows: [], rowCount: (c.valores[0] as string[]).length };
    }
    if (t.startsWith('INSERT INTO dspd_bm.ctl_reconciliacao')) return { rows: [], rowCount: 1 };
    if (t.includes('SET status = $2, finalizado_em')) return { rows: [], rowCount: 1 };
    if (t.includes('INSERT INTO dspd_core.outbox')) return [{ evento_id: '1' }];
    return [];
  };
  const bd = criarDublePg(responder);
  const servidor = await subirServidorBm({ cards, porPagina: 2, users: {}, status: {}, corpos: {} });
  abertos.push(servidor);
  const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-qa-k567-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
  const deps: DepsVarredura = { cliente, pool: bd.pool, S: montarEsquemas(''), quadros: [35], hostBase: 'bm.exemplo.test', agora: () => AGORA, limiteMassaPercentual: 100 };
  return { r: await varrerPresenca(deps), marcas, servidor };
}

describe('qa.k567-l3b: conferência acha o card movido em qualquer estado', () => {
  it('qa.k567-l3b.arquivado-e-descartado: movido arquivado e movido descartado viram fora do recorte; o sumido vira excluído', async () => {
    const ativos = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ card_id: i }));
    const { r, marcas, servidor } = await rodar({
      '35|active': ativos,
      'card_ids|archived': [{ card_id: 9, board_id: 99 }],
      'card_ids|discarded': [{ card_id: 10, board_id: 88 }],
    }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(r.estado).toBe('sucesso');
    expect(r.foraDoRecorte).toMatchObject({ movidos: 2, marcados: 2, conferenciaFalhou: false });
    const fora = marcas.filter((m) => m.fora);
    expect(fora).toEqual([{ fora: true, ids: ['9', '10'], quadros: ['99', '88'] }]);
    expect(marcas.filter((m) => !m.fora)).toEqual([{ fora: false, ids: ['11'], quadros: [null] }]);
    // só o que falta é pedido no estado seguinte: archived sem os já achados no active (nenhum), discarded sem o 9
    const pedidos = servidor.pedidos.filter((p) => p.consulta.has('card_ids')).map((p) => [p.consulta.get('state'), p.consulta.get('card_ids')]);
    expect(pedidos).toEqual([['active', '9,10,11'], ['archived', '9,10,11'], ['discarded', '10,11']]);
  });
});
