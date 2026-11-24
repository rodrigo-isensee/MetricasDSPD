import { afterEach, describe, expect, it } from 'vitest';
import { coletarCards, type DepsColeta, type ModoColeta } from '../src/modulos/businessmap/coleta.js';
import { ErroReferencia } from '../src/modulos/businessmap/referencia.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp, type EventoHttp } from '../src/plataforma/http.js';
import { bancoFalso, subirServidorBm, type Cartao, type OpcoesBanco, type ServidorBm } from './businessmap-coleta-duble.js';

// QA do K-614 (E11.24): fronteiras de ctl_coleta_falha.id_origem (varchar(64), CHECK ^[\x21-\x7E]+$) para as chaves de referencia-motivo.
const AGORA = new Date('2026-11-02T12:00:00Z');
const S = montarEsquemas('');
const REF = 'referencia-motivo';

const abertos: ServidorBm[] = [];
afterEach(async () => {
  for (const s of abertos.splice(0)) await s.fechar();
});

const card = (id: number): Cartao => ({ card_id: id, title: `Card ${id}`, type_id: 3, created_at: '2024-01-01T10:00:00Z', last_modified: '2026-10-30T10:00:00Z', column_id: 2530 });
const cenario = { cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} };
const carga: ModoColeta = { tipo: 'carga_inicial' };

async function montar(pendentes?: string[], banco: OpcoesBanco = {}) {
  const servidor = await subirServidorBm(cenario);
  abertos.push(servidor);
  const bd = bancoFalso(banco);
  const logs: EventoHttp[] = [];
  const cliente = criarClienteHttp(
    { urlBase: servidor.url, apikey: 'chave-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 },
    { dormir: () => Promise.resolve(), log: (e) => logs.push(e) },
  );
  const deps: DepsColeta = {
    cliente, pool: bd.pool, S, quadros: [35], hostBase: 'bm.exemplo.test', agora: () => AGORA,
    etapaReferencia: () => Promise.reject(new ErroReferencia('motivo', 'x', pendentes)),
  };
  return { banco: bd, deps };
}

describe('K-614 QA: chaves pendentes de referencia-motivo em ctl_coleta_falha', () => {
  it('fronteira 64/65: a chave de 64 caracteres entra e a de 65 fica fora, só no resultado', async () => {
    const k64 = 'a'.repeat(64);
    const k65 = 'a'.repeat(65);
    const m = await montar([k64, k65]);
    const r = await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: k64, erro: REF }]);
    expect(r.motivosPendentes).toEqual([k64, k65]);
  });

  it('fora do ASCII visível (acento, espaço, tab, quebra, DEL, vazio) não entra; a válida ao lado entra', async () => {
    const m = await montar(['ref_ção:1', 'a b', 'a\tb', 'a\nb', 'a\u007fb', 'a ', '', 'ref_ok:1']);
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: 'ref_ok:1', erro: REF }]);
  });

  it('só chaves inválidas ou lista vazia: a linha única de id_origem nulo, como antes', async () => {
    const a = await montar(['com espaço', 'b'.repeat(65)]);
    await coletarCards(a.deps, carga);
    expect(a.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: null, erro: REF }]);
    const b = await montar([]);
    await coletarCards(b.deps, carga);
    expect(b.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: null, erro: REF }]);
  });

  it('100 chaves (teto do erro) geram 100 linhas, uma por chave, na ordem', async () => {
    const ks = Array.from({ length: 100 }, (_, i) => `ref_coluna:25|${i}`);
    const m = await montar(ks);
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas.map((f) => f.idOrigem)).toEqual(ks);
  });

  it('a coleta segue parcial como antes: estado, falhas, card gravado, marca e fechamento iguais ao caso sem chaves', async () => {
    const um = await montar(['ref_coluna:25|1', 'ref_coluna:25|2', 'ref_tipo_card:7']);
    const sem = await montar(undefined);
    const r1 = await coletarCards(um.deps, carga);
    const r2 = await coletarCards(sem.deps, carga);
    expect(r1.estado).toBe('parcial');
    expect(r1.estado).toBe(r2.estado);
    expect(r1.falhas).toEqual({ [REF]: 1 });
    expect(r1.falhas).toEqual(r2.falhas);
    expect(um.banco.estado.stg).toHaveLength(1);
    expect(um.banco.estado.marca).toEqual(sem.banco.estado.marca);
    expect(um.banco.estado.fechamentos.map((f) => f.status)).toEqual(sem.banco.estado.fechamentos.map((f) => f.status));
  });
});
