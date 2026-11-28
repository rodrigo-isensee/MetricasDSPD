import { afterEach, describe, expect, it } from 'vitest';
import { eventosDeExclusao } from '../src/modulos/businessmap/normalizador.js';
import { varrerPresenca } from '../src/modulos/businessmap/varredura.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do K-567 L2 (113): fronteiras que o autor não cobriu. Nada vai ao BusinessMap nem ao banco reais.
const S = montarEsquemas('');
const abertos: ServidorBm[] = [];
afterEach(async () => { for (const s of abertos.splice(0)) await s.fechar(); });
const card = (id: number): Cartao => ({ card_id: id });

/** Divide por vírgula só no nível de fora dos parênteses (espaço e quebra de linha não importam). */
function dividirNoNivelZero(lista: string): string[] {
  const partes: string[] = [];
  let nivel = 0;
  let atual = '';
  for (const ch of lista) {
    if (ch === '(') nivel++;
    if (ch === ')') nivel--;
    if (ch === ',' && nivel === 0) { partes.push(atual.trim()); atual = ''; } else atual += ch;
  }
  partes.push(atual.trim());
  return partes;
}

/**
 * Lê o INSERT ... SELECT da cópia de versão pelo significado: casa cada coluna da lista do INSERT com a expressão do SELECT na mesma posição.
 * Não depende de espaço, quebra de linha nem da posição das colunas; devolve undefined se não for essa forma de comando.
 */
function marcasDaCopia(texto: string): Record<string, string> | undefined {
  const m = /INSERT\s+INTO\s+\S+\s*\(([^)]*)\)\s*SELECT\s+([\s\S]*?)\s+FROM\s/i.exec(texto);
  if (!m) return undefined;
  const colunas = dividirNoNivelZero(m[1]!).map((c) => c.toLowerCase());
  const expressoes = dividirNoNivelZero(m[2]!).map((e) => e.toLowerCase());
  if (colunas.length !== expressoes.length) return undefined;
  return Object.fromEntries(colunas.map((c, i) => [c, expressoes[i]!]));
}

async function rodar(cards: Record<string, Cartao[]>, excluidos: { id_origem: string; quadro_id: string }[], quadros: number[], status: Record<string, number> = {}) {
  const servidor = await subirServidorBm({ cards, porPagina: 100, users: {}, status, corpos: {} });
  abertos.push(servidor);
  const voltas: string[][] = [];
  const copias = { reconhecidas: 0, naoReconhecidas: 0 };
  const bd = criarDublePg((c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('pg_try_advisory_lock')) return [{ ok: true }];
    if (t.startsWith('INSERT INTO dspd_bm.ctl_coleta (')) return [{ coleta_id: '77' }];
    if (t.startsWith('SELECT id_origem, quadro_id FROM (')) return excluidos;
    if (t.startsWith('INSERT INTO dspd_bm.stg_card')) {
      const ids = (c.valores[0] as string[]).filter((i) => excluidos.some((b) => b.id_origem === i));
      // o gravador atual (marcarVersao) fixa as marcas no SQL, não em parâmetro: a volta é a cópia com as duas marcas desligadas
      const marcas = marcasDaCopia(t);
      if (marcas === undefined) copias.naoReconhecidas += 1;
      else copias.reconhecidas += 1;
      if (marcas?.excluido_detectado === 'false' && marcas.fora_do_recorte === 'false') voltas.push(ids);
      return { rows: [], rowCount: ids.length };
    }
    if (t.includes('SET status = $2, finalizado_em')) return { rows: [], rowCount: 1 };
    if (t.includes('INSERT INTO dspd_core.outbox')) return [{ evento_id: '1' }];
    return [];
  });
  const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-qa-k567-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
  const r = await varrerPresenca({ cliente, pool: bd.pool, S, quadros, hostBase: 'bm.exemplo.test', agora: () => new Date('2026-11-22T12:00:00Z') });
  return { r, voltas, copias };
}

describe('qa.k567-l2: fronteiras da volta (CA K-567 L2)', () => {
  it('qa.k567-l2.visto nos dois quadros: o do quadro gravado vence, restaura e não conta como outro quadro', async () => {
    const { r, voltas, copias } = await rodar({ '35|active': [card(2)], '36|active': [card(2)] }, [{ id_origem: '2', quadro_id: '35' }], [35, 36]);
    expect(r.reaparecidos).toEqual({ restaurados: 1, outroQuadro: 0 });
    expect(copias).toEqual({ reconhecidas: 1, naoReconhecidas: 0 });
    expect(voltas).toEqual([['2']]);
  });
  it('qa.k567-l2.card visto só em estado archived do próprio quadro também volta (ver o card é prova positiva)', async () => {
    const { r, copias } = await rodar({ '35|active': [card(1)], '35|archived': [card(2)] }, [{ id_origem: '2', quadro_id: '35' }], [35]);
    expect(r.reaparecidos.restaurados).toBe(1);
    expect(copias.naoReconhecidas).toBe(0);
    expect(copias.reconhecidas).toBeGreaterThan(0);
  });
  it('qa.k567-l2.leitura do quadro do card falhou (500 em todos os estados) e outro quadro o vê: só conta, nada restaura nem marca', async () => {
    const { r, voltas, copias } = await rodar({ '36|active': [card(2)] }, [{ id_origem: '2', quadro_id: '35' }], [35, 36], { '35|active': 500, '35|archived': 500, '35|discarded': 500 });
    expect(r.estado).toBe('parcial');
    expect(r.reaparecidos).toEqual({ restaurados: 0, outroQuadro: 1 });
    expect(copias).toEqual({ reconhecidas: 0, naoReconhecidas: 0 });
    expect(voltas).toEqual([]);
    expect(r.excluidos.marcados).toBe(0);
  });
});

describe('qa.k567-l2: cadeia de eventos de exclusão', () => {
  const v = (m: boolean, h: number) => ({ excluidoDetectado: m, coletadoEm: new Date(Date.UTC(2026, 10, 3, h)) });
  it('qa.k567-l2.cadeia vazia não gera evento', () => { expect(eventosDeExclusao('9', [])).toEqual([]); });
  it('qa.k567-l2.versões sem marca em sequência não geram restaurado (só a virada marcada -> livre gera)', () => {
    expect(eventosDeExclusao('9', [v(false, 1), v(false, 2), v(false, 3)])).toEqual([]);
    expect(eventosDeExclusao('9', [v(true, 1), v(true, 2), v(false, 3), v(false, 4)]).map((e) => [e.tipo, e.ocorrido_em.getUTCHours()])).toEqual([['excluido_detectado', 1], ['restaurado', 3]]);
  });
  it('qa.k567-l2.o card_id sai em todos os eventos', () => {
    expect(eventosDeExclusao('42', [v(true, 1), v(false, 2)]).every((e) => e.card_id === '42')).toBe(true);
  });
});
