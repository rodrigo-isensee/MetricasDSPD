import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

// Pedido 119 (L9, ADR 0020 R12-2). Só leitura, com o papel `dspd_api_capacidade` (GRANT por coluna, `COLUNAS_API_CAPACIDADE`): nenhuma consulta usa `SELECT *`, `logged_time_id`,
// `responsavel_id`, `responsaveis`, comentário, tabela `stg_`/`evt_`/`*_versao` (a única exceção é `lerVersoesDoEsforco`, só `dim_card_versao`: `card_id`, `vigente_de`, `esforco_declarado`) nem o schema do Acelerato. O nome de schema vem de `Esquemas` (nunca da requisição) e todo valor
// da requisição vai por parâmetro. A coluna do nome (`responsavel_nome`) só é lida por `lerNomes`, que o serviço só chama com o interruptor de nome ligado (R12-3).

/** Hora apontada, já somada por mês e por card-alvo (a subtarefa segue o card dela, P5). Sem pessoa. */
export interface LinhaHoraBruta {
  /** AAAA-MM. */
  mes: string;
  /** `dim_card.tipo` do card onde a hora vale (rótulo); `null` fora dos tipos de item. */
  tipo: string | null;
  /** Nome do tipo no BusinessMap (`ref_tipo_card.nome`, pelo `type_id` da hora): é o que a regra `tipo` da categoria compara (slug). `null` sem tipo de referência. */
  tipoNome: string | null;
  /** `dim_card.objetivo_estrategico` do card onde a hora vale (só o próprio card, sem herança). */
  objetivo: string | null;
  /** Finalidade principal (campo 52, `dim_card.finalidade_principal`) do card onde a hora vale ou, sem ela, a do card mais próximo acima (Q-E = a, até 20 níveis); só rótulo de lista fechada. */
  finalidade: string | null;
  /** Categoria do tipo do card pelo `mapa_tipos` (`ref_tipo_card.categoria`, nota E1.69); `null` sem tipo ou sem categoria. */
  categoriaTipo: string | null;
  apontamentos: number;
  segundos: number;
}

/** Finalidade herdada (Q-E = a): a do card-alvo `a` ou a do primeiro card acima com o campo, subindo por `card_pai` (teto de 20 níveis, guarda contra ciclo). Só colunas sem pessoa. */
const JOIN_FINALIDADE = (bm: string): string =>
  `LEFT JOIN LATERAL (WITH RECURSIVE s(card_pai, fin, n) AS (SELECT a.card_pai, a.finalidade_principal, 0 UNION ALL SELECT d.card_pai, d.finalidade_principal, s.n + 1 FROM s JOIN ${bm}.dim_card d ON d.card_id = s.card_pai WHERE s.fin IS NULL AND s.n < 20)
       SELECT fin FROM s WHERE fin IS NOT NULL ORDER BY n LIMIT 1) h ON true`;

/** Nomes distintos de time em `dim_card.equipe` (coluna de time, nunca de pessoa): é daqui que o slug da consulta volta ao nome. */
export async function lerNomesDeEquipe(db: Consultavel, S: Esquemas): Promise<string[]> {
  const r = await db.query<{ equipe: string }>(`SELECT DISTINCT equipe FROM ${S.bm}.dim_card WHERE equipe IS NOT NULL`);
  return r.rows.map((l) => l.equipe);
}

/**
 * Horas apontadas ativas (`excluido_em` nulo), somadas por mês, tipo, objetivo e categoria do tipo. O card onde a hora vale (`a`) é o próprio card; se a hora é de
 * subtarefa, o card dela (P5: a subtarefa segue o card dela); sem o card projetado, o pai. Com `equipes` a equipe é a do card-alvo; com `null` não há filtro de equipe
 * (total do departamento, G3). Linha sem `pessoa_ref` (eliminada a pedido) entra: as horas dela ficam no investimento do time (R12-3), nunca como pessoa.
 */
export async function lerHorasPorMes(db: Consultavel, S: Esquemas, de: string, ate: string, equipes: readonly string[] | null): Promise<LinhaHoraBruta[]> {
  if (equipes !== null && equipes.length === 0) return [];
  const r = await db.query<{ mes: string; tipo: string | null; tipo_nome: string | null; objetivo: string | null; finalidade: string | null; categoria_tipo: string | null; apontamentos: number; segundos: string }>(
    `SELECT to_char(f.data_apontamento, 'YYYY-MM') AS mes, a.tipo, t.nome AS tipo_nome, a.objetivo_estrategico AS objetivo, h.fin AS finalidade, t.categoria AS categoria_tipo,
            COUNT(*)::int AS apontamentos, COALESCE(SUM(f.segundos), 0)::bigint AS segundos
     FROM ${S.bm}.fato_apontamento f
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
     LEFT JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)
     ${JOIN_FINALIDADE(S.bm)}
     LEFT JOIN ${S.bm}.ref_tipo_card t ON t.tipo_id = f.type_id AND t.vigente_ate IS NULL
     WHERE f.excluido_em IS NULL AND f.data_apontamento BETWEEN $1::date AND $2::date AND ($3::text[] IS NULL OR a.equipe = ANY($3::text[]))
     GROUP BY 1, 2, 3, 4, 5, 6
     ORDER BY 1, 2, 3, 4, 5, 6`,
    [de, ate, equipes === null ? null : [...equipes]]);
  return r.rows.map((l) => ({ mes: l.mes, tipo: l.tipo, tipoNome: l.tipo_nome, objetivo: l.objetivo, finalidade: l.finalidade, categoriaTipo: l.categoria_tipo, apontamentos: l.apontamentos, segundos: Number(l.segundos) }));
}

/** Entrega a somar: o card (story) e o dia (AAAA-MM-DD, local) até o qual as horas dele e das subtarefas contam. */
export interface EntregaParaHoras { cardId: string; ate: string }

/**
 * CPE-2: horas apontadas ativas de cada story entregue, de todo o tempo até o dia da entrega (decisão do dono de 30/11 06:33), numa consulta só para o mês e os meses da base (`unnest`
 * de card e data-limite). O card-alvo é o mesmo de `lerHorasPorMes` (a subtarefa segue o card dela). Devolve segundos por card; story sem nenhuma hora não aparece (P-CPE1 = 1a, provisório:
 * sem hora é falta de dado, não custo zero). Só colunas que o papel já lê, sem `pessoa_ref` e sem texto.
 */
export async function lerHorasDasEntregas(db: Consultavel, S: Esquemas, entregas: readonly EntregaParaHoras[]): Promise<Map<string, number>> {
  if (entregas.length === 0) return new Map();
  const r = await db.query<{ card_id: string; segundos: string }>(
    `SELECT e.card_id, SUM(f.segundos)::bigint AS segundos
     FROM unnest($1::text[], $2::date[]) AS e(card_id, ate)
     JOIN ${S.bm}.fato_apontamento f ON f.excluido_em IS NULL AND f.data_apontamento <= e.ate
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
     JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id) AND a.card_id::text = e.card_id
     GROUP BY e.card_id
     HAVING SUM(f.segundos) > 0`,
    [entregas.map((e) => e.cardId), entregas.map((e) => e.ate)]);
  return new Map(r.rows.map((l) => [l.card_id, Number(l.segundos)]));
}

/** Uma versão do Esforço de um card (`dim_card_versao`): o instante da coleta que a viu (ms) e o valor em horas. Sem pessoa. */
export interface LinhaVersaoDoEsforco { cardId: string; vigenteDe: number; esforco: number | null }

/**
 * K916-R1a (P-K916-2, P-K916-R1 = b): as versões do Esforço dos cards pedidos e o T0 (menor `vigente_de` com Esforço não nulo, em toda a base). Só `card_id`, `vigente_de` e
 * `esforco_declarado` de `dim_card_versao`; nunca `pessoa_ref` nem `responsaveis` (guarda K-775: esta consulta não lê pessoa). Nada é escolhido aqui: a versão vigente no fim do
 * dia da entrega e o "primeiro lido" são da biblioteca (`esforcoNaEntrega`, T2.5). Sem cards, só o T0.
 */
export async function lerVersoesDoEsforco(db: Consultavel, S: Esquemas, cardIds: readonly string[]): Promise<{ versoes: LinhaVersaoDoEsforco[]; inicioDaLeitura: number | null }> {
  const t0 = await db.query<{ t0: number | null }>(
    `SELECT (extract(epoch FROM MIN(vigente_de)) * 1000)::float8 AS t0 FROM ${S.bm}.dim_card_versao WHERE esforco_declarado IS NOT NULL`);
  const inicioDaLeitura = t0.rows[0]?.t0 ?? null;
  if (cardIds.length === 0) return { versoes: [], inicioDaLeitura };
  const r = await db.query<{ card_id: string; vigente_de: number; esforco: string | null }>(
    `SELECT card_id, (extract(epoch FROM vigente_de) * 1000)::float8 AS vigente_de, esforco_declarado AS esforco
     FROM ${S.bm}.dim_card_versao WHERE card_id = ANY($1::text[]) ORDER BY card_id, vigente_de`,
    [[...cardIds]]);
  return { versoes: r.rows.map((l) => ({ cardId: l.card_id, vigenteDe: Number(l.vigente_de), esforco: l.esforco === null ? null : Number(l.esforco) })), inicioDaLeitura };
}

/** Hora do mês escolhido com a raiz-projeto dela (`iniciativa_card_id`, B-GOV1): a entrada da Governança. Sem pessoa. */
export interface LinhaHoraDaGovernanca extends LinhaHoraBruta { iniciativaCardId: string | null }

/**
 * B-GOV2: as mesmas horas e o mesmo filtro de `lerHorasPorMes`, só do mês escolhido (`de` e `ate` são o primeiro e o último dia), com `iniciativa_card_id` no agrupamento.
 * Leitura separada de propósito: `lerHorasPorMes` alimenta o investimento e não muda; o `total` da Governança é conferido contra a distribuição.
 */
export async function lerHorasDaGovernanca(db: Consultavel, S: Esquemas, de: string, ate: string, equipes: readonly string[] | null): Promise<LinhaHoraDaGovernanca[]> {
  if (equipes !== null && equipes.length === 0) return [];
  const r = await db.query<{ mes: string; tipo: string | null; tipo_nome: string | null; objetivo: string | null; finalidade: string | null; categoria_tipo: string | null; iniciativa: string | null; apontamentos: number; segundos: string }>(
    `SELECT to_char(f.data_apontamento, 'YYYY-MM') AS mes, a.tipo, t.nome AS tipo_nome, a.objetivo_estrategico AS objetivo, h.fin AS finalidade, t.categoria AS categoria_tipo, f.iniciativa_card_id::text AS iniciativa,
            COUNT(*)::int AS apontamentos, COALESCE(SUM(f.segundos), 0)::bigint AS segundos
     FROM ${S.bm}.fato_apontamento f
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
     LEFT JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)
     ${JOIN_FINALIDADE(S.bm)}
     LEFT JOIN ${S.bm}.ref_tipo_card t ON t.tipo_id = f.type_id AND t.vigente_ate IS NULL
     WHERE f.excluido_em IS NULL AND f.data_apontamento BETWEEN $1::date AND $2::date AND ($3::text[] IS NULL OR a.equipe = ANY($3::text[]))
     GROUP BY 1, 2, 3, 4, 5, 6, 7
     ORDER BY 1, 2, 3, 4, 5, 6, 7`,
    [de, ate, equipes === null ? null : [...equipes]]);
  return r.rows.map((l) => ({ mes: l.mes, tipo: l.tipo, tipoNome: l.tipo_nome, objetivo: l.objetivo, finalidade: l.finalidade, categoriaTipo: l.categoria_tipo, iniciativaCardId: l.iniciativa, apontamentos: l.apontamentos, segundos: Number(l.segundos) }));
}

/** Projeto do quadro 35 com hora no mês da Governança, para a prova real (GV-B3b). Sem pessoa. */
export interface LinhaProvaRealLida { cardId: string; titulo: string | null; segundosMes: number; segundosAcumulados: number }

/**
 * GV-B3b (P-GV-E, projeto inteiro; P-GV-T, com o título): os projetos (`iniciativa_card_id`) com hora ativa no mês de `fimDoMes` (do dia 1 até ele), no recorte de equipe do card-alvo
 * (`equipes` nulo = sem recorte), com os segundos do mês no recorte e o acumulado do projeto inteiro: todas as equipes, sem corte inicial, até `fimDoMes`. Hora excluída não conta.
 * Uma consulta só, o acumulado pelo índice `ix_fato_apontamento_iniciativa`. Só colunas que o papel lê (o título é `dim_card.titulo`, do card do projeto); sem `pessoa_ref`.
 */
export async function lerProvaReal(db: Consultavel, S: Esquemas, fimDoMes: string, equipes: readonly string[] | null): Promise<LinhaProvaRealLida[]> {
  if (equipes !== null && equipes.length === 0) return [];
  const r = await db.query<{ iniciativa: string; titulo: string | null; segundos_mes: string; segundos_acumulados: string }>(
    `WITH mes AS (
       SELECT f.iniciativa_card_id AS iniciativa, SUM(f.segundos)::bigint AS segundos
       FROM ${S.bm}.fato_apontamento f
       LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
       LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
       LEFT JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)
       WHERE f.excluido_em IS NULL AND f.iniciativa_card_id IS NOT NULL AND f.data_apontamento BETWEEN date_trunc('month', $1::date)::date AND $1::date
         AND ($2::text[] IS NULL OR a.equipe = ANY($2::text[]))
       GROUP BY 1)
     SELECT m.iniciativa, d.titulo, m.segundos AS segundos_mes,
            (SELECT COALESCE(SUM(g.segundos), 0)::bigint FROM ${S.bm}.fato_apontamento g
              WHERE g.iniciativa_card_id = m.iniciativa AND g.excluido_em IS NULL AND g.data_apontamento <= $1::date) AS segundos_acumulados
     FROM mes m LEFT JOIN ${S.bm}.dim_card d ON d.card_id = m.iniciativa
     ORDER BY m.iniciativa`,
    [fimDoMes, equipes === null ? null : [...equipes]]);
  return r.rows.map((l) => ({ cardId: l.iniciativa, titulo: l.titulo, segundosMes: Number(l.segundos_mes), segundosAcumulados: Number(l.segundos_acumulados) }));
}

/** Apontamento a apontamento, sem pessoa: só a data, os segundos e a categoria do tipo do card (a entrada do retrabalho da biblioteca, L3, que conta apontamentos para o piso de 20). */
export interface LinhaRetrabalhoBruta {
  /** AAAA-MM-DD. */
  data: string;
  segundos: number;
  /** `ref_tipo_card.categoria` pelo `type_id` da hora (nota E1.69); `null` sem tipo ou sem categoria. */
  categoriaTipo: string | null;
}

/**
 * Horas apontadas ativas (`excluido_em` nulo) uma a uma, com o mesmo card-alvo e o mesmo filtro de equipe de `lerHorasPorMes` (L9b-1). Sem pessoa, sem card e sem texto:
 * a biblioteca precisa da contagem de apontamentos por mês, que a soma por grupo não preserva. Com `equipes` vazio não há recorte (nada passa).
 */
export async function lerLinhasParaRetrabalho(db: Consultavel, S: Esquemas, de: string, ate: string, equipes: readonly string[] | null): Promise<LinhaRetrabalhoBruta[]> {
  if (equipes !== null && equipes.length === 0) return [];
  const r = await db.query<{ data: string; segundos: string; categoria_tipo: string | null }>(
    `SELECT to_char(f.data_apontamento, 'YYYY-MM-DD') AS data, f.segundos::bigint AS segundos, t.categoria AS categoria_tipo
     FROM ${S.bm}.fato_apontamento f
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
     LEFT JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)
     LEFT JOIN ${S.bm}.ref_tipo_card t ON t.tipo_id = f.type_id AND t.vigente_ate IS NULL
     WHERE f.excluido_em IS NULL AND f.data_apontamento BETWEEN $1::date AND $2::date AND ($3::text[] IS NULL OR a.equipe = ANY($3::text[]))
     ORDER BY f.data_apontamento`,
    [de, ate, equipes === null ? null : [...equipes]]);
  return r.rows.map((l) => ({ data: l.data, segundos: Number(l.segundos), categoriaTipo: l.categoria_tipo }));
}

/**
 * `pessoa_ref` (int8 como texto) das pessoas candidatas à tabela por pessoa (decisão H do dono, 2026-11-29 07:40): quem está na lista do RH com vigência que toca o período e
 * está ligado à equipe, mesmo sem hora no período. Sem equipe (`null`, total do departamento): toda a lista do RH com vigência no período. Com equipe: a mesma lista, só de quem
 * apontou hora ativa em card da equipe em qualquer data até o fim do período (sem limite inferior: hora de meses antes vale).
 * LIGAÇÃO pessoa-equipe (PE-1, P-PE1 = 1a, decisão provisória do time a rever com o dono; critério `criterio-2026-11-30-capacidade-pessoa-equipe`): é o apontamento em card da equipe, e o
 * card da equipe é o card-alvo, como no investimento (o pai, se a hora é de subtarefa). Difere do Apontamento, que usa `COALESCE(c.equipe, p.equipe)` e olha só as linhas lidas na janela.
 * Só a chave opaca sai; nunca nome, vínculo nem total.
 */
export async function lerPessoasDaLista(db: Consultavel, S: Esquemas, de: string, ate: string, equipes: readonly string[] | null): Promise<string[]> {
  if (equipes !== null && equipes.length === 0) return [];
  const r = await db.query<{ pessoa_ref: string }>(
    `SELECT DISTINCT r.pessoa_ref
     FROM ${S.bm}.ref_pessoa_setor r
     WHERE r.vigente_de <= $2::date AND (r.vigente_ate IS NULL OR r.vigente_ate >= $1::date)
       AND ($3::text[] IS NULL OR EXISTS (
         SELECT 1 FROM ${S.bm}.fato_apontamento f
         LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
         LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
         LEFT JOIN ${S.bm}.dim_card a ON a.card_id = COALESCE(CASE WHEN f.subtask_id IS NOT NULL THEN p.card_id END, c.card_id, p.card_id)
         WHERE f.pessoa_ref = r.pessoa_ref AND f.excluido_em IS NULL AND f.data_apontamento <= $2::date AND a.equipe = ANY($3::text[])))
     ORDER BY r.pessoa_ref`,
    [de, ate, equipes === null ? null : [...equipes]]);
  return r.rows.map((l) => l.pessoa_ref);
}

/** Vigência de uma pessoa na lista do RH (`ref_pessoa_setor`): só a chave opaca e as datas. Nunca centro de custo, nome nem vínculo. */
export interface VigenciaRhLida { de: string; ate: string | null }

export async function lerVigenciasRh(db: Consultavel, S: Esquemas, refs: readonly string[]): Promise<Map<string, VigenciaRhLida[]>> {
  const porPessoa = new Map<string, VigenciaRhLida[]>();
  if (refs.length === 0) return porPessoa;
  const r = await db.query<{ pessoa_ref: string; de: string; ate: string | null }>(
    `SELECT pessoa_ref, to_char(vigente_de, 'YYYY-MM-DD') AS de, to_char(vigente_ate, 'YYYY-MM-DD') AS ate
     FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[]) ORDER BY pessoa_ref, vigente_de`,
    [[...refs]]);
  for (const l of r.rows) porPessoa.set(l.pessoa_ref, [...(porPessoa.get(l.pessoa_ref) ?? []), { de: l.de, ate: l.ate }]);
  return porPessoa;
}

/**
 * Contas do BusinessMap da mesma pessoa (pedido 123, RH-CONTAS, B3b): `conta -> conta principal`, de todo grupo de `ref_pessoa_grupo` com vigência que toca `[de, ate]` e que contém alguma
 * `ref` pedida (como conta ou como principal). A principal entra mapeada para ela mesma. Conta em dois grupos na janela vale o de `vigente_de` maior, escolhido antes de filtrar pelo grupo pedido (E1.341, A1 do review); principal que é conta de grupo mais novo segue a principal do grupo novo (um passo).
 * Só chave opaca; sem grupo, mapa vazio.
 */
export async function lerContasDaMesmaPessoa(db: Consultavel, S: Esquemas, refs: readonly string[], de: string, ate: string): Promise<Map<string, string>> {
  const mapa = new Map<string, string>();
  if (refs.length === 0) return mapa;
  const r = await db.query<{ pessoa_ref: string; pessoa_ref_principal: string }>(
    `WITH g0 AS (
       SELECT DISTINCT ON (pessoa_ref) pessoa_ref, pessoa_ref_principal FROM ${S.bm}.ref_pessoa_grupo
       WHERE vigente_de <= $3::date AND (vigente_ate IS NULL OR vigente_ate >= $2::date)
       ORDER BY pessoa_ref, vigente_de DESC, pessoa_ref_principal),
     g AS (
       SELECT a.pessoa_ref, COALESCE(h.pessoa_ref_principal, a.pessoa_ref_principal) AS pessoa_ref_principal
       FROM g0 a LEFT JOIN g0 h ON h.pessoa_ref = a.pessoa_ref_principal AND h.pessoa_ref_principal <> h.pessoa_ref)
     SELECT pessoa_ref, pessoa_ref_principal FROM g
     WHERE pessoa_ref_principal IN (SELECT pessoa_ref_principal FROM g WHERE pessoa_ref = ANY($1::bigint[]) OR pessoa_ref_principal = ANY($1::bigint[]))
     ORDER BY pessoa_ref`,
    [[...refs], de, ate]);
  for (const l of r.rows) { mapa.set(l.pessoa_ref, l.pessoa_ref_principal); if (!mapa.has(l.pessoa_ref_principal)) mapa.set(l.pessoa_ref_principal, l.pessoa_ref_principal); }
  return mapa;
}

/** Soma do dia de cada pessoa (todos os cards, qualquer equipe): é o que ela apontou, base da capacidade dela. */
export async function lerDiasDasPessoas(db: Consultavel, S: Esquemas, refs: readonly string[], de: string, ate: string): Promise<Map<string, { data: string; segundos: number }[]>> {
  const porPessoa = new Map<string, { data: string; segundos: number }[]>();
  if (refs.length === 0) return porPessoa;
  const r = await db.query<{ pessoa_ref: string; data: string; segundos: string }>(
    `SELECT pessoa_ref, to_char(data_apontamento, 'YYYY-MM-DD') AS data, SUM(segundos)::bigint AS segundos
     FROM ${S.bm}.fato_apontamento
     WHERE excluido_em IS NULL AND pessoa_ref = ANY($1::bigint[]) AND data_apontamento BETWEEN $2::date AND $3::date
     GROUP BY pessoa_ref, data_apontamento ORDER BY pessoa_ref, data_apontamento`,
    [[...refs], de, ate]);
  for (const l of r.rows) porPessoa.set(l.pessoa_ref, [...(porPessoa.get(l.pessoa_ref) ?? []), { data: l.data, segundos: Number(l.segundos) }]);
  return porPessoa;
}

/** Nome real, só das pessoas pedidas. Só é chamada com `APONTAMENTO_NOMES` ligado e cliente na rede interna: senão a coluna do nome nem é selecionada (R12-3). */
export async function lerNomes(db: Consultavel, S: Esquemas, refs: readonly string[]): Promise<Map<string, string>> {
  if (refs.length === 0) return new Map();
  const r = await db.query<{ pessoa_ref: string; responsavel_nome: string }>(
    `SELECT pessoa_ref, responsavel_nome FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = ANY($1::bigint[])`, [[...refs]]);
  return new Map(r.rows.map((l) => [l.pessoa_ref, l.responsavel_nome]));
}

export interface ColetaLida { id: string; status: 'sucesso' | 'parcial' | 'falha'; iniciadoEm: Date; finalizadoEm: Date }
type RowColeta = { coleta_id: string; status: ColetaLida['status']; iniciado_em: Date; finalizado_em: Date };

/** Última coleta do worklog (`tarefa = 'apontamento'`) que terminou e a última bem-sucedida: o mínimo de `ctl_coleta` para o frescor (a carga do tipo passado não conta). */
export async function lerUltimasColetas(db: Consultavel, S: Esquemas): Promise<{ ultima: ColetaLida | null; ultimaOk: ColetaLida | null }> {
  const sql = (extra: string): string =>
    `SELECT coleta_id, status, iniciado_em, finalizado_em FROM ${S.bm}.ctl_coleta
     WHERE tarefa = 'apontamento' AND status <> 'em_andamento' AND finalizado_em IS NOT NULL
       AND COALESCE(parametros ->> 'tipo', '') <> 'tipo_passado'${extra}
     ORDER BY finalizado_em DESC, coleta_id DESC LIMIT 1`;
  const lida = (x: RowColeta | undefined): ColetaLida | null =>
    x === undefined ? null : { id: String(x.coleta_id), status: x.status, iniciadoEm: x.iniciado_em, finalizadoEm: x.finalizado_em };
  const ultima = await db.query<RowColeta>(sql(''));
  const ok = await db.query<RowColeta>(sql(` AND status = 'sucesso'`));
  return { ultima: lida(ultima.rows[0]), ultimaOk: lida(ok.rows[0]) };
}
