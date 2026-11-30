import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerCategorias, type RegraCategoria } from '../src/modulos/businessmap/apontamento/categorias.js';
import { classificarLinhas } from '../src/modulos/capacidade/montagem.js';
import { lerHorasPorMes } from '../src/modulos/capacidade/repositorio.js';
import { novaColeta, poolDe, S, unico, url } from './pg/ctx.js';

// Pedido 119, E1.184 (volta da BK1b, A1 e A2): a leitura da capacidade com o papel real `dspd_api_capacidade` e o dado como a coleta o grava, passando pela montagem com as regras
// do arquivo do repositório (JSON v3). A1 (aceite 2): a hora de subtarefa de Gestão vira administrativo pelo `type_id` do fato, que a coleta grava com o tipo do card pai.
// A2 (aceite 8): com filtro de equipe, a hora direto no card Sprint entra se a Sprint está no `dim_card` com equipe; sem equipe ela some do filtro (o caso é do arquiteto).
const d = describe.skipIf(!url);
const FAIXA = 9_730_000_000;
const MES = '2031-03';
const DE = `${MES}-01`;
const ATE = `${MES}-31`;
const SHA = (c: string): string => c.repeat(64).slice(0, 64);

d('119 E1.184: horas por mês, tipo e equipe contra o PostgreSQL (aceites 2 e 8 da BK1b)', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const ids: string[] = [];
  const proprio = unico('eq');
  const alfa = `${proprio}-alfa`;
  const beta = `${proprio}-beta`;
  const tiposInseridos: string[] = [];
  let regras: readonly RegraCategoria[];
  const tipo: Record<string, string> = {};
  const cardsIds: string[] = [];
  const logged: string[] = [];
  let seq = 0;
  const novoId = (): string => { const v = String(FAIXA + ++seq); ids.push(v); return v; };

  const garantirTipo = async (nome: string, ehItem: boolean): Promise<string> => {
    const ja = (await dono.query<{ tipo_id: string }>(`SELECT tipo_id FROM ${S.bm}.ref_tipo_card WHERE vigente_ate IS NULL AND nome = $1`, [nome])).rows;
    if (ja.length === 1) return ja[0]!.tipo_id;
    const novo = novoId();
    await dono.query(`INSERT INTO ${S.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', $2, $3, $4)`, [novo, nome, ehItem, ehItem ? 'produto' : null]);
    tiposInseridos.push(novo);
    return novo;
  };

  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    regras = lerCategorias().arquivo.regras.map((r) => ({ ...r }));
    const coleta = await novaColeta(dono, S.bm);
    tipo.gestao = await garantirTipo('Gestão', false);
    tipo.sprint = await garantirTipo('Sprint', false);
    tipo.story = await garantirTipo('Story', true);
    const card = async (equipe: string | null, pai: string | null, ehSubtarefa: boolean): Promise<string> => {
      const cid = novoId();
      cardsIds.push(cid);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, eh_subtarefa, equipe, coletado_em, atualizado_por_coleta_id) VALUES ($1, $2, $3, $4, now(), $5)`,
        [cid, pai, ehSubtarefa, equipe, coleta]);
      return cid;
    };
    const hora = async (cardId: string, pai: string | null, subtarefa: boolean, typeId: string, data: string, segundos: number): Promise<void> => {
      const lid = novoId();
      logged.push(lid);
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, subtask_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras,
           versao_dicionario, registro_sha256, iniciativa_card_id, pessoa_ref, type_id, versoes, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, $3, $4, $5, $6, 'desenvolvimento', 0, 5, 'dic-teste', decode($7, 'hex'), NULL, NULL, $8, 1, now(), $9)`,
        [lid, cardId, pai, subtarefa ? novoId() : null, data, segundos, SHA('d'), typeId, coleta]);
    };
    const gestaoAlfa = await card(alfa, null, false);
    const tarefaDaGestao = await card(alfa, gestaoAlfa, true); // subtarefa de Gestão: o alvo da hora é o pai
    const sprintAlfa = await card(alfa, null, false);
    const storyFilha = await card(alfa, sprintAlfa, false);
    const sprintSemEquipe = await card(null, null, false);
    const gestaoBeta = await card(beta, null, false);
    await hora(tarefaDaGestao, gestaoAlfa, true, tipo.gestao!, `${MES}-03`, 3600); // A1: a coleta grava o tipo do pai (Gestão) no fato da subtarefa
    await hora(sprintAlfa, null, false, tipo.sprint!, `${MES}-04`, 7200); // A2: direto no card Sprint, que está com equipe
    await hora(storyFilha, sprintAlfa, false, tipo.story!, `${MES}-05`, 1800); // story filha da Sprint: não é administrativo
    await hora(sprintSemEquipe, null, false, tipo.sprint!, `${MES}-06`, 900); // Sprint sem equipe no dim_card
    await hora(gestaoBeta, null, false, tipo.gestao!, `${MES}-07`, 600); // Gestão de outra equipe
  });

  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [cardsIds]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    if (tiposInseridos.length > 0) {
      const c = await dono.connect();
      try {
        await c.query('BEGIN');
        await c.query(`ALTER TABLE ${S.bm}.ref_tipo_card DISABLE TRIGGER tg_ref_tipo_card_vigencia`);
        await c.query(`DELETE FROM ${S.bm}.ref_tipo_card WHERE tipo_id = ANY($1::text[])`, [tiposInseridos]);
        await c.query(`ALTER TABLE ${S.bm}.ref_tipo_card ENABLE TRIGGER tg_ref_tipo_card_vigencia`);
        await c.query('COMMIT');
      } catch (e) {
        await c.query('ROLLBACK');
        throw e;
      } finally {
        c.release();
      }
    }
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  const porCategoria = async (equipes: readonly string[] | null): Promise<Record<string, number>> => {
    const brutas = await lerHorasPorMes(cap, S, DE, ATE, equipes);
    const soma: Record<string, number> = {};
    for (const l of classificarLinhas(brutas, regras)) soma[l.categoria] = (soma[l.categoria] ?? 0) + l.segundos;
    return soma;
  };

  it('A1 (aceite 2): a hora da subtarefa de Gestão passa pela montagem e dá administrativo; a story filha da Sprint não', async () => {
    const brutas = await lerHorasPorMes(cap, S, DE, ATE, [alfa]);
    expect(brutas.find((l) => l.segundos === 3600)).toMatchObject({ tipoNome: 'Gestão', tipo: null });
    const soma = await porCategoria([alfa]);
    expect(soma['administrativo']).toBe(3600 + 7200);
    expect(soma['nao-classificado']).toBe(1800);
  });

  it('A2 (aceite 8): com filtro de equipe, a hora direto no card Sprint com equipe entra; a Sprint sem equipe só aparece sem filtro', async () => {
    expect((await porCategoria([alfa]))['administrativo']).toBe(3600 + 7200);
    expect((await porCategoria([beta]))['administrativo']).toBe(600);
    expect((await porCategoria([alfa, beta]))['administrativo']).toBe(3600 + 7200 + 600);
    // sem filtro (total do departamento) a Sprint sem equipe entra (as linhas do mesmo mês e tipo se somam); com filtro ela some: é a lacuna que vai ao arquiteto (desenho, riscos)
    const somaSprint = (ls: Awaited<ReturnType<typeof lerHorasPorMes>>): number => ls.filter((l) => l.tipoNome === 'Sprint').reduce((t, l) => t + l.segundos, 0);
    expect(somaSprint(await lerHorasPorMes(cap, S, DE, ATE, null))).toBe(7200 + 900);
    expect(somaSprint(await lerHorasPorMes(cap, S, DE, ATE, [alfa, beta]))).toBe(7200);
  });
});
