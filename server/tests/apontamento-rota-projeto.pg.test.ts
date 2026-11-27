import { respostaApontamentoSchema } from '@metricas-dspd/contratos';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { atualizarHierarquia } from '../src/modulos/businessmap/apontamento/gravacao.js';
import { NOME_TIPO_PROJETO, QUADRO_PROJETOS } from '../src/modulos/businessmap/referencia.js';
import { novaColeta, poolDe, S, url } from './pg/ctx.js';

// E6.290: a rota da aba lê o que a coleta do K-668 B1 grava (horas fora de projeto com `iniciativa_card_id` NULL e o bit 8). O dado entra pela
// própria `atualizarHierarquia` (não à mão), com cards de faixa própria; nada de pessoa.
const d = describe.skipIf(!url);
const FAIXA = 9_720_000_000;
const id = (n: number): string => String(FAIXA + n);
const AGORA = new Date('2031-02-10T15:00:00Z');
const SHA = (c: string): string => c.repeat(64).slice(0, 64);

d('E6.290: a rota da aba com o dado que a coleta do K-668 B1 grava', () => {
  let dono: pg.Pool, aba: pg.Pool, api: pg.Pool;
  let tipoInserido: string | undefined;
  const cards = [1, 2, 3, 4, 5].map(id);
  const logged: string[] = [];

  beforeAll(async () => {
    dono = poolDe();
    aba = poolDe('dspd_api_apontamento');
    api = poolDe('dspd_api');
    const coleta = await novaColeta(dono, S.bm);
    let tipo = (await dono.query<{ tipo_id: string }>(`SELECT tipo_id FROM ${S.bm}.ref_tipo_card WHERE vigente_ate IS NULL AND nome = $1`, [NOME_TIPO_PROJETO])).rows[0]?.tipo_id;
    if (tipo === undefined) {
      tipo = id(900);
      await dono.query(`INSERT INTO ${S.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', $2, false, NULL)`, [tipo, NOME_TIPO_PROJETO]);
      tipoInserido = tipo;
    }
    const card = async (n: number, pai: number | null, gran: string | null, quadro: string | null, type: string | null, titulo: string) => {
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, granularidade, quadro_id, titulo, coletado_em, atualizado_por_coleta_id) VALUES ($1, $2, $3, $4, $5, now(), $6)`,
        [id(n), pai === null ? null : id(pai), gran, quadro, titulo, coleta]);
      if (type !== null)
        await dono.query(
          `INSERT INTO ${S.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, coletado_em, coleta_id)
           VALUES ($1, NULL, decode($2, 'hex'), $3::jsonb, $4, false, false, now(), $5)`,
          [id(n), SHA(`${n}e`), JSON.stringify({ card_id: n, type_id: type }), quadro, coleta]);
    };
    await card(1, null, 'projeto', QUADRO_PROJETOS, tipo, 'Projeto Real Teste'); // projeto de verdade
    await card(2, 1, 'frente', null, null, 'Frente do projeto');
    await card(3, null, 'projeto', QUADRO_PROJETOS, '777', 'Card de workflow de projeto, outro tipo'); // não é projeto
    await card(4, 3, 'story', null, null, 'Story sob o card que não é projeto');
    await card(5, null, null, null, null, 'Card solto');
    const fato = async (n: number, card: number, data: string) => {
      const lid = id(1000 + n);
      logged.push(lid);
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario,
           registro_sha256, iniciativa_card_id, pessoa_ref, type_id, versoes, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, $3, 3600, 'desenvolvimento', 0, 5, 'dic-teste', decode($4, 'hex'), NULL, NULL, '12', 1, now(), $5)`,
        [lid, id(card), data, SHA('d'), coleta]);
    };
    const dias = ['06', '07', '08', '09', '10', '13', '14', '15', '16', '17', '20', '21', '22', '23', '24', '27', '28', '29', '30', '31'];
    let n = 0;
    for (const dia of dias) for (const c of [2, 4, 5, 1]) await fato(++n, c, `2031-01-${dia}`);
    await dono.query(`INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor) VALUES ('apontamento', now() - interval '1 minute', now(), 'sucesso', 'rota-k668')`);
    const c = await dono.connect();
    try {
      await atualizarHierarquia(c, S, coleta, AGORA);
    } finally {
      c.release();
    }
  });

  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card_raiz WHERE card_id = ANY($1::text[])`, [cards]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [cards]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE versao_coletor = 'rota-k668'`);
    if (tipoInserido !== undefined) {
      const c = await dono.connect();
      try {
        await c.query('BEGIN');
        await c.query(`ALTER TABLE ${S.bm}.ref_tipo_card DISABLE TRIGGER tg_ref_tipo_card_vigencia`);
        await c.query(`DELETE FROM ${S.bm}.ref_tipo_card WHERE tipo_id = $1`, [tipoInserido]);
        await c.query(`ALTER TABLE ${S.bm}.ref_tipo_card ENABLE TRIGGER tg_ref_tipo_card_vigencia`);
        await c.query('COMMIT');
      } catch (e) {
        await c.query('ROLLBACK');
        throw e;
      } finally {
        c.release();
      }
    }
    await Promise.all([dono, aba, api].map((p) => p.end()));
  });

  it('GET /api/apontamento (sem parâmetro e com período) devolve 200 e a resposta válida', async () => {
    for (const q of ['', 'de=2031-01-01&ate=2031-02-28']) {
      const app = await buildApp({ db: api, S, agora: () => AGORA, nivelLog: 'silent', apontamento: { pool: aba, nomesReais: false } });
      try {
        const r = await app.inject({ method: 'GET', url: `/api/apontamento?${q}`, headers: { host: 'localhost:3000' } });
        expect(r.statusCode, r.body.slice(0, 300)).toBe(200);
        const corpo = respostaApontamentoSchema.parse(r.json());
        expect(corpo.opcoes.projetos.map((p) => p.id).sort()).toEqual([id(1), 'sem-projeto'].sort());
      } finally {
        await app.close();
      }
    }
  });
});
