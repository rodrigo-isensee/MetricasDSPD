import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { projetarBusinessMap } from '../src/modulos/businessmap/projetor.js';
import { gravarStgCard } from '../src/modulos/businessmap/staging.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';

// Pedido 110 (L7, Q-12 do dono, 2026-11-20): `fato_vinculo` pela projeção, contra PostgreSQL real.
const d = describe.skipIf(!url);
const Q = '9401';
const Q_OUTRO = '9402';
const H = (h: number): Date => new Date(Date.UTC(2026, 10, 1, h));

d('L7: o projetor deriva o vínculo predecessor do staging, sem recoleta', () => {
  const prefixo = prefixoDeTeste();
  const E = montarEsquemas(prefixo);
  let dono: pg.Pool, coletor: pg.Pool, api: pg.Pool, coleta = 0, seq = 0;
  const projetar = () => projetarBusinessMap({ pool: coletor, S: E, agora: () => new Date() });
  const novoId = (): string => String(940_000_000 + ++seq);
  const versao = (id: string, h: number, linked: { card_id: number; link_type: string }[] | undefined, quadro = Q) =>
    gravarStgCard(coletor, {
      idOrigem: id, card: { card_id: Number(id), board_id: Number(quadro), created_at: '2026-03-01T10:00:00Z', title: 'TITULO-DO-CARD', ...(linked === undefined ? {} : { linked_cards: linked }) },
      dominios: new Map(), coletaId: coleta, agora: H(h), quadroId: quadro, arquivado: false, excluidoDetectado: false,
    }, E);
  const linhas = async (card: string) => (await dono.query(
    `SELECT card_relacionado_id, tipo_vinculo, quadro_relacionado_id, outro_quadro, criado_em, removido_em, anterior_a_coleta FROM ${E.bm}.fato_vinculo WHERE card_id = $1 ORDER BY card_relacionado_id, criado_em`, [card])).rows;
  const pred = (id: string) => ({ card_id: Number(id), link_type: 'predecessor' });

  beforeAll(async () => {
    await migrar(url!, { prefixo });
    dono = poolDe();
    coletor = criarPool(urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), { max: 2 });
    api = criarPool(urlDoPapel(url!, 'dspd_api', process.env.DSPD_PWD_API ?? 'api_dev'), { max: 2 });
    coleta = Number((await dono.query<{ coleta_id: string }>(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('reconciliacao', now(), 'em_andamento', 'teste') RETURNING coleta_id`)).rows[0]!.coleta_id);
  });
  afterAll(async () => {
    await coletor.end();
    await api.end();
    for (const s of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await dono.end();
  });

  it('vínculo já presente na primeira versão é anterior à coleta; o visto depois não; outro_quadro só com os dois quadros conhecidos', async () => {
    const [card, mesmo, outro, ausente, tardio] = [novoId(), novoId(), novoId(), novoId(), novoId()];
    await versao(mesmo, 9, undefined, Q);
    await versao(outro, 9, undefined, Q_OUTRO);
    await versao(tardio, 9, undefined, Q_OUTRO);
    await versao(card, 9, [pred(mesmo), pred(outro), pred(ausente)]);
    await versao(card, 12, [pred(mesmo), pred(outro), pred(ausente), pred(tardio)]);
    await projetar();
    const l = await linhas(card);
    expect(l.map((x) => [x.card_relacionado_id, x.tipo_vinculo, x.quadro_relacionado_id, x.outro_quadro, x.anterior_a_coleta, x.criado_em, x.removido_em])).toEqual([
      [mesmo, 'predecessor', Q, false, true, H(9), null],
      [outro, 'predecessor', Q_OUTRO, true, true, H(9), null],
      [ausente, 'predecessor', null, null, true, H(9), null],
      [tardio, 'predecessor', Q_OUTRO, true, false, H(12), null],
    ].sort((a, b) => String(a[0]).localeCompare(String(b[0]))));
  });

  it('reprojetar não duplica; pai, filho e relativo não entram; sem título nem pessoa na tabela', async () => {
    const [card, pai, rel] = [novoId(), novoId(), novoId()];
    await versao(card, 9, [pred(rel), { card_id: Number(pai), link_type: 'parent' }, { card_id: Number(rel), link_type: 'relative' }]);
    const a = await projetar();
    const b = await projetar();
    expect(await linhas(card)).toHaveLength(1);
    expect(b.vinculos.inseridos).toBe(0);
    expect(a.vinculos.lidos).toBeGreaterThanOrEqual(1);
    const colunas = (await dono.query<{ c: string }>(`SELECT column_name AS c FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'fato_vinculo'`, [E.bm])).rows.map((x) => x.c);
    expect(colunas.filter((c) => /titulo|title|nome|usuario|email|responsavel|pessoa|texto|comentario/.test(c))).toEqual([]);
    expect((await dono.query(`SELECT count(*) AS n FROM ${E.bm}.fato_vinculo x WHERE x::text LIKE '%TITULO-DO-CARD%'`)).rows[0].n).toBe('0');
  });

  it('removido depois da primeira coleta ganha removido_em na mesma linha; removido e recriado vira linha nova; removido antes da primeira coleta é invisível', async () => {
    const [card, rel, fantasma] = [novoId(), novoId(), novoId()];
    await versao(card, 9, [pred(rel)]);
    await projetar();
    await versao(card, 12, []);
    await projetar();
    expect((await linhas(card)).map((x) => [x.criado_em, x.removido_em, x.anterior_a_coleta])).toEqual([[H(9), H(12), true]]);
    await versao(card, 15, [pred(rel)]);
    await projetar();
    await projetar();
    expect((await linhas(card)).map((x) => [x.criado_em, x.removido_em, x.anterior_a_coleta])).toEqual([[H(9), H(12), true], [H(15), null, false]]);
    // nasce sem o vínculo e nunca o teve no staging: nada a mostrar
    await versao(fantasma, 9, []);
    await projetar();
    expect(await linhas(fantasma)).toEqual([]);
  });

  it('o relacionado que só chega depois à base completa o quadro do vínculo existente, sem mudar criado_em', async () => {
    const [card, rel] = [novoId(), novoId()];
    await versao(card, 9, [pred(rel)]);
    await projetar();
    expect((await linhas(card))[0]).toMatchObject({ quadro_relacionado_id: null, outro_quadro: null });
    await versao(rel, 12, undefined, Q_OUTRO);
    await projetar();
    expect((await linhas(card)).map((x) => [x.quadro_relacionado_id, x.outro_quadro, x.criado_em])).toEqual([[Q_OUTRO, true, H(9)]]);
  });

  it('GRANT por nome: a API só lê, o coletor escreve; a API não escreve nem apaga', async () => {
    expect((await api.query(`SELECT count(*) AS n FROM ${E.bm}.fato_vinculo`)).rows[0].n).not.toBeUndefined();
    await expect(api.query(`INSERT INTO ${E.bm}.fato_vinculo (card_id, card_relacionado_id, tipo_vinculo, criado_em, anterior_a_coleta, coletado_em, atualizado_por_coleta_id) VALUES ('1', '2', 'predecessor', now(), false, now(), 1)`)).rejects.toThrow();
    await expect(api.query(`UPDATE ${E.bm}.fato_vinculo SET removido_em = now()`)).rejects.toThrow();
    await expect(api.query(`DELETE FROM ${E.bm}.fato_vinculo`)).rejects.toThrow();
    await expect(dono.query(`INSERT INTO ${E.bm}.fato_vinculo (card_id, card_relacionado_id, tipo_vinculo, criado_em, anterior_a_coleta, coletado_em, atualizado_por_coleta_id) VALUES ('1', '2', 'sucessor', now(), false, now(), 1)`)).rejects.toThrow();
  });
});
