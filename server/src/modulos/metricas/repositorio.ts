import { INICIO_DOS_DADOS } from '@metricas-dspd/metricas/core';
import { z } from 'zod';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { CORTE_CARDS, CORTE_CHAMADOS } from '../referencia/index.js';

/**
 * Leitura das projeções para montar `BaseBM` / `BaseAC` (amostras dos painéis). Só colunas explícitas (nunca `SELECT *`):
 * `dim_card.responsaveis` NÃO está nas listas abaixo (a `dspd_api` nem tem privilégio sobre ela). `fato_transicao.usuario` foi removida (K-096).
 * BusinessMap e Acelerato nunca na mesma consulta: cada função toca um único schema (`S.bm` ou `S.ac`).
 * Cartões arquivados e excluídos permanecem (nenhum filtro por `arquivado_em`/`excluido_em`).
 */
type Instante = Date | null;
type Texto = string | null;

export type LinhaCard = {
  card_id: string; tipo: Texto; classe_servico: Texto; sistema: Texto; area_solicitante: Texto; fornecedor: Texto;
  objetivo_estrategico: Texto; card_pai: Texto; criado_em: Date; comprometido_em: Instante; iniciado_em: Instante; saiu_backlog_em: Instante;
  concluido_em: Instante; arquivado_em: Instante; motivo_descarte: Texto; tamanho_declarado: Texto; titulo: Texto;
  granularidade: Texto; equipe: Texto; quadro_id: Texto; coluna_atual_id: Texto; excluido_em: Instante;
  eh_subtarefa: boolean | null; data_acordada: Texto; responsabilidade_atraso: Texto; origem_demanda: Texto;
  fase_deteccao: Texto; etapa_deteccao: Texto; severidade: Texto; origem_bug: Texto; causa_raiz: Texto; adicionado_apos_inicio_pai: boolean | null;
};
export type LinhaTransicao = {
  card_id: string; quadro_id: Texto; coluna_origem_id: Texto; coluna_destino_id: string; tipo_coluna: Texto;
  direcao: Texto; ocorrido_em: number;
};
/** Coluna da base real: além da definição vigente, o time do workflow dela (`ref_time_workflow` e `ref_time` vigentes). */
export type LinhaColunaReal = LinhaColuna & { equipe: Texto };
/** Uma versão de `ref_coluna` (todas as vigências), para o tipo da coluna no dia da transição (A4 da E2.67). */
export type LinhaVersaoColuna = { quadro_id: string; coluna_id: string; tipo_coluna: Texto; vigente_de: string; vigente_ate: Texto; motivo: Texto };
export type LinhaBloqueio = {
  card_id: string; motivo: Texto; coluna_em_que_bloqueou: Texto; fornecedor: Texto; inicio: Date; fim: Instante;
  duracao_horas_uteis: Texto;
};
export type LinhaColuna = {
  quadro_id: string; coluna_id: string; nome: string; tipo_coluna: Texto; papel: Texto; ordem: number; limite_wip: number | null;
};
export type LinhaChamado = {
  chamado_id: string; natureza: Texto; equipe: Texto; organizacao: Texto; tipo: Texto; categoria_sistema: Texto;
  excluido: boolean; status: Texto; impacto: Texto; urgencia: Texto; prioridade: Texto;
  prioridade_ajustada_manualmente: boolean; justificativa_informada: boolean; aberto_em: Instante; primeiro_atendimento_em: Instante;
  restaurado_em: Instante; data_finalizado: Instante; status_sla_r: Texto; status_sla_pa: Texto;
  motivo_escalacao: Texto; motivo_pendencia_atual: Texto; previsao_retorno: boolean | null; motivo_encerramento: Texto;
  avaliacao_problema: Texto; excecao_sla_registro_posterior: boolean; incidente_critico_coordenado: boolean;
  nivel_resolucao: Texto;
  /** F2 do Acelerato (ADR 0023): só o booleano (D-9) e o campo dos 90 dias (D-10); opcionais para a base semeada e os dublês antigos. */
  com_agente?: boolean; reincidente_90d?: Texto;
  /** Workflow único do chamado (D1, 1a); nulo = sem fluxo ou mais de um. Opcional para a base semeada e os dublês antigos. */
  fluxo?: Texto;
  /** Escala da prioridade (0040, pedido 105, E7.238): verdadeiro = escala P1 a P5 da matriz, falso = outra escala; nulo = sem prioridade ou ainda não reprojetada. Opcional para a base semeada e os dublês antigos. */
  escala_p?: boolean | null;
};
/** Instantes das tabelas grandes vêm como epoch ms (float8): o parser de `timestamptz` do driver custa mais que a consulta. */
export type LinhaEtapa = { chamado_id: string; etapa: string; entrada: number; saida: number | null; motivo_pendencia: Texto };

/** Cartões que já têm os campos essenciais (carga parcial não entra no cálculo). */
export const lerCards = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaCard[]> =>
  (await db.query<LinhaCard>(
    `SELECT card_id, tipo, classe_servico, sistema, area_solicitante, fornecedor, objetivo_estrategico, card_pai,
            criado_em, comprometido_em, iniciado_em, saiu_backlog_em, concluido_em, arquivado_em, motivo_descarte, tamanho_declarado,
            titulo, granularidade, equipe, quadro_id, coluna_atual_id, excluido_em, eh_subtarefa, data_acordada,
            responsabilidade_atraso, origem_demanda, fase_deteccao, etapa_deteccao, severidade, origem_bug, causa_raiz, adicionado_apos_inicio_pai
       FROM ${S.bm}.dim_card
      WHERE ${CORTE_CARDS}
      ORDER BY card_id`)).rows;

/**
 * Pedido 105 (O22, B8; ADR 0020 R6-6): o primeiro toque projetado em `dim_card` (`primeiro_toque_em`, `toque_situacao`; nenhuma é coluna de pessoa). Só `com_toque` (instante) e
 * `sem_toque` (`null`) entram no cálculo; `nao_lido`, `autor_pendente` (inclusive o card já encerrado, P2 = A) e `leitura_incompleta` ficam de fora, nunca como "sem toque".
 *  */
export type LinhaToque = { card_id: string; toque_situacao: string; primeiro_toque_em: Date | null };
export const lerToques = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaToque[]> =>
  (await db.query<LinhaToque>(
    `SELECT card_id, toque_situacao, primeiro_toque_em FROM ${S.bm}.dim_card
      WHERE ${CORTE_CARDS} AND toque_situacao IN ('com_toque', 'sem_toque') ORDER BY card_id`)).rows;

/** O22 (P2 = A): os cards fora da conta por leitura incompleta ou autor ainda não disponível (só situação; nenhuma coluna de pessoa). */
export type LinhaToqueFora = { card_id: string; toque_situacao: 'leitura_incompleta' | 'autor_pendente' };
export const lerToquesForaDoCalculo = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaToqueFora[]> =>
  (await db.query<LinhaToqueFora>(
    `SELECT card_id, toque_situacao FROM ${S.bm}.dim_card
      WHERE ${CORTE_CARDS} AND toque_situacao IN ('leitura_incompleta', 'autor_pendente') ORDER BY card_id`)).rows;
export const toqueForaDeLinhas = (linhas: readonly LinhaToqueFora[]): Record<string, 'leitura_incompleta' | 'autor_pendente'> =>
  Object.fromEntries(linhas.map((l) => [l.card_id, l.toque_situacao]));

/** Extensão `primeiroToque` da biblioteca a partir das linhas: `com_toque` = instante em ms; `sem_toque` = `null`; qualquer outra situação não entra (ausente = sem dado). */
export function primeiroToqueDeLinhas(linhas: readonly LinhaToque[]): Record<string, number | null> {
  const r: Record<string, number | null> = {};
  for (const l of linhas) {
    if (l.toque_situacao === 'com_toque' && l.primeiro_toque_em !== null) r[l.card_id] = l.primeiro_toque_em.getTime();
    else if (l.toque_situacao === 'sem_toque') r[l.card_id] = null;
  }
  return r;
}

/**
 * Pedido 105 (E7.499, D-T8 "A"): a janela de execução de cada Sprint (`dim_sprint`, sem a descartada ou excluída) e o vínculo dos filhos com ela (`fato_sprint_filho`). Só ids e
 * instantes (nenhuma coluna de pessoa nem título); o recorte, o teto de dias úteis e as sprints sem datas são da biblioteca.
 */
export type LinhaSprint = { sprint_id: string; inicio_em: Date | null; fim_em: Date | null };
export type LinhaSprintFilho = { sprint_id: string; filho_id: string };
export const lerSprints = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaSprint[]> =>
  (await db.query<LinhaSprint>(`SELECT sprint_id, inicio_em, fim_em FROM ${S.bm}.dim_sprint WHERE NOT descartada ORDER BY sprint_id`)).rows;
export const lerSprintFilhos = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaSprintFilho[]> =>
  (await db.query<LinhaSprintFilho>(
    `SELECT f.sprint_id, f.filho_id FROM ${S.bm}.fato_sprint_filho f JOIN ${S.bm}.dim_sprint s ON s.sprint_id = f.sprint_id
      WHERE NOT s.descartada
        AND f.filho_id IN (SELECT card_id FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS})
      ORDER BY f.sprint_id, f.filho_id`)).rows;

/**
 * Pedido 110, L6 (Q-10 refeita, Q-16): o histórico do prazo (`data_acordada`) dos cards de projeto, uma linha por versão de `dim_card_versao` (`vigente_de` e o prazo
 * como `AAAA-MM-DD`). Só leitura e só estas três colunas (nunca `responsaveis`, que é de pessoa). O instante do compromisso, a versão vigente nele e os replanejamentos
 * são da biblioteca (`calcularE6`); aqui nada é escolhido nem filtrado por data. Sem ORDER BY: a biblioteca ordena as versões de cada card.
 */
export type LinhaVersaoPrazo = { card_id: string; vigente_de: number; data_acordada: Texto };
export const lerPrazosDosProjetos = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaVersaoPrazo[]> =>
  (await db.query<LinhaVersaoPrazo>(
    `SELECT v.card_id, (extract(epoch FROM v.vigente_de) * 1000)::float8 AS vigente_de, to_char(v.data_acordada, 'YYYY-MM-DD') AS data_acordada
       FROM ${S.bm}.dim_card_versao v
       JOIN ${S.bm}.dim_card c ON c.card_id = v.card_id
      WHERE c.granularidade = 'projeto'
        AND v.card_id IN (SELECT card_id FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS})`)).rows;

/**
 * Pedido 110 (L7, Q-12): os vínculos `predecessor` de `fato_vinculo` para o T13. Só ids, o booleano `outro_quadro` (nulo = quadro do relacionado desconhecido) e instantes: nenhum
 * quadro nem equipe do outro lado, nenhuma coluna de pessoa nem título. A regra de contar o vínculo (anterior à coleta, visto depois, removido) é da biblioteca.
 */
export type LinhaVinculo = {
  card_id: string; card_relacionado_id: string; outro_quadro: boolean | null; criado_em: Date; removido_em: Date | null; anterior_a_coleta: boolean;
};
export const lerVinculos = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaVinculo[]> =>
  (await db.query<LinhaVinculo>(
    `SELECT card_id, card_relacionado_id, outro_quadro, criado_em, removido_em, anterior_a_coleta FROM ${S.bm}.fato_vinculo
      WHERE tipo_vinculo = 'predecessor' ORDER BY card_id, card_relacionado_id, criado_em`)).rows;

/**
 * K-549 F1d (plano 112 §8; ADR 0020, revisão 9): `dim_card.passagens`, o inteiro de passagens de mão por card, só os não nulos (nulo = sem dado, nunca zero). Só `card_id` e o inteiro:
 * nenhuma coluna de pessoa (`responsaveis` fica em `dim_card_versao` e não é lida). Quais cards entram e a faixa são da biblioteca (`calcularO26`).
 */
export type LinhaPassagens = { card_id: string; passagens: number };
export const lerPassagens = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaPassagens[]> =>
  (await db.query<LinhaPassagens>(
    `SELECT card_id, passagens::int AS passagens FROM ${S.bm}.dim_card
      WHERE ${CORTE_CARDS} AND passagens IS NOT NULL ORDER BY card_id`)).rows;

/**
 * Lê a view canônica (`vw_transicao_canonica`: todas as revision + webhooks sem par em `rec_transicao_par`), nunca `fato_transicao`
 * direto: a mesma transição gravada pela coleta e pelo webhook contaria em dobro (auditoria R1/C1).
 * Sem ORDER BY: a biblioteca ordena as transições de cada card (timestamp, destino, origem); ordenar no banco custaria um sort em disco.
 */
export const lerTransicoes = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente(), opcoes: { tipoResolvidoNaLeitura?: boolean } = {}): Promise<LinhaTransicao[]> =>
  (await db.query<LinhaTransicao>(
    // Base real (A4 da E2.67): `tipo_coluna` do fato é só auditoria; o tipo vale o da versão da coluna no dia, resolvido depois da leitura.
    `SELECT card_id, quadro_id, coluna_origem_id, coluna_destino_id, tipo_coluna, direcao,
            (extract(epoch FROM ocorrido_em) * 1000)::float8 AS ocorrido_em
       FROM ${S.bm}.vw_transicao_canonica
      WHERE ${opcoes.tipoResolvidoNaLeitura === true ? '' : 'tipo_coluna IS NOT NULL AND '}direcao IS NOT NULL`)).rows;

/**
 * K-757 L4 (ADR 0041 item 6): uma fonte só por base, nunca as duas somadas, nunca card a card. `tempos` quando a base tem carga inicial com sucesso do coletor que lê
 * `block_times` (`versaoColetor`, a `VERSAO_COLETOR` atual; a retomada só de mesma versão garante que todas as páginas leram a lista) e com `inicio_carga` no máximo em
 * `INICIO_DOS_DADOS`; antes disso, `comparacao` (via A). Linhas das duas fontes ficam gravadas (append-only); só a leitura escolhe.
 */
export const fonteDoBloqueio = async (db: Consultavel, versaoColetor: string, S: Esquemas = esquemasDoAmbiente()): Promise<'tempos' | 'comparacao'> => {
  const r = await db.query<{ parametros: unknown }>(
    `SELECT parametros FROM ${S.bm}.ctl_coleta
      WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial' AND status = 'sucesso' AND versao_coletor = $1`, [versaoColetor]);
  const cobre = r.rows.some((l) => {
    const p = InicioDaCarga.safeParse(l.parametros);
    return p.success && p.data.inicio_carga <= INICIO_DOS_DADOS;
  });
  return cobre ? 'tempos' : 'comparacao';
};

/**
 * Resultado da leitura de bloqueios: as linhas da fonte da base e a própria fonte. O corte de 01/11/2026 (ADR 0041 item 5, review A1 da L4) não vale no SQL: a fonte `tempos`
 * traz bloqueios desde 2025, e quem corta é a biblioteca (`cortarBloqueiosNoCorte`, T2.5), mantendo o tempo depois do corte. A `comparacao` nasce na primeira coleta e não precisa dele.
 */
export type BloqueiosLidos = { linhas: LinhaBloqueio[]; fonte: 'tempos' | 'comparacao' };
export const lerBloqueios = async (db: Consultavel, versaoColetor: string, S: Esquemas = esquemasDoAmbiente()): Promise<BloqueiosLidos> => {
  const fonte = await fonteDoBloqueio(db, versaoColetor, S);
  const linhas = (await db.query<LinhaBloqueio>(
    `SELECT card_id, motivo, coluna_em_que_bloqueou, fornecedor, inicio, fim, duracao_horas_uteis
       FROM ${S.bm}.fato_bloqueio
      WHERE motivo IS NOT NULL AND fonte = $1
      ORDER BY card_id, inicio, bloqueio_sk`, [fonte])).rows;
  return { linhas, fonte };
};

export const lerColunas = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaColuna[]> =>
  (await db.query<LinhaColuna>(
    `SELECT quadro_id, coluna_id, nome, tipo_coluna, papel, ordem, limite_wip
       FROM ${S.bm}.ref_coluna
      WHERE vigente_ate IS NULL
      ORDER BY quadro_id, ordem, coluna_id`)).rows;

/** Colunas vigentes da base real com o time do workflow (só quando a situação é `time`); coluna de workflow fora não tem time. */
export const lerColunasReais = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaColunaReal[]> =>
  (await db.query<LinhaColunaReal>(
    `SELECT c.quadro_id, c.coluna_id, c.nome, c.tipo_coluna, c.papel, c.ordem, c.limite_wip, t.nome AS equipe
       FROM ${S.bm}.ref_coluna c
       LEFT JOIN ${S.bm}.ref_time_workflow w ON w.workflow_id = c.workflow_id AND w.vigente_ate IS NULL AND w.situacao = 'time'
       LEFT JOIN ${S.bm}.ref_time t ON t.time_id = w.time_id AND t.vigente_ate IS NULL AND t.ativo = true
      WHERE c.vigente_ate IS NULL
      ORDER BY c.quadro_id, c.ordem, c.coluna_id`)).rows;

export const lerVersoesColuna = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaVersaoColuna[]> =>
  (await db.query<LinhaVersaoColuna>(
    `SELECT quadro_id, coluna_id, tipo_coluna, vigente_de::text AS vigente_de, vigente_ate::text AS vigente_ate, motivo
       FROM ${S.bm}.ref_coluna
      ORDER BY quadro_id, coluna_id, vigente_de`)).rows;

export const lerChamados = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaChamado[]> =>
  (await db.query<LinhaChamado>(
    `SELECT chamado_id, natureza, equipe, organizacao, tipo, categoria_sistema, excluido, status, impacto, urgencia,
            prioridade, prioridade_ajustada_manualmente, justificativa_informada, aberto_em, primeiro_atendimento_em, restaurado_em,
            data_finalizado, status_sla_r, status_sla_pa, motivo_escalacao, motivo_pendencia_atual, previsao_retorno,
            motivo_encerramento, avaliacao_problema, excecao_sla_registro_posterior, incidente_critico_coordenado,
            nivel_resolucao, com_agente, reincidente_90d, fluxo, escala_p
       FROM ${S.ac}.dim_chamado
      WHERE ${CORTE_CHAMADOS}
      ORDER BY chamado_id`)).rows;

/** Sem ORDER BY: a biblioteca ordena as etapas de cada chamado (entrada, etapa). */
export const lerEtapas = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaEtapa[]> =>
  (await db.query<LinhaEtapa>(
    `SELECT chamado_id, etapa, (extract(epoch FROM entrada) * 1000)::float8 AS entrada,
            (extract(epoch FROM saida) * 1000)::float8 AS saida, motivo_pendencia
       FROM ${S.ac}.fato_etapa_chamado`)).rows;

/* ---------- referência (config das métricas) ---------- */

export type LinhaDominio = { codigo: string; rotulo: string };
export type LinhaGlobal = { classe: string; valor: string; desde: string };
export type LinhaFicha = { card_id: string; ficha: Record<string, unknown> };
export type LinhaAlvo = { prioridade: string; prazo_pa_horas: string; unidade_pa: string; prazo_r_horas: string; unidade_r: string; exibir_pa: string | null; exibir_r: string | null };

/** Valor global (não por equipe) é gravado com equipe = '*' (convenção provisória; ver docs/architecture/server.md). */
export const EQUIPE_GLOBAL = '*';

export const lerDominio = async (db: Consultavel, campo: string, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaDominio[]> =>
  (await db.query<LinhaDominio>(
    `SELECT codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL ORDER BY ordem, codigo`, [campo])).rows;

/**
 * Os cinco fluxos do PROC (D2, P1 = B do dono): `ref_dominio` do Acelerato, campo `fluxo_proc`, vigente. Lista vazia = ainda não carregada
 * (o `ac:ref-sync` do dono); nada é presumido.
 */
export const lerFluxosProc = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> =>
  (await db.query<{ codigo: string }>(
    `SELECT codigo FROM ${S.ac}.ref_dominio WHERE campo = 'fluxo_proc' AND vigente_ate IS NULL ORDER BY ordem, codigo`)).rows.map((r) => r.codigo);

export const lerLimitesWip = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<{ equipe: string; limite: number }[]> =>
  (await db.query<{ equipe: string; limite: number }>(
    `SELECT equipe, limite FROM ${S.bm}.ref_limite_wip_fluxo WHERE vigente_ate IS NULL ORDER BY equipe`)).rows;

/**
 * Pedido 118 (K-621 e K-670; decisões 12a e 20a do 113): pessoas diferentes com horas nos cards de cada time nas últimas 4 semanas. Lê só a view agregada
 * `vw_pessoas_por_time` (definer, entrega `equipe` e a contagem; nunca `pessoa_ref` nem nome): o `dspd_api` não lê tabela com pessoa.
 */
export const lerPessoasPorTime = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<Record<string, number>> =>
  Object.fromEntries((await db.query<{ equipe: string; pessoas: number }>(
    `SELECT equipe, pessoas FROM ${S.bm}.vw_pessoas_por_time ORDER BY equipe`)).rows.map((x) => [x.equipe, Number(x.pessoas)]));

export const lerLimiteFrentes = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<number | null> => {
  const r = await db.query<{ limite: number }>(
    `SELECT limite FROM ${S.bm}.ref_limite_frentes WHERE vigente_ate IS NULL AND equipe = $1`, [EQUIPE_GLOBAL]);
  return r.rows[0]?.limite ?? null;
};

/** SLE publicado: percentil 85 (provisório), valor global. */
export const lerSle = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaGlobal[]> =>
  (await db.query<LinhaGlobal>(
    `SELECT classe_servico AS classe, dias_uteis AS valor, to_char(vigente_de, 'YYYY-MM-DD') AS desde
       FROM ${S.bm}.ref_sle WHERE vigente_ate IS NULL AND equipe = $1 AND percentil = 85 ORDER BY classe_servico`,
    [EQUIPE_GLOBAL])).rows;

/** Alocação acordada por natureza (a coluna `classe_servico` carrega a natureza; provisório). */
export const lerAlocacao = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaGlobal[]> =>
  (await db.query<LinhaGlobal>(
    `SELECT classe_servico AS classe, percentual AS valor, to_char(vigente_de, 'YYYY-MM-DD') AS desde
       FROM ${S.bm}.ref_alocacao_acordada WHERE vigente_ate IS NULL AND equipe = $1 ORDER BY classe_servico`,
    [EQUIPE_GLOBAL])).rows;

export const lerFichas = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaFicha[]> =>
  (await db.query<LinhaFicha>(
    `SELECT card_id, ficha FROM ${S.bm}.ref_ficha_resultado WHERE vigente_ate IS NULL ORDER BY card_id`)).rows;

export const lerAlvos = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<LinhaAlvo[]> =>
  (await db.query<LinhaAlvo>(
    `SELECT prioridade, prazo_pa_horas, unidade_pa, prazo_r_horas, unidade_r, exibir_pa, exibir_r FROM ${S.ac}.ref_alvo_prioridade
      WHERE vigente_ate IS NULL ORDER BY prioridade`)).rows;

/** Mesmo formato do `ParametrosCarga` da coleta (`businessmap/coleta.ts`): só o `inicio_carga` interessa aqui. */
const InicioDaCarga = z.object({ inicio_carga: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });

/**
 * K-545 (O22): a carga do passado do primeiro toque terminou = existe execução `carga_toque` do tipo `carga` com sucesso e `pendentes = 0` (gravado pelo coletor ao fechar).
 * Execução que parou pela janela fecha com sucesso e pendentes > 0: não conta. Só lê `ctl_coleta` (sem migração nem GRANT novo).
 */
export const lerCargaToqueConcluida = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<boolean> => {
  const r = await db.query<{ concluida: unknown }>(
    `SELECT EXISTS (
       SELECT 1 FROM ${S.bm}.ctl_coleta
        WHERE tarefa = 'carga_toque' AND parametros ->> 'tipo' = 'carga' AND status = 'sucesso'
          AND parametros ->> 'pendentes' ~ '^[0-9]+$' AND (parametros ->> 'pendentes')::int = 0) AS concluida`);
  return r.rows[0]?.concluida === true;
};

/**
 * O22 (fix 113, E18.29): id da última execução de leitura do primeiro toque (`carga_toque`, sucesso ou parcial) que gravou projeção em `dim_card`.
 * Entra na versão de carga do BusinessMap: sem isso, a carga do toque terminar não invalidava o cache e o O22 seguia "aguardando a carga".
 * Só lê `ctl_coleta` (sem migração nem GRANT novo); só o id, nunca parâmetro.
 */
export const lerUltimoToqueGravado = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string> => {
  const r = await db.query<{ coleta_id: unknown }>(
    `SELECT max(coleta_id) AS coleta_id FROM ${S.bm}.ctl_coleta WHERE tarefa = 'carga_toque' AND status IN ('sucesso', 'parcial') AND finalizado_em IS NOT NULL`);
  const v = r.rows[0]?.coleta_id;
  return v === null || v === undefined ? '0' : String(v);
};

/**
 * Pedido 077 (L3a): início do histórico do BusinessMap = menor `inicio_carga` das cargas iniciais de cards com sucesso (o apontamento nunca
 * entra: sua tarefa é outra). O `min` se toma aqui, sobre as linhas válidas; linha inválida é ignorada e só a contagem sai (nunca o conteúdo).
 */
export const lerHistoricoDesdeBM = async (db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<{ desde: string | undefined; ignoradas: number }> => {
  const linhas = (await db.query<{ parametros: unknown }>(
    `SELECT parametros FROM ${S.bm}.ctl_coleta
      WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial' AND status = 'sucesso'`)).rows;
  const validas = linhas.flatMap((l) => {
    const p = InicioDaCarga.safeParse(l.parametros);
    return p.success ? [p.data.inicio_carga] : [];
  });
  return { desde: validas.sort()[0], ignoradas: linhas.length - validas.length };
};
