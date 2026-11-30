import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerCategorias, type RegraCategoria } from '../src/modulos/businessmap/apontamento/categorias.js';
import { classificarLinhas, contasEPrincipais } from '../src/modulos/capacidade/montagem.js';
import { lerContasDaMesmaPessoa, lerHorasDaGovernanca, lerHorasDasEntregas, lerHorasPorMes, lerPessoasDaLista } from '../src/modulos/capacidade/repositorio.js';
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

// Pedido 123, E1.212 (volta da Finalidade, A4): a Finalidade herdada (Q-E = a) pelas duas leituras contra o PostgreSQL com o papel real: a do card, a do pai, a do avô, card sem pai,
// ciclo A->B->A (termina em null) e cadeia acima do teto de 20 níveis (null). A Governança tem de dar a mesma Finalidade e trazer a iniciativa.
const FAIXA2 = 9_740_000_000;
const MES2 = '2031-04';
const DE2 = `${MES2}-01`;
const ATE2 = `${MES2}-30`;
const INICIATIVA = '9740999999';

d('123 E1.212: Finalidade herdada na leitura de horas e na Governança contra o PostgreSQL', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const eq = unico('fin');
  const cardsIds: string[] = [];
  const logged: string[] = [];
  const horaDe: Record<string, number> = {};
  let seq = 0;
  const novoId = (): string => String(FAIXA2 + ++seq);

  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    const coleta = await novaColeta(dono, S.bm);
    const card = async (pai: string | null, fin: string | null): Promise<string> => {
      const cid = novoId();
      cardsIds.push(cid);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, eh_subtarefa, equipe, finalidade_principal, coletado_em, atualizado_por_coleta_id) VALUES ($1, $2, false, $3, $4, now(), $5)`,
        [cid, pai, eq, fin, coleta]);
      return cid;
    };
    // cada card recebe uma hora de segundos distintos (a chave para achar a linha no resultado)
    let dia = 0;
    const hora = async (nome: string, cardId: string, segundos: number): Promise<void> => {
      const lid = novoId();
      logged.push(lid);
      horaDe[nome] = segundos;
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, subtask_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras,
           versao_dicionario, registro_sha256, iniciativa_card_id, pessoa_ref, type_id, versoes, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, NULL, NULL, $3, $4, 'desenvolvimento', 0, 5, 'dic-teste', decode($5, 'hex'), $6, NULL, NULL, 1, now(), $7)`,
        [lid, cardId, `${MES2}-${String(++dia).padStart(2, '0')}`, segundos, SHA('e'), INICIATIVA, coleta]);
    };
    const avo = await card(null, 'Finalidade-Avo');
    const pai = await card(avo, null);
    const filho = await card(pai, null);
    const proprio = await card(pai, 'Finalidade-Propria');
    const semPai = await card(null, null);
    const a = await card(null, null);
    const b = await card(a, null);
    await dono.query(`UPDATE ${S.bm}.dim_card SET card_pai = $1 WHERE card_id = $2`, [b, a]); // ciclo A -> B -> A, sem Finalidade
    const raiz = await card(null, 'Finalidade-Raiz');
    const cadeia: string[] = [raiz];
    for (let i = 1; i <= 21; i++) cadeia.push(await card(cadeia[i - 1]!, null)); // cadeia[i] está i níveis abaixo da raiz
    await hora('proprio', proprio, 101);
    await hora('filho-do-pai', filho, 102); // pai sem Finalidade: sobe até o avô
    await hora('pai', pai, 103);
    await hora('semPai', semPai, 104);
    await hora('ciclo', a, 105);
    await hora('nivel20', cadeia[20]!, 106); // 20 níveis acima: dentro do teto
    await hora('nivel21', cadeia[21]!, 107); // 21 níveis acima: fora do teto
  });

  afterAll(async () => {
    await dono.query(`UPDATE ${S.bm}.dim_card SET card_pai = NULL WHERE card_id = ANY($1::text[])`, [cardsIds]);
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [cardsIds]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  // o agrupamento soma as horas com a mesma Finalidade (mesmo mês, tipo e objetivo): a prova é a soma por Finalidade, que só fecha se cada card herdou a certa
  const somaEsperada = (): Map<string | null, number> => {
    const m = new Map<string | null, number>();
    for (const [nome, segundos] of Object.entries(horaDe)) m.set(esperado[nome]!, (m.get(esperado[nome]!) ?? 0) + segundos);
    return m;
  };
  const esperado: Record<string, string | null> = {
    proprio: 'Finalidade-Propria', 'filho-do-pai': 'Finalidade-Avo', pai: 'Finalidade-Avo', semPai: null, ciclo: null, nivel20: 'Finalidade-Raiz', nivel21: null,
  };
  const somaPorFinalidade = (ls: readonly { finalidade: string | null; segundos: number; apontamentos: number }[]): { soma: Map<string | null, number>; apontamentos: number } => {
    const soma = new Map<string | null, number>();
    let apontamentos = 0;
    for (const l of ls) { soma.set(l.finalidade, (soma.get(l.finalidade) ?? 0) + l.segundos); apontamentos += l.apontamentos; }
    return { soma, apontamentos };
  };

  it('lerHorasPorMes: a Finalidade vem do card, do pai ou do avô; sem pai, em ciclo ou acima de 20 níveis é null', async () => {
    const { soma, apontamentos } = somaPorFinalidade(await lerHorasPorMes(cap, S, DE2, ATE2, [eq]));
    expect(soma).toEqual(somaEsperada());
    expect(apontamentos).toBe(Object.keys(horaDe).length);
  });

  it('lerHorasDaGovernanca: a mesma Finalidade herdada, com a iniciativa no agrupamento', async () => {
    const linhas = await lerHorasDaGovernanca(cap, S, DE2, ATE2, [eq]);
    const { soma, apontamentos } = somaPorFinalidade(linhas);
    expect(soma).toEqual(somaEsperada());
    expect(apontamentos).toBe(Object.keys(horaDe).length);
    expect(linhas.every((l) => l.iniciativaCardId === INICIATIVA)).toBe(true);
  });
});

// Pedido 123, E1.302 (A1 do review do CPE-2): a soma de `lerHorasDasEntregas` contra o PostgreSQL com o papel real. Horas em dois meses, hora depois do dia da entrega (fora),
// hora de subtarefa (soma no card da story), hora excluída (fora) e story sem hora (não aparece, P-CPE1 = 1a).
const FAIXA3 = 9_750_000_000;

d('123 E1.302: horas das entregas (custo por entrega) contra o PostgreSQL', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const eq = unico('cpe');
  const cardsIds: string[] = [];
  const logged: string[] = [];
  let seq = 0;
  const novoId = (): string => String(FAIXA3 + ++seq);
  const st: Record<string, string> = {};

  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    const coleta = await novaColeta(dono, S.bm);
    const card = async (pai: string | null, ehSubtarefa: boolean): Promise<string> => {
      const cid = novoId();
      cardsIds.push(cid);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, eh_subtarefa, equipe, coletado_em, atualizado_por_coleta_id) VALUES ($1, $2, $3, $4, now(), $5)`,
        [cid, pai, ehSubtarefa, eq, coleta]);
      return cid;
    };
    const hora = async (cardId: string, pai: string | null, subtarefa: boolean, data: string, segundos: number, excluida = false): Promise<void> => {
      const lid = novoId();
      logged.push(lid);
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, subtask_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras,
           versao_dicionario, registro_sha256, iniciativa_card_id, pessoa_ref, type_id, excluido_em, versoes, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, $3, $4, $5, $6, 'desenvolvimento', 0, 5, 'dic-teste', decode($7, 'hex'), NULL, NULL, NULL, $8, 1, now(), $9)`,
        [lid, cardId, pai, subtarefa ? novoId() : null, data, segundos, SHA('f'), excluida ? new Date() : null, coleta]);
    };
    st.completa = await card(null, false);
    const subtarefa = await card(st.completa, true);
    st.depois = await card(null, false);
    st.excluida = await card(null, false);
    st.semHora = await card(null, false);
    await hora(st.completa, null, false, '2031-05-10', 3600); // mês antes do da entrega
    await hora(st.completa, null, false, '2031-06-05', 1800); // mês da entrega
    await hora(subtarefa, st.completa, true, '2031-06-10', 600); // a subtarefa segue o card dela
    await hora(st.completa, null, false, '2031-07-02', 9999); // depois do dia da entrega: fora
    await hora(st.completa, null, false, '2031-06-12', 7777, true); // excluída: fora
    await hora(st.depois, null, false, '2031-06-10', 1000);
    await hora(st.depois, null, false, '2031-06-20', 5000); // depois da entrega (15/06): fora
    await hora(st.excluida, null, false, '2031-06-10', 4000, true);
  });

  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [[...cardsIds].reverse()]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  it('soma todas as horas ativas do card e das subtarefas até o dia da entrega; excluída, posterior e story sem hora ficam de fora', async () => {
    const r = await lerHorasDasEntregas(cap, S, [
      { cardId: st.completa!, ate: '2031-06-30' },
      { cardId: st.depois!, ate: '2031-06-15' },
      { cardId: st.excluida!, ate: '2031-06-30' },
      { cardId: st.semHora!, ate: '2031-06-30' },
    ]);
    expect(r.get(st.completa!)).toBe(3600 + 1800 + 600);
    expect(r.get(st.depois!)).toBe(1000);
    expect(r.has(st.excluida!)).toBe(false);
    expect(r.has(st.semHora!)).toBe(false);
  });
});

// Pedido 123, E1.302 (A2 do review e A1 do QA do CPE1-PE1): a ligação pessoa-equipe da PE-1 contra o PostgreSQL com o papel real. Pessoa da lista do RH com hora só meses antes
// aparece (a rota a mostra com zero); quem está fora da lista do RH, quem só apontou em outra equipe, quem só tem hora excluída e quem tem vigência fora do período não aparecem.
const FAIXA4 = 9_760_000_000;

d('123 E1.302: pessoas da lista do RH ligadas à equipe (PE-1) contra o PostgreSQL', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const eq = unico('pe1');
  const outra = unico('pe1o');
  const cardsIds: string[] = [];
  const logged: string[] = [];
  const respIds: string[] = [];
  const refs: Record<string, string> = {};
  let seq = 0;
  const novoId = (): string => String(FAIXA4 + ++seq);

  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    const coleta = await novaColeta(dono, S.bm);
    const card = async (equipe: string): Promise<string> => {
      const cid = novoId();
      cardsIds.push(cid);
      await dono.query(
        `INSERT INTO ${S.bm}.dim_card (card_id, card_pai, eh_subtarefa, equipe, coletado_em, atualizado_por_coleta_id) VALUES ($1, NULL, false, $2, now(), $3)`,
        [cid, equipe, coleta]);
      return cid;
    };
    const pessoa = async (nome: string, rh: { de: string; ate: string | null } | null): Promise<void> => {
      const rid = novoId();
      respIds.push(rid);
      refs[nome] = (await dono.query<{ pessoa_ref: string }>(
        `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'Pessoa Ficticia', now()) RETURNING pessoa_ref`, [rid])).rows[0]!.pessoa_ref;
      if (rh !== null) {
        await dono.query(
          `INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, vigente_ate, incluido_por_versao_id) VALUES ($1, '1234', $2, $3, 1)`,
          [refs[nome], rh.de, rh.ate]);
      }
    };
    const hora = async (nome: string, cardId: string, data: string, excluida = false): Promise<void> => {
      const lid = novoId();
      logged.push(lid);
      await dono.query(
        `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, parent_card_id, subtask_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras,
           versao_dicionario, registro_sha256, iniciativa_card_id, pessoa_ref, type_id, excluido_em, versoes, atualizado_em, atualizado_por_coleta_id)
         VALUES ($1, $2, NULL, NULL, $3, 3600, 'desenvolvimento', 0, 5, 'dic-teste', decode($4, 'hex'), NULL, $5, NULL, $6, 1, now(), $7)`,
        [lid, cardId, data, SHA('a'), refs[nome], excluida ? new Date() : null, coleta]);
    };
    const cardEq = await card(eq);
    const cardOutra = await card(outra);
    await pessoa('mesesAntes', { de: '2020-01-01', ate: null });
    await pessoa('foraDoRh', null);
    await pessoa('outraEquipe', { de: '2020-01-01', ate: null });
    await pessoa('excluida', { de: '2020-01-01', ate: null });
    await pessoa('vigenciaEncerrada', { de: '2020-01-01', ate: '2031-01-31' });
    await hora('mesesAntes', cardEq, '2031-02-10'); // meses antes do período, sem hora no período
    await hora('foraDoRh', cardEq, '2031-07-10'); // apontou na equipe, mas não está na lista do RH
    await hora('outraEquipe', cardOutra, '2031-07-10');
    await hora('excluida', cardEq, '2031-07-10', true);
    await hora('vigenciaEncerrada', cardEq, '2031-01-10');
  });

  afterAll(async () => {
    const todas = Object.values(refs);
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[])`, [todas]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [respIds]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [cardsIds]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  it('com equipe: só a pessoa da lista do RH com hora ativa na equipe, mesmo meses antes do período; fora da lista, outra equipe, hora excluída e vigência encerrada não entram', async () => {
    expect(await lerPessoasDaLista(cap, S, '2031-07-01', '2031-07-31', [eq])).toEqual([refs.mesesAntes]);
  });

  it('sem equipe: toda a lista do RH com vigência no período, sem quem está fora da lista nem quem encerrou a vigência', async () => {
    const r = await lerPessoasDaLista(cap, S, '2031-07-01', '2031-07-31', null);
    expect(r).toEqual(expect.arrayContaining([refs.mesesAntes, refs.outraEquipe, refs.excluida]));
    expect(r).not.toContain(refs.foraDoRh);
    expect(r).not.toContain(refs.vigenciaEncerrada);
  });
});

// Pedido 123, RH-CONTAS, B3b (E1.326, O-B3c): a leitura do grupo devolve as contas, e o filtro de equipe com só a conta antiga ligada traz a pessoa uma vez.
describe('lerContasDaMesmaPessoa (B3b)', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const eq = unico('grp');
  const ids = ['9790000011', '9790000012', '9790000013'];
  const ref: string[] = [];
  const card = String(9_790_000_001);
  const lid = String(9_790_000_002);
  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    const coleta = await novaColeta(dono, S.bm);
    for (const id of ids) {
      ref.push((await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'PESSOA-FICTICIA-B3B', now()) RETURNING pessoa_ref`, [id])).rows[0]!.pessoa_ref);
    }
    await dono.query(`INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) SELECT unnest($1::bigint[]), '1234', '2020-01-01', 1`, [ref]);
    // ref[0] principal, ref[1] antiga, ref[2] outra; só a antiga apontou em card da equipe
    for (const r of ref) await dono.query(`INSERT INTO ${S.bm}.ref_pessoa_grupo (pessoa_ref, pessoa_ref_principal, vigente_de, incluido_por_versao_id) VALUES ($1, $2, '2031-05-01', 1)`, [r, ref[0]]);
    await dono.query(`INSERT INTO ${S.bm}.dim_card (card_id, eh_subtarefa, equipe, coletado_em, atualizado_por_coleta_id) VALUES ($1, false, $2, now(), $3)`, [card, eq, coleta]);
    await dono.query(
      `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario, registro_sha256, pessoa_ref, versoes, atualizado_em, atualizado_por_coleta_id)
       VALUES ($1, $2, '2031-05-05', 600, 'desenvolvimento', 0, 5, 'dic-teste', decode($3, 'hex'), $4, 1, now(), $5)`,
      [lid, card, 'e'.repeat(64), ref[1], coleta]);
  });
  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = $1`, [lid]);
    await dono.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = $1`, [card]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_grupo WHERE pessoa_ref = ANY($1::bigint[])`, [ref]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[])`, [ref]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [ids]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE tarefa = 'apontamento' AND versao_coletor = 'teste'`);
    await Promise.all([dono, cap].map((p) => p.end()));
  });

  it('a leitura do grupo devolve as contas, a principal para ela mesma; fora da vigência ou sem pedido, vazio', async () => {
    const m = await lerContasDaMesmaPessoa(cap, S, [ref[1]!], '2031-05-01', '2031-05-31');
    expect(new Map([...m].filter(([c]) => ref.includes(c)))).toEqual(new Map(ref.map((r) => [r, ref[0]!])));
    expect((await lerContasDaMesmaPessoa(cap, S, [ref[1]!], '2031-04-01', '2031-04-30')).size).toBe(0);
    expect((await lerContasDaMesmaPessoa(cap, S, [], '2031-05-01', '2031-05-31')).size).toBe(0);
  });
  it('o filtro de equipe com só a conta antiga ligada traz a pessoa uma vez', async () => {
    const lista = await lerPessoasDaLista(cap, S, '2031-05-01', '2031-05-31', [eq]);
    expect(lista).toEqual([ref[1]]);
    const { principais } = contasEPrincipais(lista, await lerContasDaMesmaPessoa(cap, S, lista, '2031-05-01', '2031-05-31'));
    expect(principais).toEqual([ref[0]]);
  });
});

// Pedido 123, RH-CONTAS, B3b (E1.341, A2 do QA e A1 do review): conta em dois grupos vigentes na janela vale o de `vigente_de` maior, mesmo com só o grupo antigo pedido;
// principal que é conta de grupo mais novo segue a principal do grupo novo.
describe('lerContasDaMesmaPessoa: conta em dois grupos (E1.341)', () => {
  let dono: pg.Pool, cap: pg.Pool;
  const ids = ['9790000021', '9790000022', '9790000023', '9790000024'];
  const ref: string[] = [];
  const grupo = (conta: string, principal: string, de: string, ate: string | null) =>
    dono.query(`INSERT INTO ${S.bm}.ref_pessoa_grupo (pessoa_ref, pessoa_ref_principal, vigente_de, vigente_ate, incluido_por_versao_id) VALUES ($1, $2, $3, $4, 1)`, [conta, principal, de, ate]);
  beforeAll(async () => {
    dono = poolDe();
    cap = poolDe('dspd_api_capacidade');
    for (const id of ids) {
      ref.push((await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'PESSOA-FICTICIA-E1341', now()) RETURNING pessoa_ref`, [id])).rows[0]!.pessoa_ref);
    }
    const [p, x, q, c] = ref as [string, string, string, string];
    // junho: grupo antigo (principal p: p, x, c) até 09/06 e grupo novo (principal q: q, c) desde 10/06; a conta c está nos dois na janela
    for (const [conta, principal] of [[p, p], [x, p], [c, p]] as const) await grupo(conta, principal, '2031-06-01', '2031-06-09');
    for (const [conta, principal] of [[q, q], [c, q]] as const) await grupo(conta, principal, '2031-06-10', '2031-06-30');
    // agosto: a principal p do grupo antigo (p, x) vira conta do grupo novo de q
    for (const [conta, principal] of [[p, p], [x, p]] as const) await grupo(conta, principal, '2031-08-01', '2031-08-09');
    for (const [conta, principal] of [[q, q], [p, q]] as const) await grupo(conta, principal, '2031-08-10', null);
  });
  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_grupo WHERE pessoa_ref = ANY($1::bigint[])`, [ref]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [ids]);
    await Promise.all([dono, cap].map((x) => x.end()));
  });
  const so = (m: Map<string, string>): Map<string, string> => new Map([...m].filter(([c]) => ref.includes(c)));

  it('a conta nos dois grupos vale a principal do vigente_de maior (a do grupo novo), e o grupo novo vem inteiro', async () => {
    const [, , q, c] = ref as [string, string, string, string];
    expect(so(await lerContasDaMesmaPessoa(cap, S, [c], '2031-06-01', '2031-06-30'))).toEqual(new Map([[c, q], [q, q]]));
  });
  it('com só o grupo antigo pedido, a conta que já está no grupo novo não volta para o antigo', async () => {
    const [p, x] = ref as [string, string];
    expect(so(await lerContasDaMesmaPessoa(cap, S, [p], '2031-06-01', '2031-06-30'))).toEqual(new Map([[p, p], [x, p]]));
  });
  it('a principal que virou conta de grupo mais novo leva as contas do grupo antigo para a principal do grupo novo', async () => {
    const [p, x, q] = ref as [string, string, string, string];
    expect(so(await lerContasDaMesmaPessoa(cap, S, [x], '2031-08-01', '2031-08-31'))).toEqual(new Map([[x, q], [p, q], [q, q]]));
  });
});
