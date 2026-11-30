import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { esforcoNaEntrega } from '@metricas-dspd/metricas/businessmap';
import { lerVersoesDoEsforco } from '../src/modulos/capacidade/repositorio.js';
import { novaColeta, poolDe, S, url } from './pg/ctx.js';

// Pedido 119, K916-R1a (E1.330; P-K916-R1 = b): o papel real `dspd_api_capacidade` lê as versões do Esforço e o T0 de `dim_card_versao` (só card_id, vigente_de, esforco_declarado)
// e a biblioteca escolhe o valor do dia da entrega ou o primeiro lido. O papel não lê `responsaveis` nem outra coluna; o `dspd_api` não lê o Esforço.
const d = describe.skipIf(!url);
const FAIXA = 9_750_000_000;
const CARD_A = String(FAIXA + 1); // versões 2031-05-01 (4h), 2031-05-10 (8h), 2031-05-20 (20h)
const CARD_B = String(FAIXA + 2); // primeira leitura em 2031-05-03 sem valor, depois 12h
const SHA = (c: string): string => c.repeat(64).slice(0, 64);
const ms = (iso: string): number => Date.parse(iso);

d('119 K916-R1a: versões do Esforço pelo papel da aba contra o PostgreSQL', () => {
  let dono: pg.Pool, cap: pg.Pool, api: pg.Pool;
  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    api = poolDe('dspd_api');
    const coleta = await novaColeta(dono, S.bm);
    let n = 0;
    const anterior = new Map<string, string>();
    const versao = async (cardId: string, vigenteDe: string, esforco: number | null): Promise<void> => {
      const sk = (await dono.query<{ stg_sk: string }>(
        `INSERT INTO ${S.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, coletado_em, coleta_id)
         VALUES ($1, $5, decode($2, 'hex'), $3::jsonb, '1', false, false, now(), $4) RETURNING stg_sk`,
        [cardId, SHA(`e${++n}`), JSON.stringify({ card_id: cardId, n }), coleta, anterior.get(cardId) ?? null])).rows[0]!.stg_sk;
      anterior.set(cardId, sk);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card_versao (card_id, vigente_de, stg_card_sk, esforco_declarado, responsaveis, coletado_em, coleta_id) VALUES ($1, $2, $3, $4, '{}', now(), $5)`,
        [cardId, vigenteDe, sk, esforco, coleta]);
    };
    await versao(CARD_A, '2031-05-01T12:00:00Z', 4);
    await versao(CARD_A, '2031-05-10T12:00:00Z', 8);
    await versao(CARD_A, '2031-05-20T12:00:00Z', 20);
    await versao(CARD_B, '2031-05-03T12:00:00Z', null);
    await versao(CARD_B, '2031-05-15T12:00:00Z', 12);
  });
  afterAll(async () => { await Promise.all([dono, cap, api].map((p) => p.end())); });

  it('lê só as versões pedidas e o T0 (menor vigente_de com Esforço, em ms); sem cards devolve só o T0', async () => {
    const { versoes, inicioDaLeitura } = await lerVersoesDoEsforco(cap, S, [CARD_A, CARD_B]);
    expect(inicioDaLeitura).not.toBeNull();
    expect(inicioDaLeitura!).toBeLessThanOrEqual(ms('2031-05-01T12:00:00Z'));
    expect(versoes.map((v) => [v.cardId, v.vigenteDe, v.esforco])).toEqual([
      [CARD_A, ms('2031-05-01T12:00:00Z'), 4], [CARD_A, ms('2031-05-10T12:00:00Z'), 8], [CARD_A, ms('2031-05-20T12:00:00Z'), 20],
      [CARD_B, ms('2031-05-03T12:00:00Z'), null], [CARD_B, ms('2031-05-15T12:00:00Z'), 12],
    ]);
    expect((await lerVersoesDoEsforco(cap, S, [CARD_B])).versoes).toHaveLength(2);
    expect(await lerVersoesDoEsforco(cap, S, [])).toEqual({ versoes: [], inicioDaLeitura });
  });

  it('a biblioteca escolhe a versão do fim do dia da entrega e o nulo vira sem-esforco', async () => {
    const { versoes, inicioDaLeitura } = await lerVersoesDoEsforco(cap, S, [CARD_A, CARD_B]);
    const de = (id: string) => versoes.filter((v) => v.cardId === id);
    expect(esforcoNaEntrega(de(CARD_A), ms('2031-05-12T23:59:59Z'), inicioDaLeitura)).toEqual({ valor: 8, origem: 'dia-da-entrega' });
    expect(esforcoNaEntrega(de(CARD_B), ms('2031-05-05T23:59:59Z'), inicioDaLeitura)).toEqual({ valor: null, origem: 'sem-esforco' });
    expect(esforcoNaEntrega(de(CARD_B), ms('2031-05-16T23:59:59Z'), inicioDaLeitura)).toEqual({ valor: 12, origem: 'dia-da-entrega' });
  });

  it('o papel da aba não lê responsaveis nem outra coluna de dim_card_versao; o dspd_api não lê o Esforço', async () => {
    await expect(cap.query(`SELECT responsaveis FROM ${S.bm}.dim_card_versao LIMIT 1`)).rejects.toThrow(/permission denied/);
    await expect(cap.query(`SELECT titulo FROM ${S.bm}.dim_card_versao LIMIT 1`)).rejects.toThrow(/permission denied/);
    await expect(cap.query(`SELECT * FROM ${S.bm}.dim_card_versao LIMIT 1`)).rejects.toThrow(/permission denied/);
    await expect(api.query(`SELECT esforco_declarado FROM ${S.bm}.dim_card_versao LIMIT 1`)).rejects.toThrow(/permission denied/);
    await expect(api.query(`SELECT esforco_declarado FROM ${S.bm}.dim_card LIMIT 1`)).rejects.toThrow(/permission denied/);
    await expect(cap.query(`SELECT stg_card_sk FROM ${S.bm}.dim_card_versao LIMIT 1`)).rejects.toThrow(/permission denied/);
  });
});
