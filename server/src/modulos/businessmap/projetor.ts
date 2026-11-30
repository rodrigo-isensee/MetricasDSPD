import { MOTIVO_NAO_CLASSIFICADO } from '@metricas-dspd/contratos';
import { CALENDARIO_PADRAO, criarCalendario, horasUteisEntre, type Calendario } from '@metricas-dspd/metricas/core';
import type { QueryResultRow } from 'pg';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../plataforma/db/pool.js';
import { comTravaDaFonte } from '../../plataforma/db/trava.js';
import { lerCalendarioVigente } from '../referencia/index.js';
import { COLUNAS_LISTA } from './allow-list.js';
import { derivarBloqueios, derivarBloqueiosPorTempos, type VersaoBloqueio } from './bloqueios.js';
import { ErroColetaBm, exigirEsquemaSemSeed } from './coleta.js';
import {
  CAMPO_CUSTOMIZADO, CAMPO_ETAPA_DETECCAO_COLUNA, CAMPO_FASE_DETECCAO_COLUNA, CAMPO_MOTIVO_BLOQUEIO, CAMPO_PRIORIDADE_SEVERIDADE, CAMPO_TAMANHO_REGUA, colunasDosCampos, etapasDeLinhas, fasesDeLinhas, motivosDeLinhas, prioridadesDeLinhas, reguaDeLinhas, type LinhaRefDominio,
} from './dominio-businessmap.js';
import { etapaDeDeteccao, faseDeDeteccao, TIPOS_DE_BUG, type TransicaoDoPai } from './fase-deteccao.js';
import { projetarPassagens } from './projetar-passagens.js';
import { gravarResponsaveis, COLUNAS_VERSAO } from './responsaveis.js';
import { projetarToque } from './toque-gravacao.js';
import { lerTipoProjetoVigente } from './referencia.js';
import { derivarVinculos, type VinculoProjetado } from './vinculos.js';
import {
  agrupar, diaDe, instanteDoBm, noDia, projetarCard, type CardProjetado, type EntradaCard, type LinhaColuna, type LinhaTime, type LinhaTimeWorkflow,
  type LinhaTipo, type LinhaWorkflow, type Referencia, type ReguaTamanho, type TransicaoStg,
} from './normalizador.js';

// F4 do plano 052 (K-182): projetor do BusinessMap, do staging (append-only) para `evt_card`, `fato_transicao` (fonte `revision`),
// `dim_card` e `dim_card_versao` (SCD2, ADR 0016, U-1 e U-2). Roda DEPOIS da coleta, por comando manual (H-20), sob a trava da fonte.
// Idempotente: fato e versão só entram se ainda não existem (ON CONFLICT DO NOTHING, versão só se algum atributo mudou), `dim_card` é
// projeção refeita por card. Nunca escreve nome: `dim_responsavel` é do coletor (F3) e nem consta das tabelas que a reconstrução limpa
// (DT-1). Não tem cliente HTTP: reprojetar nunca chama o BusinessMap (nem `/users`).

export const VERSAO_PROJETOR = 'bm-f4/6';
export const TAMANHO_LOTE = 500;
/** DT-1: a reconstrução limpa SÓ estas tabelas. As outras (evt, versão, fato de transição) são append-only e se completam por idempotência; `fato_bloqueio` é atualizado (fim, duração, motivo), nunca apagado; `dim_responsavel` nunca. */
export const TABELAS_LIMPAS_NA_RECONSTRUCAO = ['dim_card'] as const;

export type ResponsaveisDoCard = ReadonlyMap<string, readonly string[] | null>;

export interface DepsProjecao {
  /** Papel `dspd_coletor`. */
  pool: PoolLike;
  S?: Esquemas;
  agora: () => Date;
  /** Responsáveis lidos em memória pela coleta da MESMA execução (I-2, ADR 0020 4b); sem isso, o valor já gravado não muda. */
  responsaveis?: ResponsaveisDoCard;
  /** Limpa `TABELAS_LIMPAS_NA_RECONSTRUCAO` antes de projetar tudo de novo a partir da staging. */
  reconstruir?: boolean;
  /** Chave BM_TIPOS_NOME_REAL ligada: `dim_card.tipo` grava o nome real; ausente ou falso, a categoria agregada (P-113-TIPOS = 2a). */
  tiposNomeReal?: boolean;
}

export interface ResultadoProjecao {
  coletaId: number;
  cards: number;
  /** Cards sem data de criação utilizável: ficam só no staging. */
  semCriacao: number;
  versoes: number;
  eventos: { lidos: number; inseridos: number };
  transicoes: { lidas: number; inseridas: number; semInstante: number };
  bloqueios: { lidos: number; inseridos: number };
  /** Lote 4b: `fato_bloqueio` montado dos eventos (inseridos = novos ou com fim, duração ou motivo mudados). */
  fatosBloqueio: { lidos: number; inseridos: number };
  /** Por motivo, a quantidade de cards (nunca id de card nem valor). */
  notas: Record<string, number>;
  responsaveisGravados: number;
  /** 105 (E7.499): sprints projetadas em `dim_sprint` e vínculos filho-Sprint lidos e inseridos em `fato_sprint_filho` (só contagens). */
  sprints: { projetadas: number };
  vinculosSprint: { lidos: number; inseridos: number };
  /** 110 (L7, Q-12): vínculos predecessor lidos do staging e inseridos em `fato_vinculo` (só contagens). */
  vinculos: { lidos: number; inseridos: number };
  /** 105 e 113 (K-623b L2b): bugs cuja fase ou etapa de detecção mudou (primeira carga ou troca de linha da tabela) e foi regravada, um por bug. */
  deteccoesGravadas: number;
  /** 105 (segurança A1): linhas da régua de tamanho ignoradas por time inexistente em `ref_time` (só a contagem; nunca o time nem o valor). */
  reguaLinhasDescartadas: number;
  /** K-549 F1c (O26): cards do lote com e sem `dim_card.passagens` (só contagens; nunca id nem conjunto). */
  passagens: { comDado: number; semDado: number };
}

type Valor = string | number | boolean | Date | readonly string[] | null;

const linhas = <T extends QueryResultRow>(db: Consultavel, texto: string, valores: unknown[] = []): Promise<T[]> => db.query<T>(texto, valores).then((r) => r.rows);

/** 105 (E7.102): a régua só vale para time que existe na referência de times; linha de time desconhecido é ignorada (o time dela fica "sem régua"). */
export function reguaSoDeTimesDaReferencia(r: ReguaTamanho, existentes: ReadonlySet<string>): ReguaTamanho {
  return {
    faixas: new Map([...r.faixas].filter(([chave]) => existentes.has(chave.slice(0, chave.indexOf(':'))))),
    times: new Set([...r.times].filter((t) => existentes.has(t))),
  };
}

/** Referência inteira (todas as vigências) em memória: as tabelas são pequenas (ADR 0016). */
/** `reguaLinhasDescartadas` (105, segurança A1): linhas válidas da régua ignoradas por time inexistente na referência de times; só a contagem, para o relatório da projeção. */
export async function carregarReferencia(db: Consultavel, S: Esquemas): Promise<Referencia & { reguaLinhasDescartadas: number }> {
  // uma conexão só, dentro da transação: as leituras são em série
  const colunas = await linhas<LinhaColuna>(db, `SELECT quadro_id, coluna_id, workflow_id, section, eh_descarte, papel, tipo_coluna, ordem, motivo, vigente_de, vigente_ate FROM ${S.bm}.ref_coluna`);
  const workflows = await linhas<LinhaWorkflow>(db, `SELECT quadro_id, workflow_id, nivel, motivo, vigente_de, vigente_ate FROM ${S.bm}.ref_workflow`);
  const timesDoWorkflow = await linhas<LinhaTimeWorkflow>(db, `SELECT workflow_id, time_id, situacao, motivo, vigente_de, vigente_ate FROM ${S.bm}.ref_time_workflow`);
  const times = await linhas<LinhaTime>(db, `SELECT time_id, nome, motivo, vigente_de, vigente_ate FROM ${S.bm}.ref_time`);
  const tipos = await linhas<LinhaTipo>(db, `SELECT tipo_id, nome, eh_item, categoria, vigente_de, vigente_ate FROM ${S.bm}.ref_tipo_card`);
  // L2-b: só a ligação `field_id` -> coluna, vigente, validada de novo (A4); os valores já foram reduzidos a código pelo coletor
  const campos = await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_CUSTOMIZADO]);
  // C8a: mapa `priority` -> severidade, vigente, validado de novo; sem linhas, nenhuma severidade é projetada
  const prioridades = await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_PRIORIDADE_SEVERIDADE]);
  // 105 (E7.5): tabela coluna -> fase de detecção do bug, vigente, validada de novo; sem linhas, nenhum bug tem fase
  const fases = await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_FASE_DETECCAO_COLUNA]);
  // 113 (K-623b L2b): tabela coluna -> etapa do bug, vigente, validada de novo; sem linhas, nenhum bug tem etapa
  const etapas = await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_ETAPA_DETECCAO_COLUNA]);
  // 105 (E7.102): régua de tamanho por time (`<time_id>:<size>` -> faixa), vigente, validada de novo; sem linhas, nenhum card tem tamanho
  const regua = await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_TAMANHO_REGUA]);
  const reguaLida = reguaDeLinhas(regua);
  const reguaTamanho = reguaSoDeTimesDaReferencia(reguaLida, new Set(times.map((t) => String(t.time_id))));
  return {
    colunas: agrupar(colunas, (c) => `${c.quadro_id}|${c.coluna_id}`),
    workflows: agrupar(workflows, (w) => `${w.quadro_id}|${w.workflow_id}`),
    timesDoWorkflow: agrupar(timesDoWorkflow, (t) => t.workflow_id),
    times: agrupar(times, (t) => String(t.time_id)),
    tipos: agrupar(tipos, (t) => t.tipo_id),
    camposLista: colunasDosCampos(campos),
    prioridades: prioridadesDeLinhas(prioridades),
    fasesDeteccao: fasesDeLinhas(fases),
    etapasDeteccao: etapasDeLinhas(etapas),
    reguaTamanho,
    tipoProjeto: await lerTipoProjetoVigente(db, S),
    reguaLinhasDescartadas: reguaLida.faixas.size - reguaTamanho.faixas.size,
  };
}

type LinhaStaging = { stg_sk: string; id_origem: string; payload: Record<string, unknown>; excluido_detectado: boolean; fora_do_recorte: boolean; coletado_em: Date };
type VersaoAtual = Record<string, unknown> & { card_id: string; vigente_de: Date; responsaveis: string[] | null };

/** Insere em lote (`INSERT ... VALUES`, parâmetros sempre posicionais). Devolve as linhas realmente inseridas. */
async function inserir(
  db: Consultavel, tabela: string, colunas: readonly string[], registros: readonly (readonly Valor[])[], sufixo: string,
): Promise<number> {
  let total = 0;
  for (let i = 0; i < registros.length; i += TAMANHO_LOTE) {
    const valores: Valor[] = [];
    const grupos = registros.slice(i, i + TAMANHO_LOTE).map((l) => `(${l.map((v, k) => { valores.push(v); return colunas[k] === 'responsaveis' ? `$${valores.length}::text[]` : `$${valores.length}`; }).join(', ')})`);
    const r = await db.query(`INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES ${grupos.join(', ')} ${sufixo}`, valores);
    total += r.rowCount ?? 0;
  }
  return total;
}

/** Transições do card como o staging as guarda: uma linha por (coluna, entrada); a mais nova vence (a fechada vem depois da aberta). */
function transicoesDoStaging(linhasRev: readonly { payload: Record<string, unknown> }[], contagem: { semInstante: number }): TransicaoStg[] {
  const porChave = new Map<string, TransicaoStg>();
  for (const r of linhasRev) {
    const p = r.payload;
    const inicio = instanteDoBm(p.start);
    const coluna = typeof p.column_id === 'number' || typeof p.column_id === 'string' ? String(p.column_id) : null;
    if (inicio === null || coluna === null) { contagem.semInstante += 1; continue; }
    const texto = (v: unknown): string | null => (typeof v === 'number' || typeof v === 'string' ? String(v) : null);
    porChave.set(`${coluna}|${inicio}`, { coluna, inicio, quadro: texto(p.board_id), workflow: texto(p.workflow_id) });
  }
  return [...porChave.values()];
}

const IGUAIS = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

type LinhaVersaoBloqueio = {
  id_origem: string; coletado_em: Date; excluido_detectado: boolean; is_blocked: unknown; block_reason_id: unknown; column_id: unknown;
  archived_at: unknown; custom_fields: unknown; block_times: unknown;
};

/** Notas da via B com o mesmo nome de nota da via A: ganham o prefixo `b_` para os contadores das duas fontes não se somarem (`entidade` tem 40 caracteres). */
const NOTAS_COMUNS_AS_DUAS_VIAS = new Set(['motivo_ausente', 'motivo_codigo_invalido', 'campo_sem_selecao', 'campo_fora_do_dominio']);
/** Contador da nota da via B: as quatro comuns às duas vias levam `bloqueio_b_`; a que já nasce `bloqueio_*` não prefixa de novo. */
export function chaveNotaViaTempos(nota: string): string {
  if (nota.startsWith('bloqueio_')) return nota;
  return `bloqueio_${NOTAS_COMUNS_AS_DUAS_VIAS.has(nota) ? 'b_' : ''}${nota}`;
}

/**
 * Lote 4a (075, ADR 0029) e K-757 L3 (ADR 0041): as versões do `stg_card` só com os campos usados (nunca o payload inteiro) viram `evt_bloqueio`, append-only.
 * Duas derivações lado a lado: via A (`is_blocked` entre versões, fonte `comparacao`) e via B (`block_times`, fonte `tempos`); o `id_origem` de cada uma tem identidade própria.
 */
async function gravarBloqueios(db: Consultavel, S: Esquemas, ids: readonly string[], ref: Referencia, coletaId: number, inicio: Date, acc: ResultadoProjecao): Promise<void> {
  const versoes = await linhas<LinhaVersaoBloqueio>(db,
    `SELECT id_origem, coletado_em, excluido_detectado, payload -> 'is_blocked' AS is_blocked, payload -> 'block_reason_id' AS block_reason_id,
      payload -> 'column_id' AS column_id, payload -> 'archived_at' AS archived_at, payload -> 'custom_fields' AS custom_fields,
      payload -> 'block_times' AS block_times
      FROM ${S.bm}.stg_card WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk`, [ids]);
  const porColuna = agrupar([...ref.colunas.values()].flat(), (c) => c.coluna_id);
  const marco = (quando: (c: LinhaColuna) => boolean) => (coluna: string, em: string): boolean => { const c = noDia(porColuna.get(coluna), diaDe(Date.parse(em)), []); return c !== undefined && quando(c); };
  const marcos = { entrega: marco((c) => c.papel === 'entrega'), descarte: marco((c) => c.eh_descarte) };
  const porCard = new Map<string, VersaoBloqueio[]>();
  for (const v of versoes) {
    const arquivado = instanteDoBm(v.archived_at);
    porCard.set(v.id_origem, [...(porCard.get(v.id_origem) ?? []), {
      cardId: v.id_origem, coletadoEm: new Date(v.coletado_em).toISOString(), isBlocked: v.is_blocked, blockReasonId: v.block_reason_id, columnId: v.column_id,
      archivedAt: arquivado === null ? undefined : new Date(arquivado).toISOString(), excluidoDetectado: v.excluido_detectado, customFields: v.custom_fields, blockTimes: v.block_times,
    }]);
  }
  const registros: (readonly Valor[])[] = [];
  for (const [cardId, vs] of porCard) {
    const r = derivarBloqueios(vs, marcos, ref.camposLista);
    for (const n of new Set(r.notas)) acc.notas[`bloqueio_${n}`] = (acc.notas[`bloqueio_${n}`] ?? 0) + 1;
    for (const e of r.eventos) registros.push([cardId, e.idOrigem, e.tipo, e.motivoCodigo, e.colunaId, e.fornecedorCodigo, new Date(e.ocorridoEm), inicio, coletaId, 'comparacao']);
    const t = derivarBloqueiosPorTempos(vs, marcos, ref.camposLista);
    for (const n of new Set(t.notas)) { const k = chaveNotaViaTempos(n); acc.notas[k] = (acc.notas[k] ?? 0) + 1; }
    for (const e of t.eventos) registros.push([cardId, e.idOrigem, e.tipo, e.motivoCodigo, e.colunaId, e.fornecedorCodigo, new Date(e.ocorridoEm), inicio, coletaId, 'tempos']);
  }
  acc.bloqueios.lidos += registros.length;
  acc.bloqueios.inseridos += await inserir(db, `${S.bm}.evt_bloqueio`, ['card_id', 'id_origem', 'tipo', 'motivo_codigo', 'coluna_id', 'fornecedor_codigo', 'ocorrido_em', 'coletado_em', 'coleta_id', 'fonte'],
    registros, 'ON CONFLICT ON CONSTRAINT uq_evt_bloqueio DO NOTHING');
}

type ContextoFato = { motivos: ReadonlyMap<string, string>; cal: Calendario };

/** Mapa de motivos (domínio `motivo_bloqueio`, Lote 3) e calendário vigente do fluxo (ADR 0027), lidos uma vez por projeção. */
async function contextoDoFato(db: Consultavel, S: Esquemas): Promise<ContextoFato> {
  const motivos = motivosDeLinhas(await linhas<LinhaRefDominio>(db, `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_MOTIVO_BLOQUEIO]));
  const ref = await lerCalendarioVigente(db, S, 'businessmap', 'fluxo');
  return { motivos, cal: ref === null ? CALENDARIO_PADRAO : criarCalendario({ feriados: new Set(ref.feriados), offsetMinutos: ref.offsetMinutos }) };
}

/** Lote 4b (075): `fato_bloqueio` dos eventos já gravados (início e fim), com o mapa e o calendário vigentes; só escreve o que é novo ou mudou, sem DELETE. */
async function montarFatosBloqueio(db: Consultavel, S: Esquemas, ids: readonly string[], ctx: ContextoFato, coletaId: number, inicio: Date, acc: ResultadoProjecao): Promise<void> {
  const eventos = await linhas<{ card_id: string; id_origem: string; motivo_codigo: string | null; coluna_id: string | null; fornecedor_codigo: string | null; fonte: string; ini: Date; fim: Date | null }>(db,
    `SELECT i.card_id, i.id_origem, i.fonte, i.motivo_codigo, i.coluna_id, i.fornecedor_codigo, i.ocorrido_em AS ini, f.ocorrido_em AS fim FROM ${S.bm}.evt_bloqueio i
      LEFT JOIN ${S.bm}.evt_bloqueio f ON f.card_id = i.card_id AND f.id_origem = i.id_origem AND f.tipo = 'fim'
      WHERE i.tipo = 'inicio' AND i.card_id = ANY($1::text[])`, [ids]);
  const horas = (e: { ini: Date; fim: Date | null }): number | null => (e.fim === null ? null : Math.round(horasUteisEntre(new Date(e.ini).getTime(), new Date(e.fim).getTime(), ctx.cal) * 100) / 100);
  const fatos = eventos.map((e) => [e.card_id, e.id_origem, ctx.motivos.get(e.motivo_codigo ?? '') ?? MOTIVO_NAO_CLASSIFICADO, e.coluna_id, e.fornecedor_codigo, e.ini, e.fim, horas(e), inicio, coletaId, e.fonte] as const);
  acc.fatosBloqueio.lidos += fatos.length;
  // o projeto proíbe DO UPDATE: UPDATE só do que mudou (fim, duração ou motivo), depois INSERT do que falta; nunca DELETE
  const col = (i: number): unknown[] => fatos.map((f) => f[i]);
  acc.fatosBloqueio.inseridos += Number((await db.query(
    `UPDATE ${S.bm}.fato_bloqueio AS f SET fim = v.fim, duracao_horas_uteis = v.horas, motivo = v.motivo, atualizado_por_coleta_id = $6
      FROM unnest($1::text[], $2::text[], $3::text[], $4::timestamptz[], $5::numeric[]) AS v(card_id, id_origem, motivo, fim, horas)
      WHERE f.card_id = v.card_id AND f.id_origem = v.id_origem AND (f.fim, f.duracao_horas_uteis, f.motivo) IS DISTINCT FROM (v.fim, v.horas, v.motivo)`,
    [col(0), col(1), col(2), col(6), col(7), coletaId])).rowCount);
  acc.fatosBloqueio.inseridos += await inserir(db, `${S.bm}.fato_bloqueio`,
    ['card_id', 'id_origem', 'motivo', 'coluna_em_que_bloqueou', 'fornecedor', 'inicio', 'fim', 'duracao_horas_uteis', 'coletado_em', 'atualizado_por_coleta_id', 'fonte'], fatos,
    'ON CONFLICT ON CONSTRAINT uq_fato_bloqueio DO NOTHING');
}

async function projetarLote(
  db: Consultavel, S: Esquemas, ids: readonly string[], ref: Referencia, d: DepsProjecao, coletaId: number, inicio: Date,
  acc: ResultadoProjecao, ctx: ContextoFato,
): Promise<void> {
  const stg = await linhas<LinhaStaging>(db,
    `SELECT DISTINCT ON (id_origem) stg_sk, id_origem, payload, excluido_detectado, fora_do_recorte, coletado_em FROM ${S.bm}.stg_card
      WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk DESC`, [ids]);
  // K-567 (A2): a cadeia de marcas de cada card (só marca e instante, sem payload), para os eventos de exclusão e de volta
  const cadeia = new Map<string, { excluidoDetectado: boolean; coletadoEm: Date }[]>();
  for (const v of await linhas<{ id_origem: string; excluido_detectado: boolean; coletado_em: Date }>(db,
    `SELECT id_origem, excluido_detectado, coletado_em FROM ${S.bm}.stg_card WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk`, [ids])) {
    cadeia.set(v.id_origem, [...(cadeia.get(v.id_origem) ?? []), { excluidoDetectado: v.excluido_detectado, coletadoEm: new Date(v.coletado_em) }]);
  }
  const revisoes = await linhas<{ card_id: string; payload: Record<string, unknown> }>(db,
    `SELECT card_id, payload FROM ${S.bm}.stg_revision WHERE card_id = ANY($1::text[]) AND payload ->> 'start' IS NOT NULL ORDER BY revision_sk`, [ids]);
  const revDe = new Map<string, { payload: Record<string, unknown> }[]>();
  for (const r of revisoes) revDe.set(r.card_id, [...(revDe.get(r.card_id) ?? []), r]);

  const paisPedidos = new Set<string>();
  for (const l of stg) for (const v of Array.isArray(l.payload.linked_cards) ? (l.payload.linked_cards as { card_id?: unknown; link_type?: unknown }[]) : []) {
    if ((v?.link_type === 'parent' || v?.link_type === 'relative') && (typeof v.card_id === 'number' || typeof v.card_id === 'string')) paisPedidos.add(String(v.card_id));
  }
  const tiposDosPais = new Map<string, string>();
  if (paisPedidos.size > 0) {
    for (const p of await linhas<{ id_origem: string; tipo: string | null }>(db,
      `SELECT DISTINCT ON (id_origem) id_origem, payload ->> 'type_id' AS tipo FROM ${S.bm}.stg_card WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk DESC`, [[...paisPedidos]])) {
      if (p.tipo !== null) tiposDosPais.set(p.id_origem, p.tipo);
    }
  }

  const projetados: { stg: LinhaStaging; p: CardProjetado }[] = [];
  for (const l of stg) {
    acc.cards += 1;
    const entrada: EntradaCard = {
      id: l.id_origem, card: l.payload, coletadoEm: new Date(l.coletado_em), excluidoDetectado: l.excluido_detectado, foraDoRecorte: l.fora_do_recorte, cadeiaDeMarcas: cadeia.get(l.id_origem) ?? [],
      transicoes: transicoesDoStaging(revDe.get(l.id_origem) ?? [], acc.transicoes), tipoDoPai: (id) => tiposDosPais.get(id),
    };
    const p = projetarCard(entrada, ref);
    if (p === null) { acc.semCriacao += 1; continue; }
    for (const n of new Set(p.notas)) acc.notas[n] = (acc.notas[n] ?? 0) + 1;
    projetados.push({ stg: l, p });
  }
  const ok = projetados.map((x) => x.p.dim.card_id);

  // fatos append-only: só entra o que ainda não existe
  const ev = projetados.flatMap((x) => x.p.eventos);
  acc.eventos.lidos += ev.length;
  acc.eventos.inseridos += await inserir(db, `${S.bm}.evt_card`, ['card_id', 'tipo', 'ocorrido_em', 'coletado_em', 'coleta_id'],
    ev.map((e) => [e.card_id, e.tipo, e.ocorrido_em, inicio, coletaId]), 'ON CONFLICT ON CONSTRAINT uq_evt_card DO NOTHING');
  const tr = projetados.flatMap((x) => x.p.transicoes);
  acc.transicoes.lidas += tr.length;
  acc.transicoes.inseridas += await inserir(db, `${S.bm}.fato_transicao`,
    ['card_id', 'quadro_id', 'coluna_origem_id', 'coluna_destino_id', 'tipo_coluna', 'direcao', 'fonte', 'id_origem', 'ocorrido_em', 'coletado_em', 'coleta_id'],
    tr.map((t) => [t.card_id, t.quadro_id, t.coluna_origem_id, t.coluna_destino_id, t.tipo_coluna, t.direcao, 'revision', t.id_origem, t.ocorrido_em, inicio, coletaId]),
    'ON CONFLICT ON CONSTRAINT uq_fato_transicao DO NOTHING');
  await gravarBloqueios(db, S, ids, ref, coletaId, inicio, acc);
  await montarFatosBloqueio(db, S, ids, ctx, coletaId, inicio, acc);
  if (ok.length === 0) return;

  // versão vigente de cada card (SCD2): só entra versão nova se algum atributo mudou
  const atuais = new Map((await linhas<VersaoAtual>(db,
    `SELECT DISTINCT ON (card_id) card_id, vigente_de, responsaveis, ${COLUNAS_VERSAO.join(', ')} FROM ${S.bm}.dim_card_versao
      WHERE card_id = ANY($1::text[]) ORDER BY card_id, vigente_de DESC`, [ok])).map((v) => [v.card_id, v]));
  const existentes = new Map((await linhas<{ card_id: string; responsaveis: string[] }>(db,
    `SELECT card_id, responsaveis FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [ok])).map((v) => [v.card_id, v.responsaveis]));
  const doColetor = d.responsaveis;
  const respDe = (id: string): string[] => {
    const novo = doColetor?.get(id);
    return novo !== undefined && novo !== null ? [...novo] : (existentes.get(id) ?? atuais.get(id)?.responsaveis ?? []);
  };

  const novasVersoes: (readonly Valor[])[] = [];
  for (const { stg: l, p } of projetados) {
    const atual = atuais.get(l.id_origem);
    const dim = p.dim as unknown as Record<string, unknown>;
    // 105: a fase de detecção é projetada depois (`projetarFasesDeteccao`); aqui o valor já gravado na versão vigente passa adiante, sem sobrescrever a história
    p.dim.fase_deteccao = typeof atual?.fase_deteccao === 'string' ? atual.fase_deteccao : null;
    // 113 (K-623b L2b): a etapa é projetada na mesma passada da fase e preservada do mesmo jeito
    p.dim.etapa_deteccao = typeof atual?.etapa_deteccao === 'string' ? atual.etapa_deteccao : null;
    // K916-B1 (119): `numeric` volta do pg como texto ("8.80"); o número do card é 8.8. Compara como número, senão toda projeção abriria versão nova
    if (atual !== undefined && atual.esforco_declarado !== null && atual.esforco_declarado !== undefined) atual.esforco_declarado = Number(atual.esforco_declarado);
    if (atual !== undefined && COLUNAS_VERSAO.every((c) => IGUAIS(atual[c], dim[c]))) continue;
    // vigente_de é o instante da coleta que viu a versão; nunca anterior nem igual à versão que ela substitui (a chave é card e vigente_de)
    const minimo = atual === undefined ? 0 : new Date(atual.vigente_de).getTime() + 1;
    const vigenteDe = new Date(Math.max(new Date(l.coletado_em).getTime(), minimo));
    novasVersoes.push([l.id_origem, vigenteDe, l.stg_sk, ...COLUNAS_VERSAO.map((c) => (dim[c] ?? null) as Valor), respDe(l.id_origem), inicio, coletaId]);
  }
  acc.versoes += await inserir(db, `${S.bm}.dim_card_versao`, ['card_id', 'vigente_de', 'stg_card_sk', ...COLUNAS_VERSAO, 'responsaveis', 'coletado_em', 'coleta_id'],
    novasVersoes, 'ON CONFLICT ON CONSTRAINT uq_dim_card_versao DO NOTHING');

  // dim_card: projeção, refeita por card (a história fica no staging e em dim_card_versao); `responsaveis` nunca vem do staging
  await db.query(`DELETE FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [ok]);
  const COLUNAS_DIM = ['card_id', 'tipo', 'card_pai', 'criado_em', 'comprometido_em', 'iniciado_em', 'saiu_backlog_em', 'concluido_em', 'arquivado_em', 'motivo_descarte', 'titulo',
    'granularidade', 'equipe', 'quadro_id', 'coluna_atual_id', 'excluido_em', 'fora_do_recorte', 'data_acordada', 'classe_servico', 'fase_deteccao', 'etapa_deteccao', 'origem_bug', 'severidade', 'tamanho_declarado', 'esforco_declarado', ...COLUNAS_LISTA] as const;
  await inserir(db, `${S.bm}.dim_card`, [...COLUNAS_DIM, 'responsaveis', 'coletado_em', 'atualizado_por_coleta_id'],
    projetados.map(({ p }) => [...COLUNAS_DIM.map((c) => (p.dim as unknown as Record<string, Valor>)[c] ?? null), respDe(p.dim.card_id), inicio, coletaId]), '');
  // 105 (O22, B7b, R6-6): o DELETE + INSERT acima zera o primeiro toque; ele se refaz da staging e do controle do toque, sem chamar a API
  await projetarToque(db, S, ok);
  await projetarSprints(db, S, ok, projetados.map((x) => x.p), inicio, coletaId, acc);
  await projetarVinculos(db, S, ok, coletaId, inicio, acc);

  // I-2: na mesma execução, o conjunto lido pela coleta (muda de dono sem mudar o staging); `null` não sobrescreve nada
  for (const { stg: l } of projetados) {
    const r = doColetor?.get(l.id_origem);
    if (r === undefined || r === null) continue;
    const g = await gravarResponsaveis(db, { cardId: l.id_origem, responsaveis: [...r], stgCardSk: l.stg_sk, vigenteDe: inicio, coletaId, agora: inicio }, S);
    if (g.versao || g.dimCard) acc.responsaveisGravados += 1;
  }

  // K-549 F1c (R9-7): por último, depois do DELETE + INSERT de `dim_card` e das versões novas de responsáveis; lê só o banco, uma leitura e uma gravação por lote
  const pas = await projetarPassagens(db, S, ok);
  acc.passagens.comDado += pas.comDado;
  acc.passagens.semDado += pas.semDado;
}

/**
 * 105 (E7.499, D-T8 "A"): `dim_sprint` (projeção do card Sprint, refeita por card: um card que deixou de ser Sprint sai) e `fato_sprint_filho` (vínculo filho -> Sprint, append-only:
 * só entra o par que ainda não existe, nada é apagado nem sobrescrito, vínculo desfeito no BusinessMap continua). Só ids e instantes: nenhum título, nenhuma pessoa.
 */
async function projetarSprints(db: Consultavel, S: Esquemas, ok: readonly string[], cards: readonly CardProjetado[], inicio: Date, coletaId: number, acc: ResultadoProjecao): Promise<void> {
  await db.query(`DELETE FROM ${S.bm}.dim_sprint WHERE sprint_id = ANY($1::text[])`, [ok]);
  const sprints = cards.flatMap((p) => (p.sprint === null ? [] : [p.sprint]));
  acc.sprints.projetadas += await inserir(db, `${S.bm}.dim_sprint`, ['sprint_id', 'quadro_id', 'inicio_em', 'fim_em', 'descartada', 'coletado_em', 'atualizado_por_coleta_id'],
    sprints.map((x) => [x.sprint_id, x.quadro_id, x.inicio_em, x.fim_em, x.descartada, inicio, coletaId]), '');
  const vinculos = cards.flatMap((p) => p.vinculosSprint);
  acc.vinculosSprint.lidos += vinculos.length;
  acc.vinculosSprint.inseridos += await inserir(db, `${S.bm}.fato_sprint_filho`, ['sprint_id', 'filho_id', 'coletado_em', 'coleta_id'],
    vinculos.map((v) => [v.sprint_id, v.filho_id, inicio, coletaId]), 'ON CONFLICT ON CONSTRAINT uq_fato_sprint_filho DO NOTHING');
}

/**
 * 110 (L7, Q-12): `fato_vinculo`, o vínculo `predecessor` de cada card (regra em `derivarVinculos`), derivado de todas as versões do card no staging, sem chamar a API.
 * Projeção sem DELETE: UPDATE só do que mudou (`removido_em` preenchido uma vez; `quadro_relacionado_id` e `outro_quadro`, que dependem do relacionado já estar na base),
 * depois INSERT do que falta; a chave `(card_id, card_relacionado_id, tipo_vinculo, criado_em)` faz a reprojeção não duplicar, e o vínculo removido e recriado é linha nova.
 * `outro_quadro` nulo = relacionado fora da base ou sem quadro (o T13 o trata como "sem dado"). Só ids e instantes; nenhum título, nenhuma pessoa.
 */
async function projetarVinculos(db: Consultavel, S: Esquemas, ok: readonly string[], coletaId: number, inicio: Date, acc: ResultadoProjecao): Promise<void> {
  const versoes = await linhas<{ id_origem: string; coletado_em: Date; linked_cards: unknown }>(db,
    `SELECT id_origem, coletado_em, payload -> 'linked_cards' AS linked_cards FROM ${S.bm}.stg_card WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk`, [ok]);
  const porCard = new Map<string, { coletadoEm: Date; linkedCards: unknown }[]>();
  for (const v of versoes) {
    const l = porCard.get(v.id_origem) ?? [];
    l.push({ coletadoEm: new Date(v.coletado_em), linkedCards: v.linked_cards });
    porCard.set(v.id_origem, l);
  }
  const vinculos: VinculoProjetado[] = [...porCard].flatMap(([id, vs]) => derivarVinculos(id, vs));
  acc.vinculos.lidos += vinculos.length;
  if (vinculos.length === 0) return;
  const pedidos = [...new Set([...ok, ...vinculos.map((v) => v.card_relacionado_id)])];
  const quadros = new Map((await linhas<{ id_origem: string; quadro_id: string | null }>(db,
    `SELECT DISTINCT ON (id_origem) id_origem, quadro_id FROM ${S.bm}.stg_card WHERE id_origem = ANY($1::text[]) ORDER BY id_origem, stg_sk DESC`, [pedidos])).map((q) => [q.id_origem, q.quadro_id] as const));
  const registros = vinculos.map((v) => {
    const quadro = quadros.get(v.card_relacionado_id) ?? null;
    const meu = quadros.get(v.card_id) ?? null;
    const outro = quadro === null || meu === null ? null : quadro !== meu;
    return [v.card_id, v.card_relacionado_id, 'predecessor', quadro, outro, v.criado_em, v.removido_em, v.anterior_a_coleta] as const;
  });
  const col = (i: number): unknown[] => registros.map((r) => r[i]);
  // K-523: este UPDATE regrava quatro colunas (removido_em, quadro_relacionado_id, outro_quadro e atualizado_por_coleta_id); o IS DISTINCT FROM compara só as três
  // primeiras. O comentário da migração 0046 (linha 10), que diz que só removido_em muda, está desatualizado; a migração já foi aplicada e não se edita.
  await db.query(
    `UPDATE ${S.bm}.fato_vinculo AS f SET removido_em = COALESCE(f.removido_em, v.removido_em), quadro_relacionado_id = v.quadro, outro_quadro = v.outro, atualizado_por_coleta_id = $7
      FROM unnest($1::text[], $2::text[], $3::timestamptz[], $4::timestamptz[], $5::text[], $6::boolean[]) AS v(card_id, rel, criado_em, removido_em, quadro, outro)
      WHERE f.card_id = v.card_id AND f.card_relacionado_id = v.rel AND f.tipo_vinculo = 'predecessor' AND f.criado_em = v.criado_em
        AND (f.removido_em, f.quadro_relacionado_id, f.outro_quadro) IS DISTINCT FROM (COALESCE(f.removido_em, v.removido_em), v.quadro, v.outro)`,
    [col(0), col(1), col(5), col(6), col(3), col(4), coletaId]);
  acc.vinculos.inseridos += await inserir(db, `${S.bm}.fato_vinculo`,
    ['card_id', 'card_relacionado_id', 'tipo_vinculo', 'quadro_relacionado_id', 'outro_quadro', 'criado_em', 'removido_em', 'anterior_a_coleta', 'coletado_em', 'atualizado_por_coleta_id'],
    registros.map((r) => [...r, inicio, coletaId]), 'ON CONFLICT ON CONSTRAINT uq_fato_vinculo DO NOTHING');
}

type LinhaBug = { card_id: string; tipo: string | null; card_pai: string | null; criado_em: Date; fase_deteccao: string | null; etapa_deteccao: string | null };

/**
 * 105 (E7.5): fase de detecção dos bugs, DEPOIS de todos os lotes (o pai pode estar em outro lote). Para cada bug (e cada card que já tem fase), a coluna do pai na criação do
 * bug pela tabela `fase_deteccao_coluna` (regra em `faseDeDeteccao`). Só escreve o que mudou: `dim_card.fase_deteccao` por UPDATE e uma versão nova em `dim_card_versao`
 * (cópia da vigente com a fase nova); nunca apaga nem altera versão existente, então o histórico fica. Sem tabela carregada nada é escrito. Notas só com contagem.
 * 113 (K-623b L2b): a etapa (`etapaDeDeteccao`, mesma coluna do pai) é gravada junto da fase, pela mesma regra de só escrever o que mudou; sem tabela de etapas, a etapa não é escrita (K-799 A1: a já gravada fica).
 */
export async function projetarFasesDeteccao(db: Consultavel, S: Esquemas, ref: Referencia, coletaId: number, inicio: Date, acc: ResultadoProjecao): Promise<void> {
  const mapa = ref.fasesDeteccao ?? new Map();
  if (mapa.size === 0) return;
  const bugs = await linhas<LinhaBug>(db,
    `SELECT card_id, tipo, card_pai, criado_em, fase_deteccao, etapa_deteccao FROM ${S.bm}.dim_card WHERE tipo = ANY($1::text[]) OR fase_deteccao IS NOT NULL OR etapa_deteccao IS NOT NULL`, [[...TIPOS_DE_BUG]]);
  const paisIds = [...new Set(bugs.flatMap((b) => (b.card_pai === null ? [] : [b.card_pai])))];
  const pais = new Map<string, { concluidoEm: Date | null; colunaAtualId: string | null; transicoes: TransicaoDoPai[] }>();
  for (let i = 0; i < paisIds.length; i += TAMANHO_LOTE) {
    const lote = paisIds.slice(i, i + TAMANHO_LOTE);
    for (const p of await linhas<{ card_id: string; concluido_em: Date | null; coluna_atual_id: string | null }>(db,
      `SELECT card_id, concluido_em, coluna_atual_id FROM ${S.bm}.dim_card WHERE card_id = ANY($1::text[])`, [lote])) {
      pais.set(p.card_id, { concluidoEm: p.concluido_em === null ? null : new Date(p.concluido_em), colunaAtualId: p.coluna_atual_id, transicoes: [] });
    }
    for (const t of await linhas<{ card_id: string; coluna_origem_id: string | null; coluna_destino_id: string; ocorrido_em: Date }>(db,
      `SELECT card_id, coluna_origem_id, coluna_destino_id, ocorrido_em FROM ${S.bm}.fato_transicao WHERE fonte = 'revision' AND card_id = ANY($1::text[])`, [lote])) {
      pais.get(t.card_id)?.transicoes.push({ origem: t.coluna_origem_id, destino: t.coluna_destino_id, em: new Date(t.ocorrido_em) });
    }
  }
  const porColuna = agrupar([...ref.colunas.values()].flat(), (c) => c.coluna_id);
  const etapas = ref.etapasDeteccao ?? new Map();
  const mudancas: { card_id: string; fase: string | null; etapa: string | null }[] = [];
  for (const b of bugs) {
    const criadoEm = new Date(b.criado_em);
    const papelDe = (coluna: string): string | null => noDia(porColuna.get(coluna), diaDe(criadoEm.getTime()), [])?.papel ?? null;
    // quem não é bug (ficou com fase de uma regra anterior) volta a não ter fase, sem nota
    const ehBug = b.tipo !== null && (TIPOS_DE_BUG as readonly string[]).includes(b.tipo);
    const paiDoBug = b.card_pai === null ? undefined : pais.get(b.card_pai);
    const r = ehBug ? faseDeDeteccao({ criadoEm, cardPai: b.card_pai }, paiDoBug, mapa, papelDe) : { fase: null, nota: null };
    if (r.nota !== null) acc.notas[r.nota] = (acc.notas[r.nota] ?? 0) + 1;
    // K-799 A1 (decisão do dono, 28/11): sem a tabela de etapas nada é escrito na etapa (como na fase sem a sua): a etapa já gravada fica e nenhuma nota é contada; a fase não depende dela
    const e = etapas.size === 0 ? { etapa: b.etapa_deteccao, nota: null } : etapaDeDeteccao({ criadoEm, cardPai: b.card_pai }, paiDoBug, r.fase, etapas);
    if (e.nota !== null) acc.notas[e.nota] = (acc.notas[e.nota] ?? 0) + 1;
    if (r.fase !== b.fase_deteccao || e.etapa !== b.etapa_deteccao) mudancas.push({ card_id: b.card_id, fase: r.fase, etapa: e.etapa });
  }
  for (const m of mudancas) {
    await db.query(
      `UPDATE ${S.bm}.dim_card SET fase_deteccao = $2::text, etapa_deteccao = $4::text, atualizado_por_coleta_id = $3
       WHERE card_id = $1 AND (fase_deteccao IS DISTINCT FROM $2::text OR etapa_deteccao IS DISTINCT FROM $4::text)`, [m.card_id, m.fase, coletaId, m.etapa]);
    const colunas = COLUNAS_VERSAO.join(', ');
    const copia = COLUNAS_VERSAO.map((c) => (c === 'fase_deteccao' ? '$3::text' : c === 'etapa_deteccao' ? '$5::text' : `v.${c}`)).join(', ');
    await db.query(
      `INSERT INTO ${S.bm}.dim_card_versao (card_id, vigente_de, stg_card_sk, ${colunas}, responsaveis, coletado_em, coleta_id)
       SELECT v.card_id, greatest($2::timestamptz, v.vigente_de + interval '1 millisecond'), v.stg_card_sk, ${copia}, v.responsaveis, $2::timestamptz, $4
       FROM ${S.bm}.dim_card_versao v
       WHERE v.card_id = $1 AND (v.fase_deteccao IS DISTINCT FROM $3::text OR v.etapa_deteccao IS DISTINCT FROM $5::text)
         AND v.vigente_de = (SELECT max(vigente_de) FROM ${S.bm}.dim_card_versao WHERE card_id = $1)
       ON CONFLICT ON CONSTRAINT uq_dim_card_versao DO NOTHING`,
      [m.card_id, inicio, m.fase, coletaId, m.etapa]);
    acc.deteccoesGravadas += 1;
  }
}

/**
 * Projeta toda a staging do BusinessMap, numa transação, e registra a execução em `ctl_coleta` (tarefa `projecao`) com as contagens em
 * `ctl_coleta_contagem` (só números). Roda de novo sem efeito colateral: o que já está gravado não é duplicado nem alterado, salvo fim, duração e motivo de `fato_bloqueio`.
 */
export async function projetarBusinessMap(d: DepsProjecao): Promise<ResultadoProjecao> {
  const S = d.S ?? esquemasDoAmbiente();
  return emTransacao(d.pool, async (db) => {
    await exigirEsquemaSemSeed(db, S);
    const inicio = d.agora();
    const ctl = await db.query<{ coleta_id: string }>(
      `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor) VALUES ('projecao', $1, 'em_andamento', $2) RETURNING coleta_id`, [inicio, VERSAO_PROJETOR]);
    const coletaId = Number(ctl.rows[0]!.coleta_id);
    const acc: ResultadoProjecao = {
      coletaId, cards: 0, semCriacao: 0, versoes: 0, eventos: { lidos: 0, inseridos: 0 }, transicoes: { lidas: 0, inseridas: 0, semInstante: 0 }, bloqueios: { lidos: 0, inseridos: 0 }, fatosBloqueio: { lidos: 0, inseridos: 0 }, notas: {},
      responsaveisGravados: 0, sprints: { projetadas: 0 }, vinculosSprint: { lidos: 0, inseridos: 0 }, vinculos: { lidos: 0, inseridos: 0 }, deteccoesGravadas: 0, reguaLinhasDescartadas: 0, passagens: { comDado: 0, semDado: 0 },
    };
    if (d.reconstruir === true) for (const t of TABELAS_LIMPAS_NA_RECONSTRUCAO) await db.query(`DELETE FROM ${S.bm}.${t}`);
    const ref = { ...(await carregarReferencia(db, S)), tiposNomeReal: d.tiposNomeReal === true };
    acc.reguaLinhasDescartadas = ref.reguaLinhasDescartadas;
    // K-731: sem o tipo Projeto na referência ninguém é projeto; só o aviso, sem id nem título (a contagem vai em `nota_tipo_projeto_ausente`)
    if (ref.tipoProjeto === null) process.stderr.write(`${JSON.stringify({ nivel: 'warn', evento: 'projecao_tipo_projeto_ausente', coletaId })}\n`);
    const ctx = await contextoDoFato(db, S);
    let depois = '';
    for (;;) {
      const ids = (await linhas<{ id_origem: string }>(db,
        `SELECT DISTINCT id_origem FROM ${S.bm}.stg_card WHERE id_origem > $1 ORDER BY id_origem LIMIT ${TAMANHO_LOTE}`, [depois])).map((l) => l.id_origem);
      if (ids.length === 0) break;
      await projetarLote(db, S, ids, ref, d, coletaId, inicio, acc, ctx);
      depois = ids[ids.length - 1]!;
    }
    await projetarFasesDeteccao(db, S, ref, coletaId, inicio, acc);
    const contagem = async (entidade: string, lidos: number, inseridos: number, falhas: number): Promise<void> => {
      await db.query(
        `INSERT INTO ${S.bm}.ctl_coleta_contagem (coleta_id, entidade, lidos, inseridos, ja_existentes, falhas) VALUES ($1, $2, $3, $4, $5, $6)`,
        [coletaId, entidade, lidos, inseridos, Math.max(0, lidos - inseridos - falhas), falhas]);
    };
    await contagem('projecao_card', acc.cards, acc.cards - acc.semCriacao, acc.semCriacao);
    await contagem('projecao_transicao', acc.transicoes.lidas + acc.transicoes.semInstante, acc.transicoes.inseridas, acc.transicoes.semInstante);
    await contagem('projecao_evento', acc.eventos.lidos, acc.eventos.inseridos, 0);
    await contagem('projecao_versao', acc.versoes, acc.versoes, 0);
    await contagem('projecao_bloqueio_evento', acc.bloqueios.lidos, acc.bloqueios.inseridos, 0);
    await contagem('projecao_bloqueio_fato', acc.fatosBloqueio.lidos, acc.fatosBloqueio.inseridos, 0);
    await contagem('projecao_sprint', acc.sprints.projetadas, acc.sprints.projetadas, 0);
    await contagem('projecao_sprint_vinculo', acc.vinculosSprint.lidos, acc.vinculosSprint.inseridos, 0);
    await contagem('projecao_vinculo', acc.vinculos.lidos, acc.vinculos.inseridos, 0);
    await contagem('projecao_passagens_com_dado', acc.passagens.comDado, acc.passagens.comDado, 0);
    await contagem('projecao_passagens_sem_dado', acc.passagens.semDado, acc.passagens.semDado, 0);
    // motivo de card fora ou com ressalva (nunca id): `lidos` = quantidade de cards
    for (const [nota, n] of Object.entries(acc.notas)) await contagem(`nota_${nota}`.slice(0, 40), n, n, 0);
    await db.query(`UPDATE ${S.bm}.ctl_coleta SET status = 'sucesso', finalizado_em = $2 WHERE coleta_id = $1`, [coletaId, d.agora()]);
    return acc;
  });
}

const USO_PROJETOR = 'uso: bm:projetar [--reconstruir]';

/** Argumentos do comando `bm:projetar`; qualquer coisa fora do formato é recusada com a linha de uso (sem eco do valor recebido). */
export function analisarArgumentosProjetor(argv: readonly string[]): { reconstruir: boolean } {
  if (argv.length === 0) return { reconstruir: false };
  if (argv.length === 1 && argv[0] === '--reconstruir') return { reconstruir: true };
  throw new ErroColetaBm('uso', USO_PROJETOR);
}

/** Comando manual do projetor (sem agenda, H-20): sob a trava da fonte, depois do `bm:coleta`; recusa se a coleta estiver rodando. */
export async function executarProjetor(d: DepsProjecao): Promise<ResultadoProjecao> {
  const r = await comTravaDaFonte(d.pool, 'businessmap', () => projetarBusinessMap(d));
  if (!r.executou) throw new ErroColetaBm('trava', 'outra coleta ou projeção do BusinessMap em andamento');
  return r.valor;
}
