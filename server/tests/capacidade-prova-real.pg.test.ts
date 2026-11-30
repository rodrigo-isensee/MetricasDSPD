import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { calcularProvaReal } from '@metricas-dspd/metricas/businessmap';
import { LIMITE_PROVA_REAL_SEGUNDOS } from '@metricas-dspd/metricas/core';
import { lerProvaReal } from '../src/modulos/capacidade/repositorio.js';
import { novaColeta, poolDe, S, unico, url } from './pg/ctx.js';

// Pedido 123, E1.317 (GV-B3b): a leitura da prova real da Governança com o papel real `dspd_api_capacidade` (inclui o GRANT de `dim_card.titulo`). P-GV-E: o acumulado é o do projeto
// inteiro (todas as equipes, sem corte inicial, até o fim do mês) e a lista traz os projetos com hora do recorte no mês. Hora excluída, hora depois do fim do mês e hora sem projeto não contam.
const d = describe.skipIf(!url);
const FAIXA = 9_750_000_000;
const MES = '2031-05';
const FIM = `${MES}-31`;
const H = 3600;
const SHA = (c: string): string => c.repeat(64).slice(0, 64);

d('123 E1.317: prova real da Governança contra o PostgreSQL (projeto inteiro, hora excluída fora, título do projeto)', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const alfa = unico('pa');
  const beta = unico('pb');
  const cardsIds: string[] = [];
  const logged: string[] = [];
  let seq = 0;
  const novoId = (): string => String(FAIXA + ++seq);
  let p90: string, pSoBeta: string, pSemTitulo: string;

  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    const coleta = await novaColeta(dono, S.bm);
    const card = async (equipe: string | null, titulo: string | null): Promise<string> => {
      const cid = novoId();
      cardsIds.push(cid);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, eh_subtarefa, equipe, titulo, coletado_em, atualizado_por_coleta_id) VALUES ($1, NULL, false, $2, $3, now(), $4)`,
        [cid, equipe, titulo, coleta]);
      return cid;
    };
    // `segundos` da linha vai de 1 a 86400: horas grandes entram em várias linhas do mesmo dia (a soma é a que vale)
    const hora = async (cardId: string, iniciativa: string | null, data: string, total: number, excluida = false): Promise<void> => {
      for (let resto = total; resto > 0; resto -= 80_000) await linha(cardId, iniciativa, data, Math.min(resto, 80_000), excluida);
    };
    const linha = async (cardId: string, iniciativa: string | null, data: string, segundos: number, excluida: boolean): Promise<void> => {
      const lid = novoId();
      logged.push(lid);
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, subtask_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras,
           versao_dicionario, registro_sha256, iniciativa_card_id, pessoa_ref, type_id, versoes, atualizado_em, atualizado_por_coleta_id, excluido_em)
         VALUES ($1, $2, NULL, NULL, $3, $4, 'desenvolvimento', 0, 5, 'dic-teste', decode($5, 'hex'), $6, NULL, NULL, 1, now(), $7, $8)`,
        [lid, cardId, data, segundos, SHA('f'), iniciativa, coleta, excluida ? new Date() : null]);
    };
    p90 = await card(null, 'Projeto de 90 horas');
    pSoBeta = await card(null, 'Projeto so da beta');
    pSemTitulo = await card(null, null);
    const cardAlfa = await card(alfa, null);
    const cardBeta = await card(beta, null);
    await hora(cardBeta, p90, `${MES.slice(0, 4)}-03-10`, 90 * H); // histórico de outra equipe: conta no acumulado do projeto inteiro
    await hora(cardAlfa, p90, `${MES}-10`, 2 * H); // no mês, da equipe alfa
    await hora(cardAlfa, p90, `${MES}-11`, 20 * H, true); // excluída: não conta
    await hora(cardAlfa, p90, `${MES.slice(0, 4)}-06-01`, 50 * H); // depois do fim do mês: não conta
    await hora(cardAlfa, null, `${MES}-12`, 9 * H); // sem projeto: fora da prova
    await hora(cardBeta, pSoBeta, `${MES}-13`, 1 * H); // projeto só com hora da beta no mês
    await hora(cardAlfa, pSemTitulo, `${MES}-14`, 1 * H); // projeto sem título no card
  });

  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [cardsIds]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  it('projeto com 90 h no histórico e 2 h no mês: acumulado 92 h (sem a hora excluída nem a posterior) e sai abaixo do limite', async () => {
    const linhas = await lerProvaReal(cap, S, FIM, [alfa]);
    const p = linhas.find((l) => l.cardId === p90);
    expect(p).toEqual({ cardId: p90, titulo: 'Projeto de 90 horas', segundosMes: 2 * H, segundosAcumulados: 92 * H });
    const prova = calcularProvaReal(linhas.map((l) => ({ cardId: l.cardId, segundosMes: l.segundosMes, segundosAcumulados: l.segundosAcumulados })), LIMITE_PROVA_REAL_SEGUNDOS);
    expect(prova.projetos.find((x) => x.cardId === p90)?.abaixoDoLimite).toBe(true);
  });

  it('recorte de equipe: só os projetos com hora da equipe no mês; o acumulado segue o do projeto inteiro; sem recorte entram todos', async () => {
    const daAlfa = await lerProvaReal(cap, S, FIM, [alfa]);
    expect(daAlfa.map((l) => l.cardId).sort()).toEqual([p90, pSemTitulo].sort());
    expect(daAlfa.find((l) => l.cardId === pSemTitulo)).toEqual({ cardId: pSemTitulo, titulo: null, segundosMes: 1 * H, segundosAcumulados: 1 * H });
    const daBeta = await lerProvaReal(cap, S, FIM, [beta]);
    expect(daBeta).toEqual([{ cardId: pSoBeta, titulo: 'Projeto so da beta', segundosMes: 1 * H, segundosAcumulados: 1 * H }]);
    const todos = await lerProvaReal(cap, S, FIM, null);
    expect(todos.filter((l) => [p90, pSoBeta, pSemTitulo].includes(l.cardId))).toHaveLength(3);
    expect(todos.find((l) => l.cardId === p90)).toMatchObject({ segundosMes: 2 * H, segundosAcumulados: 92 * H });
  });

  it('equipes vazio: nada passa; mês sem hora do projeto: fora', async () => {
    expect(await lerProvaReal(cap, S, FIM, [])).toEqual([]);
    expect((await lerProvaReal(cap, S, `${MES.slice(0, 4)}-04-30`, [alfa])).filter((l) => l.cardId === p90)).toEqual([]);
  });

  it('EXPLAIN da consulta (para o relatório; só confere que o plano sai com o papel do dono)', async () => {
    let texto = '';
    let valores: readonly unknown[] = [];
    await lerProvaReal({ query: ((t: string, v: unknown[]) => { texto = t; valores = v; return cap.query(t, v); }) as never }, S, FIM, [alfa]);
    const plano = await dono.query<{ 'QUERY PLAN': string }>(`EXPLAIN (ANALYZE, BUFFERS) ${texto}`, [...valores]);
    const linhas = plano.rows.map((r) => r['QUERY PLAN']);
    console.info(`EXPLAIN lerProvaReal\n${linhas.join('\n')}`);
    expect(linhas.length).toBeGreaterThan(0);
  });
});
