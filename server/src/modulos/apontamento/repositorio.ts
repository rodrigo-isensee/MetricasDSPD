import { ID_SEM_PROJETO } from '@metricas-dspd/contratos';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { METRICA_SETOR_PESSOA } from '../businessmap/index.js'; // K-760: a métrica da versão do setor da pessoa é a da carga do L4b, uma constante só
import { CAMPO_SETOR_CENTRO_CUSTO, lerCalendarioVigente, METRICA_AMOSTRA_PEQUENA_APONTAMENTO, METRICA_DICIONARIO_APONTAMENTO, METRICA_PROJETO_APONTAMENTO, type CalendarioDaReferencia } from '../referencia/index.js';

// Pedido 059 (K-193), rota da aba Apontamento. Só leitura, com o papel `dspd_api_apontamento` (GRANT por coluna, `COLUNAS_API_APONTAMENTO`): nenhuma
// consulta usa `SELECT *`, `logged_time_id`, `responsavel_id`, comentário ou tabela `stg_`/`evt_`. Nome de schema vem de `Esquemas` (nunca da
// requisição) e todo valor da requisição vai por parâmetro. Só o esquema do BusinessMap (a aba nunca lê o Acelerato).

export interface LinhaBruta {
  data: string;
  segundos: number;
  subgrupo: string;
  /** Máscara de `flags_qualidade` (bits 1, 2, 4 da classificação; 8 `sem-iniciativa` da projeção). */
  flags: number;
  emSubtarefa: boolean;
  /** `pessoa_ref` (int8 como texto); `null` depois da eliminação a pedido ou sem de-para. */
  pessoaRef: string | null;
  projetoId: string | null;
  projetoTitulo: string | null;
  foraDoEscopo: boolean;
  /** Rótulo de `dim_card.tipo` do card (ou do pai); `null` fora dos tipos de item. */
  tipo: string | null;
  /** `type_id` do BusinessMap em dígitos (do card ou do pai); é o valor do filtro `tipo`. `null` nas linhas ainda não relidas pela coleta. */
  typeId: string | null;
  /** `dim_card.equipe` do card (ou do pai): nome do time; `null` sem time (frente, projeto, fora do escopo, ainda não projetado). */
  equipe: string | null;
  /** `dim_card.quadro_id` do card (ou do pai): id do quadro (dígitos); `null` fora dos quadros coletados. Só serve para achar o setor. */
  quadroId: string | null;
}
type Row = { data: string; segundos: number; subgrupo: string; flags: number; em_subtarefa: boolean; pessoa_ref: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean; tipo: string | null; type_id: string | null; equipe: string | null; quadro_id: string | null };

/** Apontamentos ativos (`excluido_em` nulo) com data em `[de, ate]`, com as dimensões resolvidas. Ordem estável (a ordem final é da biblioteca). */
export async function lerLinhas(db: Consultavel, S: Esquemas, de: string, ate: string): Promise<LinhaBruta[]> {
  const r = await db.query<Row>(
    `SELECT f.data_apontamento AS data, f.segundos, f.subgrupo_codigo AS subgrupo, f.flags_qualidade AS flags, f.subtask_id IS NOT NULL AS em_subtarefa,
            f.pessoa_ref, f.iniciativa_card_id AS projeto_id, pr.titulo AS projeto_titulo,
            COALESCE(rc.raiz_fora_do_escopo, rp.raiz_fora_do_escopo, true) AS fora, COALESCE(c.tipo, p.tipo) AS tipo, f.type_id,
            COALESCE(c.equipe, p.equipe) AS equipe, COALESCE(c.quadro_id, p.quadro_id) AS quadro_id
     FROM ${S.bm}.fato_apontamento f
     LEFT JOIN ${S.bm}.dim_card_raiz rc ON rc.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card_raiz rp ON rp.card_id = f.parent_card_id
     LEFT JOIN ${S.bm}.dim_card pr ON pr.card_id = f.iniciativa_card_id
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = f.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = f.parent_card_id
     WHERE f.excluido_em IS NULL AND f.data_apontamento BETWEEN $1::date AND $2::date
     ORDER BY f.data_apontamento, f.pessoa_ref NULLS FIRST, f.card_id, f.segundos`,
    [de, ate]);
  return r.rows.map((l) => ({
    data: l.data, segundos: l.segundos, subgrupo: l.subgrupo, flags: l.flags, emSubtarefa: l.em_subtarefa, pessoaRef: l.pessoa_ref,
    projetoId: l.projeto_id, projetoTitulo: l.projeto_titulo, foraDoEscopo: l.fora, tipo: l.tipo, typeId: l.type_id, equipe: l.equipe, quadroId: l.quadro_id,
  }));
}

/** Par (`type_id`, categoria) de um apontamento ativo, de qualquer data. */
export interface TipoDoHistorico { typeId: string | null; tipo: string | null }

/**
 * K-272: pares distintos `type_id` x categoria (`dim_card.tipo`, do card ou do pai) em TODO o histórico ativo, sem filtro de data. É daqui que saem o id
 * da categoria e o conjunto de `type_id` que um valor `tipo=` cobre, para não depender da janela pedida. Só dígitos e rótulo de tipo: nada de pessoa.
 */
export async function lerTiposDoHistorico(db: Consultavel, S: Esquemas): Promise<TipoDoHistorico[]> {
  const r = await db.query<{ tipo: string | null; type_id: string | null }>(
    `SELECT DISTINCT COALESCE(c.tipo, p.tipo) AS tipo, h.type_id
     FROM ${S.bm}.fato_apontamento h
     LEFT JOIN ${S.bm}.dim_card c ON c.card_id = h.card_id
     LEFT JOIN ${S.bm}.dim_card p ON p.card_id = h.parent_card_id
     WHERE h.excluido_em IS NULL AND h.type_id IS NOT NULL`);
  return r.rows.map((l) => ({ typeId: l.type_id, tipo: l.tipo }));
}

/** Primeiro e último dia com apontamento ativo (limites do período personalizado); `null` sem apontamento algum. */
export async function lerHistorico(db: Consultavel, S: Esquemas): Promise<{ inicio: string; fim: string } | null> {
  const r = await db.query<{ inicio: string | null; fim: string | null }>(
    `SELECT min(data_apontamento) AS inicio, max(data_apontamento) AS fim FROM ${S.bm}.fato_apontamento WHERE excluido_em IS NULL`);
  const l = r.rows[0];
  return l?.inicio == null || l.fim == null ? null : { inicio: l.inicio, fim: l.fim };
}

/** Nome real, só das pessoas pedidas (`pessoa_ref`). Só é chamada com `APONTAMENTO_NOMES` ligado: desligado, a coluna do nome nem é selecionada. */
export async function lerNomes(db: Consultavel, S: Esquemas, refs: readonly string[]): Promise<Map<string, string>> {
  if (refs.length === 0) return new Map();
  const r = await db.query<{ pessoa_ref: string; responsavel_nome: string }>(
    `SELECT pessoa_ref, responsavel_nome FROM ${S.bm}.dim_responsavel WHERE pessoa_ref = ANY($1::bigint[])`, [refs]);
  return new Map(r.rows.map((l) => [l.pessoa_ref, l.responsavel_nome]));
}

/**
 * Quem é do time (decisão do dono, 2026-11-02): `pessoa_ref` de quem foi responsável por pelo menos um card do escopo do DSPD a partir de `corte`
 * (12 meses antes de agora). Lê a view `apt_pessoa_time` (definer: o papel da aba não lê `responsavel_id` nem `responsaveis`); só `pessoa_ref` sai.
 */
export async function lerPessoasDoTime(db: Consultavel, S: Esquemas, corte: Date): Promise<Set<string>> {
  const r = await db.query<{ pessoa_ref: string }>(
    `SELECT pessoa_ref FROM ${S.bm}.apt_pessoa_time WHERE vigencia_ate IS NULL OR vigencia_ate >= $1::timestamptz`, [corte.toISOString()]);
  return new Set(r.rows.map((l) => l.pessoa_ref));
}

/** Vigência de centro de custo de uma pessoa da lista do RH (CLT): só a chave opaca, o código do centro e as datas. Nunca nome, cadastro nem vínculo. */
export interface VigenciaDePessoa { pessoaRef: string; centro: string; de: string; ate: string | null }

/**
 * K-600 L4b: quem tem setor pela lista do RH (`ref_pessoa_setor`, GRANT por coluna do papel da aba: `pessoa_ref`, `centro_custo`, vigência). Todas as vigências,
 * abertas e fechadas, sem filtro de data: a lista de 23/11 vale também para trás (22a), e o serviço decide o centro de cada dia. Sem entrada da requisição.
 * Quem não aparece aqui é terceiro (o setor dele vem do quadro do lançamento). O resultado nunca vai à resposta como lista: só decide o recorte.
 */
export async function lerPessoasDaEquipe(db: Consultavel, S: Esquemas): Promise<Map<string, VigenciaDePessoa[]>> {
  const r = await db.query<{ pessoa_ref: string; centro_custo: string; de: string; ate: string | null }>(
    `SELECT pessoa_ref, centro_custo, to_char(vigente_de, 'YYYY-MM-DD') AS de, to_char(vigente_ate, 'YYYY-MM-DD') AS ate
     FROM ${S.bm}.ref_pessoa_setor ORDER BY pessoa_ref, vigente_de`);
  const porPessoa = new Map<string, VigenciaDePessoa[]>();
  for (const l of r.rows) porPessoa.set(l.pessoa_ref, [...(porPessoa.get(l.pessoa_ref) ?? []), { pessoaRef: l.pessoa_ref, centro: String(Number(l.centro_custo)), de: l.de, ate: l.ate }]);
  return porPessoa;
}

/** Centro de custo (código organizacional) -> nome do setor, do mapa `setor_centro_custo` do `ref_dominio` (16a). Valor fixo no SQL; nada da requisição. */
export async function lerCentrosPorSetor(db: Consultavel, S: Esquemas): Promise<Map<string, string>> {
  const r = await db.query<{ codigo: string; rotulo: string }>(
    `SELECT codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_SETOR_CENTRO_CUSTO]);
  return new Map(r.rows.map((l) => [String(Number(l.codigo)), l.rotulo]));
}

/**
 * Rótulo de cada subgrupo do dicionário (os dois residuais, `execucao-tecnica` e `nao-classificado`, são do código). Com a troca de rótulo (pedido 089, D3) a
 * tabela guarda a linha fechada e a nova do mesmo `codigo`: vale a mais recente (maior `incluido_por_versao_id`, que é crescente), o mesmo que o vigente
 * enquanto o código existe e ainda rotula o histórico de um código retirado. Não filtra por `vigente_ate`: o papel da aba não tem essa coluna no GRANT.
 */
export async function lerRotulosSubgrupo(db: Consultavel, S: Esquemas): Promise<Map<string, string>> {
  const r = await db.query<{ codigo: string; rotulo: string }>(
    `SELECT DISTINCT ON (codigo) codigo, rotulo FROM ${S.bm}.ref_apontamento_subgrupo ORDER BY codigo, incluido_por_versao_id DESC`);
  return new Map(r.rows.map((l) => [l.codigo, l.rotulo]));
}

/** Calendário da aba (classe `apontamento` do domínio BusinessMap, vigente): feriados e deslocamento. `null` = sem carga na referência. */
export const lerCalendario = (db: Consultavel, S: Esquemas): Promise<CalendarioDaReferencia | null> => lerCalendarioVigente(db, S, 'businessmap', 'apontamento');

export interface ColetaLida { id: string; status: 'sucesso' | 'parcial' | 'falha'; iniciadoEm: Date; finalizadoEm: Date }
type RowColeta = { coleta_id: string; status: ColetaLida['status']; iniciado_em: Date; finalizado_em: Date };

/** Última coleta do worklog (`tarefa = 'apontamento'`) que terminou, e a última bem-sucedida: o mínimo de `ctl_coleta` para o frescor. A linha do `bm:apontamento-tipo-passado` (K-599 L3, `parametros.tipo = 'tipo_passado'`) não é leitura da API e não conta (R4). */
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

/**
 * Versões de critério (T2.6) do dicionário de subgrupo, do calendário de feriados e dos limiares dos achados (BusinessMap), em ordem de data. O `id` leva o
 * prefixo da família que a versão alterou (`dicionario-`, `calendario-`, `achados-`, `projeto-`, `setor-` ou `amostra-pequena-`; `setor-` é a carga do setor da pessoa, K-600 CA-16), porque o front só desenha a marca nos gráficos pelo prefixo (pedido 089,
 * correção A): setor da pessoa (K-600) > dicionário (subgrupo, termo, regra por tipo ou a métrica `apontamento-dicionario` do critério de `sem-vinculo`; `referencia` não está no GRANT da aba) > calendário (feriado) > amostra pequena (T2.6 do L4b, ADR 0039: a métrica `apontamento-amostra-pequena` da linha `businessmap`) > projeto (K-668, a métrica `apontamento-projeto`) > achados (limiares).
 */
export async function lerCriterios(db: Consultavel, S: Esquemas): Promise<{ id: string; data: string; descricao: string }[]> {
  const r = await db.query<{ versao_id: string; vigente_desde: string; descricao: string; familia: 'setor' | 'dicionario' | 'calendario' | 'amostra-pequena' | 'projeto' | 'achados' }>(
    `SELECT v.versao_id, v.vigente_desde, v.descricao,
       CASE
         WHEN EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio_metrica p WHERE p.versao_id = v.versao_id AND p.metrica_id = '${METRICA_SETOR_PESSOA}') THEN 'setor'
         WHEN EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio_metrica d WHERE d.versao_id = v.versao_id AND d.metrica_id = '${METRICA_DICIONARIO_APONTAMENTO}')
           OR EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_subgrupo s WHERE s.incluido_por_versao_id = v.versao_id)
           OR EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_termo t WHERE t.incluido_por_versao_id = v.versao_id)
           OR EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_regra_tipo g WHERE g.incluido_por_versao_id = v.versao_id) THEN 'dicionario'
         WHEN EXISTS (SELECT 1 FROM ${S.core}.ref_feriado h WHERE h.incluido_por_versao_id = v.versao_id) THEN 'calendario'
         WHEN EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio_metrica a WHERE a.versao_id = v.versao_id AND a.metrica_id = '${METRICA_AMOSTRA_PEQUENA_APONTAMENTO}') THEN 'amostra-pequena'
         WHEN EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio_metrica j WHERE j.versao_id = v.versao_id AND j.metrica_id = '${METRICA_PROJETO_APONTAMENTO}') THEN 'projeto'
         ELSE 'achados'
       END AS familia
     FROM ${S.core}.ref_versao_criterio v
     WHERE v.dominio = 'businessmap' AND (
       EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_subgrupo s WHERE s.incluido_por_versao_id = v.versao_id)
       OR EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_termo t WHERE t.incluido_por_versao_id = v.versao_id)
       OR EXISTS (SELECT 1 FROM ${S.bm}.ref_apontamento_regra_tipo g WHERE g.incluido_por_versao_id = v.versao_id)
       OR EXISTS (SELECT 1 FROM ${S.core}.ref_feriado h WHERE h.incluido_por_versao_id = v.versao_id)
       OR EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio_metrica m WHERE m.versao_id = v.versao_id AND m.metrica_id IN ('apontamento-achados', '${METRICA_SETOR_PESSOA}', '${METRICA_AMOSTRA_PEQUENA_APONTAMENTO}', '${METRICA_PROJETO_APONTAMENTO}')))
     ORDER BY v.vigente_desde, v.versao_id`);
  return r.rows.map((l) => ({ id: `${l.familia}-${l.versao_id}`, data: l.vigente_desde, descricao: l.descricao }));
}

/** Filtro de time já resolvido para os nomes de `dim_card.equipe` (`nomes`) e para o card sem time (`semTime`). */
export interface FiltroEquipe { nomes: readonly string[]; semTime: boolean }

/** Nomes distintos de time em `dim_card.equipe` (coluna de time, nunca de pessoa): é daqui que o slug do filtro volta ao nome. Sem contagem nem ordem por time. */
export async function lerNomesDeEquipe(db: Consultavel, S: Esquemas): Promise<string[]> {
  const r = await db.query<{ equipe: string }>(`SELECT DISTINCT equipe FROM ${S.bm}.dim_card WHERE equipe IS NOT NULL`);
  return r.rows.map((l) => l.equipe);
}

/** Filtro de setor já resolvido para os quadros do dicionário (`quadros`), o card sem setor (`semSetor`) e todos os quadros mapeados (`mapeados`, para achar quem está fora). */
export interface FiltroSetor { quadros: readonly string[]; semSetor: boolean; mapeados: readonly string[] }

export interface CardIncompleto {
  cardId: string;
  titulo: string | null;
  projetoId: string | null;
  projetoTitulo: string | null;
  foraDoEscopo: boolean;
}
type RowIncompleto = { card_id: string; titulo: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean };

/**
 * Pedido 063 (K-200): cards do BusinessMap com registro de horas INCOMPLETO (último evento de `ctl_apontamento_cobertura` = `incompleto`) que
 * têm horas ativas no recorte: período `[de, ate]` e, quando pedidos, os filtros de projeto (`iniciativa_card_id`), de tipo (`type_id`) e de time (`dim_card.equipe` do card ou do pai). O filtro de
 * pessoa e os demais não entram (o card é incompleto para todo mundo), salvo `pessoas` (modo equipe do K-600: recorte por pessoa, `[]` = nada, ausente = sem recorte). Só id, título e projeto do card: nada de pessoa, hora nem contagem de registros.
 * Os filtros chegam por parâmetro (`null` = sem filtro); nunca se monta SQL com valor da requisição.
 */
export async function lerCardsIncompletos(
  db: Consultavel, S: Esquemas, de: string, ate: string, projetos: readonly string[] | undefined, tipos: readonly string[] | undefined, equipes?: FiltroEquipe, setores?: FiltroSetor, pessoas?: readonly string[],
): Promise<CardIncompleto[]> {
  const r = await db.query<RowIncompleto>(
    `SELECT cb.card_id, k.titulo, x.projeto_id, pr.titulo AS projeto_titulo, x.fora
     FROM (SELECT card_id FROM (SELECT DISTINCT ON (card_id) card_id, estado FROM ${S.bm}.ctl_apontamento_cobertura ORDER BY card_id, cobertura_sk DESC) u
            WHERE estado = 'incompleto') cb
     JOIN LATERAL (
       SELECT f.iniciativa_card_id AS projeto_id, COALESCE(rc.raiz_fora_do_escopo, rp.raiz_fora_do_escopo, true) AS fora
       FROM ${S.bm}.fato_apontamento f
       LEFT JOIN ${S.bm}.dim_card_raiz rc ON rc.card_id = f.card_id
       LEFT JOIN ${S.bm}.dim_card_raiz rp ON rp.card_id = f.parent_card_id
       LEFT JOIN ${S.bm}.dim_card ec ON ec.card_id = f.card_id
       LEFT JOIN ${S.bm}.dim_card ep ON ep.card_id = f.parent_card_id
       WHERE f.excluido_em IS NULL AND f.data_apontamento BETWEEN $1::date AND $2::date
         AND (f.card_id = cb.card_id OR f.parent_card_id = cb.card_id)
         AND ($3::text[] IS NULL OR f.iniciativa_card_id = ANY($3::text[]) OR ($10::boolean AND f.iniciativa_card_id IS NULL))
         AND ($4::text[] IS NULL OR f.type_id = ANY($4::text[]))
         AND ($5::text[] IS NULL OR COALESCE(ec.equipe, ep.equipe) = ANY($5::text[]) OR ($6::boolean AND COALESCE(ec.equipe, ep.equipe) IS NULL))
         AND ($7::text[] IS NULL OR COALESCE(ec.quadro_id, ep.quadro_id) = ANY($7::text[])
              OR ($8::boolean AND COALESCE(COALESCE(ec.quadro_id, ep.quadro_id), '') <> ALL($9::text[])))
         AND ($11::bigint[] IS NULL OR f.pessoa_ref = ANY($11::bigint[]))
       ORDER BY f.data_apontamento, f.card_id
       LIMIT 1) x ON true
     LEFT JOIN ${S.bm}.dim_card k ON k.card_id = cb.card_id
     LEFT JOIN ${S.bm}.dim_card pr ON pr.card_id = x.projeto_id
     ORDER BY length(cb.card_id), cb.card_id`,
    [de, ate, projetos === undefined || projetos.length === 0 ? null : projetos.filter((p) => p !== ID_SEM_PROJETO), tipos === undefined || tipos.length === 0 ? null : tipos,
     equipes === undefined ? null : [...equipes.nomes], equipes?.semTime ?? false,
     setores === undefined ? null : [...setores.quadros], setores?.semSetor ?? false, setores === undefined ? [] : [...setores.mapeados], projetos?.includes(ID_SEM_PROJETO) ?? false,
     pessoas === undefined ? null : [...pessoas]]);
  return r.rows.map((l) => ({ cardId: l.card_id, titulo: l.titulo, projetoId: l.projeto_id, projetoTitulo: l.projeto_titulo, foraDoEscopo: l.fora }));
}

// ---------- Regularidade do apontamento (pedido 113, ADR 0020 R10-1 a R10-5): mesmas regras de acesso da aba (papel `dspd_api_apontamento`, GRANT por coluna) ----------

/** Código do subgrupo Ausência (R10-7, 49a), gravado pelo coletor (B1); vai por parâmetro, nunca concatenado. */
export const SUBGRUPO_AUSENCIA = 'ausencia';

/** Um dia de uma pessoa: soma de segundos no banco (nunca a linha) e se algum lançamento do dia é do subgrupo Ausência. Sem card, projeto, subgrupo nem comentário. */
export interface DiaDePessoa { pessoaRef: string; data: string; segundos: number; ausencia: boolean }

/**
 * Soma por pessoa e dia civil no banco (R10-3, 4.1 do plano): `excluido_em` nulo e `pessoa_ref` não nulo (nulo é pessoa eliminada a pedido, R4-6, e nunca aparece).
 * Só `pessoa_ref`, `data_apontamento`, `segundos`, `subgrupo_codigo` e `excluido_em`, colunas do GRANT da aba. Datas e subgrupo por parâmetro.
 */
export async function lerDiasPorPessoa(db: Consultavel, S: Esquemas, de: string, ate: string): Promise<DiaDePessoa[]> {
  const r = await db.query<{ pessoa_ref: string; data: string; segundos: number; ausencia: boolean }>(
    `SELECT f.pessoa_ref, f.data_apontamento AS data, sum(f.segundos)::int AS segundos, bool_or(f.subgrupo_codigo = $3::text) AS ausencia
     FROM ${S.bm}.fato_apontamento f
     WHERE f.excluido_em IS NULL AND f.pessoa_ref IS NOT NULL AND f.data_apontamento BETWEEN $1::date AND $2::date
     GROUP BY f.pessoa_ref, f.data_apontamento
     ORDER BY f.pessoa_ref, f.data_apontamento`,
    [de, ate, SUBGRUPO_AUSENCIA]);
  return r.rows.map((l) => ({ pessoaRef: l.pessoa_ref, data: l.data, segundos: l.segundos, ausencia: l.ausencia }));
}

/**
 * Quem está na lista do RH (R10-5): `pessoa_ref` de `ref_pessoa_setor` e se tem vigência aberta (`vigente_ate` nulo). Só chave opaca e um booleano: nunca o centro
 * de custo (a tela não separa por setor). Quem não tem linha alguma é terceiro; quem só tem vigência fechada saiu da lista e não aparece.
 */
export async function lerVinculosRh(db: Consultavel, S: Esquemas): Promise<Map<string, boolean>> {
  const r = await db.query<{ pessoa_ref: string; vigente: boolean }>(
    `SELECT pessoa_ref, bool_or(vigente_ate IS NULL) AS vigente FROM ${S.bm}.ref_pessoa_setor GROUP BY pessoa_ref`);
  return new Map(r.rows.map((l) => [l.pessoa_ref, l.vigente]));
}

/**
 * Primeiro dia coberto pela carga do worklog (`inicio_carga` da carga inicial concluída mais antiga, 4.4 do plano): mês antes dele sai `sem-dado`, nunca
 * `sem apontamento`. Não vem da data do primeiro lançamento de ninguém. `null` sem carga inicial concluída.
 */
export async function lerInicioDaCarga(db: Consultavel, S: Esquemas): Promise<string | null> {
  const r = await db.query<{ inicio: string | null }>(
    `SELECT min(parametros ->> 'inicio_carga') AS inicio FROM ${S.bm}.ctl_coleta
     WHERE tarefa = 'apontamento' AND status = 'sucesso' AND parametros ->> 'tipo' = 'carga_inicial'`);
  const inicio = r.rows[0]?.inicio;
  return typeof inicio === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(inicio) ? inicio : null;
}
