import { z } from 'zod';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import { contarColetasDoSeed, descreverColetasDoSeed, tomarTravaDoSeed } from '../../plataforma/db/guarda-seed.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../plataforma/db/pool.js';
import { ErroBusinessMap, falhaGravada, type ClienteHttp } from '../../plataforma/http.js';
import { fecharColeta, type StatusFinal } from '../operacao/index.js';
import { CAMPOS_CARD, cardTemEtiqueta, CAMPOS_CUSTOMIZADOS_FORA, COLUNAS_LISTA, extrairResponsaveis, FALHA_ESFORCO_INVALIDO, FALHA_TEMPO_BLOQUEIO_FORMA, reduzirCamposNumericos, reduzirTemposBloqueio, revisionIdDaTransicao, transicoesDoCard, type DominiosCamposCustomizados, type MapaTagsDeClasse } from './allow-list.js';
import { conferirParametros, hashesDaColeta, menorInicioCarga } from './controle-coleta.js';
import { CAMPO_CUSTOMIZADO, PREFIXO_VALOR_ID, dominiosDeLinhas, type LinhaRefDominio } from './dominio-businessmap.js';
import { ErroReferencia } from './referencia.js';
import { desembrulhar } from './spike-forma.js';
import { gravarStgCard, gravarStgRevision } from './staging.js';
import { lerMapaDeTagsDeClasse, type AvisoTetoTags } from './tags.js';
import { resolverResponsaveis, type ResultadoUsuarios } from './usuarios.js';

// F3 do plano 052 (K-182): coleta dos cards do BusinessMap para o staging, incremental e carga inicial de 12 meses. Só GET, pelo
// cliente da F0; staging só pelos `registro*` da allow-list (append-only, dedupe por hash); nome de responsável só em
// `dim_responsavel`. Sem registro na agenda (H-20 = C): quem chama é o comando manual. Quem chama também segura a trava da fonte.
// Nada aqui loga corpo de resposta, nome, id de pessoa nem chave; falha vai ao banco só com código e id do card.

export const VERSAO_COLETOR = 'bm-f3/2';
/** Sobreposição da coleta incremental (data-model §6): lê a partir da marca d'água menos isto; o dedupe do staging torna isso seguro. */
export const SOBREPOSICAO_S = 3600;
export const MESES_CARGA = 12;
export const ESTADOS = ['active', 'archived', 'discarded'] as const;
export type EstadoCard = (typeof ESTADOS)[number];

/**
 * `fields=` explícito (I-2): os campos escalares da allow-list do card mais os que a coleta usa só em memória (`owner_user_id` e
 * `block_reason`/`child_card_stats`, reduzidos pela allow-list). `custom_fields`, `linked_cards` e `co_owner_ids` vêm por `expand`
 * (E2.83: `co_owner_ids` não é valor de `fields` na API v2 e a API devolve 400). Os fields 36 (ID Acelerato, H-16) e 42
 * (Responsável CR, pessoa) não têm entrada no mapa e nunca entram.
 */
export const CAMPOS_PEDIDO_CARDS = [...CAMPOS_CARD, 'owner_user_id', 'block_reason', 'child_card_stats'].join(',');
/**
 * `transitions` (E2.46): histórico de colunas na própria listagem, sem GET por card; `block_times` (ADR 0041, K-757) vem na mesma listagem, reduzido na allow-list (5 chaves, `comment` nunca).
 * `co_owner_ids` (E2.83): os co-responsáveis do card (ADR 0020, 4b e 4c), só em memória, para `dim_card.responsaveis` e o O26.
 * `tag_ids` (pedido 105, E7.3, ADR 0020 4i): ids das etiquetas do card, só em memória; ao staging vai a classe de serviço (`classes_tag`).
 */
export const EXPAND_COLETA = 'custom_fields,linked_cards,transitions,block_times,co_owner_ids,tag_ids';
export { CAMPOS_CUSTOMIZADOS_FORA };

/**
 * Mapa `field_id` -> domínio (ADR 0020, 4d), montado do `ref_dominio` vigente (carregado do arquivo versionado pelo `bm:ref-sync`, pedido 069 L2-a).
 * Sem linha vigente, o mapa é vazio e nenhum campo é gravado. Os fields 36 e 42 saem do mapa depois da leitura, mesmo que alguém os insira no banco.
 */
export async function linhasDaColeta(db: Consultavel, S: Esquemas): Promise<LinhaRefDominio[]> {
  const r = await db.query<LinhaRefDominio>(
    `SELECT campo, codigo, rotulo FROM ${S.bm}.ref_dominio WHERE vigente_ate IS NULL AND campo = ANY($1::text[]) ORDER BY campo, ordem, codigo`,
    [[CAMPO_CUSTOMIZADO, ...COLUNAS_LISTA, ...COLUNAS_LISTA.map((c) => `${PREFIXO_VALOR_ID}${c}`)]]);
  return r.rows;
}
export const dominiosDaColeta = async (db: Consultavel, S: Esquemas): Promise<DominiosCamposCustomizados> => dominiosDeLinhas(await linhasDaColeta(db, S));

export class ErroColetaBm extends Error {
  constructor(readonly codigo: 'uso' | 'sem-marca' | 'trava' | 'configuracao' | 'cards-falhou' | 'dicionario' | 'esquema-com-seed' | 'parametros-mudaram' | 'reconhecimento-sem-versao' | 'lista-sobrescrita', mensagem: string) {
    super(mensagem);
    this.name = 'ErroColetaBm';
  }
}

/**
 * Plano 060-sem-mock, P1: a coleta e o projetor do BusinessMap recusam esquema com coleta `seed-mock`, para a carga real nunca cair em cima
 * de um seed esquecido. Roda antes de qualquer escrita; a mensagem traz só tabela e contagem (o dono roda o `db:limpar-seed`).
 */
export async function exigirEsquemaSemSeed(db: Consultavel, S: Esquemas): Promise<void> {
  await tomarTravaDoSeed(db); // A1 do review do P1: a mesma trava `dspd:seed` do seed; `db` é uma transação, a trava vale até o fim dela
  const n = await contarColetasDoSeed(db, S.bm);
  if (n > 0) throw new ErroColetaBm('esquema-com-seed', descreverColetasDoSeed(S.bm, n));
}

/** A guarda fora de uma transação (a coleta e o worklog): abre uma transação curta só para tomar a trava `dspd:seed` e contar. */
export const exigirEsquemaSemSeedNoPool = (pool: PoolLike, S: Esquemas): Promise<void> => emTransacao(pool, (trx) => exigirEsquemaSemSeed(trx, S));

export type ModoColeta = { tipo: 'carga_inicial'; inicio?: string | undefined } | { tipo: 'incremental' };

/** K-644: novas tentativas de uma leitura que esgotou os 429 do cliente (além da primeira) e teto da espera entre elas. */
export const TENTATIVAS_429_PADRAO = 3;
export const ESPERA_429_MAX_MS_PADRAO = 120_000;
/** Sem `Retry-After` conhecido, espera a janela do limite por minuto. */
const ESPERA_429_SEM_DICA_MS = 60_000;

export type EventoRetentativa429 = { evento: 'retentativa-429'; tentativa: number; esperaMs: number } | { evento: 'retentativa-429-ok'; leituras: number };

export interface DepsColeta {
  cliente: Pick<ClienteHttp, 'get'>;
  /** K-644: quantas vezes a coleta repete uma leitura que parou em 429 (padrão 3; 0 desliga). Cada repetição espera o `Retry-After` (ou 60 s) até `espera429MaxMs`. */
  tentativas429?: number;
  /** K-644: teto, em ms, da espera entre repetições por 429 (padrão 120 000). */
  espera429MaxMs?: number;
  /** Espera injetável (testes). */
  dormir?: (ms: number) => Promise<void>;
  /** K-644: rastro da repetição por 429 (só número da tentativa e espera, sem caminho, sem chave): `retentativa-429` a cada espera e `retentativa-429-ok` quando a leitura deu certo depois de repetir. */
  registrarRetentativa?: (e: EventoRetentativa429) => void;
  /** Papel `dspd_coletor`. */
  pool: PoolLike;
  S?: Esquemas;
  quadros: readonly number[];
  /** Só para o hash que vai a `ctl_coleta` (E1.2); nunca gravado em claro. */
  hostBase: string;
  /** `--reconhecer-mudanca` (K-234): segue com endereço ou quadros diferentes da base; a lista mudada passa pela conferência de versão e o campo novo relê os cards antigos (L4). */
  reconhecerMudanca?: boolean;
  agora: () => Date;
  paginaTamanho?: number;
  /** Etapa da referência da F2 (transação do papel de referência), rodada depois de abrir a coleta e antes dos cards. */
  etapaReferencia?: (coletaId: number, ctx: { inicioCarga: string | null }) => Promise<unknown>;
  /**
   * Responsáveis lidos em memória por card (ids, ADR 0020 4b), para o projetor da MESMA execução (F4, I-2). Nunca vai a log, banco
   * nem resultado do comando: quem passa o mapa é quem projeta logo depois. Card sem os campos de responsável não entra.
   */
  responsaveis?: Map<string, string[]>;
  /**
   * Sal da lista de supressão (`PESSOA_ELIMINADA_SAL`, pedido 059, A1 da segurança da coleta): a etapa de `/users` descarta quem pediu
   * eliminação. Sem sal e com a lista não vazia, a etapa não roda e registra a falha `sem-sal`.
   */
  sal?: string;
}

export interface ContagemTransicoes { lidas: number; inseridas: number; jaExistentes: number; invalidas: number }
export interface ResumoStream { quadro: number; estado: EstadoCard; lidos: number; inseridos: number; jaExistentes: number; falhas: number; transicoes: ContagemTransicoes }
export interface ResultadoColeta {
  coletaId: number;
  modo: ModoColeta['tipo'];
  estado: StatusFinal;
  inicioCarga: string | null;
  retomada: boolean;
  /** K-234 L4: a execução foi a releitura dos cards antigos (campo novo reconhecido); só GET, pelo caminho da carga inicial. */
  releitura: boolean;
  streams: ResumoStream[];
  usuarios: ResultadoUsuarios | null;
  referencia: unknown;
  /** Chaves da referência que pedem motivo (`tabela:chave`, até 100), no formato do `--motivo-chave`; vazio se não houve pendência. */
  motivosPendentes: string[];
  /** Códigos das falhas (nunca mensagens), com a contagem. */
  falhas: Record<string, number>;
}

const ParametrosCarga = z.object({
  inicio_carga: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  iniciada_em: z.string().datetime(),
  paginas: z.record(z.string(), z.object({ ultima: z.number().int().min(0), total: z.number().int().min(0) })),
  /** K-234 L4 (A7): a releitura só retoma uma releitura com o mesmo mapa de campos (`dominio_sha256`) e o mesmo `inicio_carga`. A carga comum, sem campo novo, pode retomar uma releitura que caiu (a retomada fora da releitura não exige `releitura !== true`); é o desenho. */
  releitura: z.boolean().optional(),
  dominio_sha256: z.string().optional(),
});
type Paginas = z.infer<typeof ParametrosCarga>['paginas'];

const iso = (d: Date): string => d.toISOString().replace(/\.\d{3}Z$/, 'Z');
const dataUtc = (d: Date): string => d.toISOString().slice(0, 10);

/**
 * Filtro de data com hora em UTC (E2.83): a API recusa `archived_from`/`discarded_from` com data pura (400) e aceita
 * `AAAA-MM-DDT00:00:00Z`. O recorte não muda: meia-noite UTC do dia de início da carga.
 */
export const filtroDeData = (dia: string): string => `${dia}T00:00:00Z`;

/** Hoje menos 12 meses (UTC), como dia (`AAAA-MM-DD`); o filtro da API leva a hora por `filtroDeData`. */
export function inicioDaCarga(agora: Date, meses = MESES_CARGA): string {
  const d = new Date(agora);
  d.setUTCMonth(d.getUTCMonth() - meses);
  return dataUtc(d);
}

/** Categoria de `erro_resumo` aceita pela API de coletas (só categoria, nunca mensagem). */
const CATEGORIA: Record<string, string> = {
  autenticacao: 'autenticacao', 'tempo-esgotado': 'tempo-esgotado', indisponivel: 'indisponivel', 'limite-requisicoes': 'indisponivel',
  formato: 'dados-invalidos', 'card-sem-id': 'dados-invalidos', 'limite-bytes': 'dados-invalidos',
};
/** Erros de leitura que não impedem a próxima leitura; os outros (autenticação, limites, configuração) param a execução. */
const NAO_FATAIS = new Set(['indisponivel', 'tempo-esgotado', 'http', 'formato']);

/** Código de falha, nunca mensagem: o que sai do erro vai ao banco e ao relatório. */
export function codigoDe(e: unknown): string {
  if (e instanceof ErroBusinessMap) return e.tipo;
  if (e instanceof ErroReferencia) return `referencia-${e.tipo}`;
  return 'erro-interno';
}

const idDeCard = (card: unknown): string | null => {
  const id = typeof card === 'object' && card !== null ? (card as Record<string, unknown>).card_id : undefined;
  return typeof id === 'number' && Number.isInteger(id) && id > 0 ? String(id) : null;
};

async function registrarFalha(db: Consultavel, S: Esquemas, coletaId: number, entidade: string, idOrigem: string | null, erro: string, tentativas = 1): Promise<void> {
  await db.query(`INSERT INTO ${S.bm}.ctl_coleta_falha (coleta_id, entidade, id_origem, erro, tentativas) VALUES ($1, $2, $3, $4, $5)`, [coletaId, entidade, idOrigem, erro, tentativas]);
}

/**
 * K-644: 429 isolado não derruba a página. O cliente já espera o `Retry-After` algumas vezes; se ainda assim esgota (`indisponivel`, status 429), a coleta espera de novo
 * (o `Retry-After` do último 429, ou 60 s, no máximo `espera429MaxMs`) e repete a MESMA leitura, até `tentativas429` vezes. Só o 429 esgotado repete: autenticação e
 * `limite-requisicoes` (retry_after acima do teto do cliente, limite por hora) continuam parando a execução. `tentativas()` devolve quantas leituras a última chamada
 * gastou (1 = sem repetição), para `ctl_coleta_falha.tentativas`.
 */
export function comRetentativa429(cliente: Pick<ClienteHttp, 'get'>, cfg: { tentativas429?: number | undefined; espera429MaxMs?: number | undefined; dormir?: ((ms: number) => Promise<void>) | undefined; registrar?: ((e: EventoRetentativa429) => void) | undefined }): { cliente: Pick<ClienteHttp, 'get'>; tentativas: () => number } {
  const repeticoes = Math.max(0, cfg.tentativas429 ?? TENTATIVAS_429_PADRAO);
  const teto = Math.max(0, cfg.espera429MaxMs ?? ESPERA_429_MAX_MS_PADRAO);
  const dormir = cfg.dormir ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let ultima = 1;
  const get = (async (caminho: string, opcoes?: Parameters<ClienteHttp['get']>[1]) => {
    ultima = 1;
    for (;;) {
      try {
        const r = await cliente.get(caminho, opcoes);
        if (ultima > 1) cfg.registrar?.({ evento: 'retentativa-429-ok', leituras: ultima });
        return r;
      } catch (e) {
        if (!(e instanceof ErroBusinessMap) || e.tipo !== 'indisponivel' || e.status !== 429 || ultima > repeticoes) throw e;
        ultima += 1;
        const espera = Math.min(e.esperaSugeridaMs ?? ESPERA_429_SEM_DICA_MS, teto);
        cfg.registrar?.({ evento: 'retentativa-429', tentativa: ultima - 1, esperaMs: espera });
        await dormir(espera);
      }
    }
  }) as ClienteHttp['get'];
  return { cliente: { get }, tentativas: () => ultima };
}

async function registrarContagem(db: Consultavel, S: Esquemas, coletaId: number, entidade: string, c: { lidos: number; inseridos: number; jaExistentes: number; falhas: number }): Promise<void> {
  await db.query(
    `INSERT INTO ${S.bm}.ctl_coleta_contagem (coleta_id, entidade, lidos, inseridos, ja_existentes, falhas) VALUES ($1, $2, $3, $4, $5, $6)`,
    [coletaId, entidade, c.lidos, c.inseridos, c.jaExistentes, c.falhas]);
}

/**
 * Execução anterior que morreu sem fechar (a trava da fonte garante que não há outra rodando): fecha como falha, sem apagar nada.
 * De QUALQUER `versao_coletor` (ADR 0041, L1): uma execução da versão anterior interrompida não pode ficar `em_andamento` para sempre depois da troca de versão.
 */
async function fecharInterrompidas(pool: PoolLike, S: Esquemas, agora: Date): Promise<void> {
  const r = await pool.query<{ coleta_id: string }>(
    `SELECT coleta_id FROM ${S.bm}.ctl_coleta WHERE tarefa = 'coleta_incremental' AND status = 'em_andamento'`);
  for (const l of r.rows) {
    await emTransacao(pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId: l.coleta_id, status: 'falha', erroResumo: 'desconhecido: execução anterior interrompida', agora }, S));
  }
}

/** Última carga inicial (qualquer estado) com os parâmetros que permitem retomar; parâmetros ilegíveis valem como "sem carga". */
async function ultimaCarga(db: Consultavel, S: Esquemas): Promise<{ status: string; versaoColetor: string; parametros: z.infer<typeof ParametrosCarga> } | undefined> {
  const r = await db.query<{ status: string; versao_coletor: string; parametros: unknown }>(
    `SELECT status, versao_coletor, parametros FROM ${S.bm}.ctl_coleta
     WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial' ORDER BY coleta_id DESC LIMIT 1`);
  const linha = r.rows[0];
  const p = ParametrosCarga.safeParse(linha?.parametros);
  return linha === undefined || !p.success ? undefined : { status: linha.status, versaoColetor: linha.versao_coletor, parametros: p.data };
}

async function marcaDagua(db: Consultavel, S: Esquemas): Promise<Date | null> {
  const r = await db.query<{ marca: Date | null }>(
    `SELECT max(marca_dagua_ate) AS marca FROM ${S.bm}.ctl_coleta WHERE tarefa = 'coleta_incremental' AND status = 'sucesso'`);
  return r.rows[0]?.marca ?? null;
}

interface Execucao {
  d: DepsColeta; S: Esquemas; coletaId: number; filtro: (estado: EstadoCard) => Record<string, string>;
  dominios: DominiosCamposCustomizados; mapaTags: MapaTagsDeClasse | undefined; vistos: Set<string>; falhas: string[]; motivosPendentes: string[];
  /** Cards lidos com ao menos uma etiqueta (só número; alimenta `cards_com_etiqueta`). */
  cardsComEtiqueta: number;
}

/** Uma leitura (quadro e estado): página por página, cada página numa transação com a marca da página (retomável). */
async function lerStream(x: Execucao, quadro: number, estado: EstadoCard, primeira: number, c: ResumoStream): Promise<void> {
  const entidade = `card_${quadro}_${estado}`;
  let total = primeira; // a primeira resposta diz o total de verdade
  for (let pagina = primeira; pagina <= total; pagina += 1) {
    const corpo = await x.d.cliente.get('/cards', {
      consulta: {
        board_ids: String(quadro), state: estado, fields: CAMPOS_PEDIDO_CARDS, expand: EXPAND_COLETA,
        per_page: x.d.paginaTamanho ?? 100, page: pagina, ...x.filtro(estado),
      },
    });
    const env = desembrulhar(corpo);
    total = env.paginas ?? 1;
    await emTransacao(x.d.pool, async (db) => {
      const agora = x.d.agora();
      for (const card of env.itens) {
        c.lidos += 1;
        const id = idDeCard(card);
        if (id === null) {
          c.falhas += 1;
          x.falhas.push('card-sem-id');
          await registrarFalha(db, x.S, x.coletaId, entidade, null, 'card-sem-id');
          continue;
        }
        if (cardTemEtiqueta(card)) x.cardsComEtiqueta += 1;
        const responsaveis = extrairResponsaveis(card);
        for (const r of responsaveis ?? []) x.vistos.add(r);
        if (responsaveis !== null) x.d.responsaveis?.set(id, responsaveis);
        const r = await gravarStgCard(db, {
          idOrigem: id, card, dominios: x.dominios, mapaTags: x.mapaTags, coletaId: x.coletaId, agora, quadroId: String(quadro),
          arquivado: estado === 'archived', excluidoDetectado: false,
        }, x.S);
        if (r === 'inserido') c.inseridos += 1;
        else c.jaExistentes += 1;
        // ADR 0041: chave de `block_times` fora da forma vira uma linha de controle (id do card e nome da chave, nunca o valor); não torna a coleta parcial
        const formaInvalida = reduzirTemposBloqueio((card as Record<string, unknown>).block_times)?.chavesInvalidas ?? [];
        if (formaInvalida.length > 0) await registrarFalha(db, x.S, x.coletaId, entidade, id, `${FALHA_TEMPO_BLOQUEIO_FORMA} (${formaInvalida.join(', ')})`);
        // K916-C1: esforço fora da forma vira uma linha de controle (id do card e código, nunca o valor)
        if ((reduzirCamposNumericos((card as Record<string, unknown>).custom_fields)?.invalidos.length ?? 0) > 0) await registrarFalha(db, x.S, x.coletaId, entidade, id, FALHA_ESFORCO_INVALIDO);
        for (const t of transicoesDoCard(card) ?? []) {
          c.transicoes.lidas += 1;
          const revisionId = revisionIdDaTransicao(t);
          if (revisionId === null) {
            // A3 do review da F3: transição sem coluna ou entrada fica no controle (código e id do card) e na contagem, mas não torna a
            // coleta parcial: ela só some quando o card é modificado (e relido), e a repetição dela travaria a marca d'água para sempre.
            c.transicoes.invalidas += 1;
            await registrarFalha(db, x.S, x.coletaId, entidade, id, 'transicao-invalida');
            continue;
          }
          if (await gravarStgRevision(db, { cardId: id, revisionId, revisao: t, tipo: 'transicao', coletaId: x.coletaId, agora }, x.S)) c.transicoes.inseridas += 1;
          else c.transicoes.jaExistentes += 1;
        }
      }
      await db.query(
        `UPDATE ${x.S.bm}.ctl_coleta SET parametros = jsonb_set(parametros, ARRAY['paginas', $2::text], jsonb_build_object('ultima', $3::int, 'total', $4::int), true) WHERE coleta_id = $1`,
        [x.coletaId, `${quadro}|${estado}`, pagina, total]);
    });
  }
}

/**
 * Coleta dos cards nos três estados, por quadro. Carga inicial (Q-2, Q-2b, Q-2c): `active` sem filtro de data, `archived` por
 * `archived_from` e `discarded` por `discarded_from` (com hora, `AAAA-MM-DDT00:00:00Z`), a partir de hoje menos 12 meses; retomável pela última página concluída de cada
 * quadro e estado (relê a última, o dedupe cobre). Incremental: `last_modified_from` = marca d'água menos a sobreposição, nos três
 * estados. Marca d'água só em sucesso; a de uma carga retomada é a do início da primeira tentativa (nada modificado no meio se perde).
 */
export async function coletarCards(d0: DepsColeta, modo: ModoColeta): Promise<ResultadoColeta> {
  const repetidor = comRetentativa429(d0.cliente, { tentativas429: d0.tentativas429, espera429MaxMs: d0.espera429MaxMs, dormir: d0.dormir, registrar: d0.registrarRetentativa });
  const d: DepsColeta = { ...d0, cliente: repetidor.cliente };
  const S = d.S ?? esquemasDoAmbiente();
  await exigirEsquemaSemSeedNoPool(d.pool, S);
  const inicio = d.agora();
  await fecharInterrompidas(d.pool, S, inicio);

  let iniciadaEm = inicio;
  let paginas: Paginas = {};
  let inicioCarga: string | null = null;
  let marcaDe: Date | null = null;
  let retomada = false;
  let filtro: (estado: EstadoCard) => Record<string, string>;
  // K-234: hashes comparados com a base ANTES de abrir a linha, de qualquer GET e da etapa da referência; a recusa não grava o hash novo.
  // L4 (A7): a comparação e o campo novo vêm antes da carga, porque a escolha entre retomar e começar da página 1 depende deles.
  const linhas = await linhasDaColeta(d.pool, S);
  const hashes = hashesDaColeta(d.hostBase, d.quadros, linhas);
  const { recusa, releitura } = await conferirParametros(d.pool, S, hashes, d.reconhecerMudanca === true, linhas);
  let efetivo: ModoColeta = modo;
  if (releitura) {
    // campo novo relê os cards antigos pelo caminho da carga inicial, desde o menor `inicio_carga` com sucesso (na carga, o menor entre ele e o pedido)
    const menor = await menorInicioCarga(d.pool, S);
    const pedido = modo.tipo === 'carga_inicial' ? (modo.inicio ?? inicioDaCarga(inicio)) : null;
    efetivo = { tipo: 'carga_inicial', inicio: [pedido, menor].filter((x): x is string => x !== null).sort()[0] ?? inicioDaCarga(inicio) };
  }
  if (efetivo.tipo === 'carga_inicial') {
    const anterior = await ultimaCarga(d.pool, S);
    // ADR 0041 (L1): só a carga da MESMA versão do coletor é retomada; páginas lidas por versão sem `block_times` não valem para esta
    retomada = anterior !== undefined && anterior.status !== 'sucesso' && anterior.versaoColetor === VERSAO_COLETOR && (releitura
      ? anterior.parametros.releitura === true && anterior.parametros.dominio_sha256 === hashes.dominio_sha256 && anterior.parametros.inicio_carga === efetivo.inicio
      : efetivo.inicio === undefined || anterior.parametros.inicio_carga === efetivo.inicio);
    if (anterior !== undefined && retomada) {
      inicioCarga = anterior.parametros.inicio_carga;
      paginas = anterior.parametros.paginas;
      iniciadaEm = new Date(anterior.parametros.iniciada_em);
    } else {
      inicioCarga = efetivo.inicio ?? inicioDaCarga(inicio);
    }
    const desde = filtroDeData(inicioCarga);
    filtro = (estado): Record<string, string> =>
      estado === 'archived' ? { archived_from: desde } : estado === 'discarded' ? { discarded_from: desde } : {};
  } else {
    marcaDe = await marcaDagua(d.pool, S);
    if (marcaDe === null) throw new ErroColetaBm('sem-marca', 'incremental exige uma carga inicial concluída (sem marca d\'água)');
    const desde = iso(new Date(marcaDe.getTime() - SOBREPOSICAO_S * 1000));
    filtro = () => ({ last_modified_from: desde });
  }

  const parametros = {
    tipo: efetivo.tipo, ...(recusa === null ? hashes : {}), ...(releitura ? { releitura: true } : {}), paginas,
    ...(inicioCarga === null ? {} : { inicio_carga: inicioCarga, iniciada_em: iso(iniciadaEm) }),
  };
  const dominios = dominiosDeLinhas(linhas);
  const aberta = await d.pool.query<{ coleta_id: string }>(
    `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, marca_dagua_de, sobreposicao_s, versao_coletor, parametros)
     VALUES ('coleta_incremental', $1, 'em_andamento', $2, $3, $4, $5::jsonb) RETURNING coleta_id`,
    [inicio, marcaDe, efetivo.tipo === 'incremental' ? SOBREPOSICAO_S : 0, VERSAO_COLETOR, JSON.stringify(parametros)]);
  const coletaId = Number(aberta.rows[0]!.coleta_id);
  if (recusa !== null) {
    const texto = `${recusa.codigo} (${recusa.chaves.join(', ')})`; // só nomes de chave
    await registrarFalha(d.pool, S, coletaId, 'coleta', null, recusa.codigo);
    await emTransacao(d.pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId, status: 'falha', erroResumo: texto, agora: d.agora() }, S));
    throw new ErroColetaBm(recusa.codigo, texto);
  }
  const x: Execucao = { d, S, coletaId, filtro, dominios, mapaTags: undefined, vistos: new Set(), falhas: [], motivosPendentes: [], cardsComEtiqueta: 0 };

  try {
    let referencia: unknown = null;
    if (d.etapaReferencia !== undefined) {
      try {
        referencia = await d.etapaReferencia(coletaId, { inicioCarga });
      } catch (e) {
        x.falhas.push(codigoDe(e));
        if (e instanceof ErroReferencia) x.motivosPendentes.push(...e.pendentes);
        // K-614: cada chave pendente (só ids) vira uma linha com a chave em id_origem, para a consulta e a tela de coletas.
        // Chave fora do formato da coluna (ASCII visível, até 64) não é gravada (segue no resultado). Sem chave, a linha única de antes. O motivo é do dono (U-1).
        const chaves = e instanceof ErroReferencia ? e.pendentes.filter((k) => k.length <= 64 && /^[\x21-\x7E]+$/.test(k)) : [];
        if (chaves.length === 0) await registrarFalha(d.pool, S, coletaId, 'referencia', null, codigoDe(e));
        else for (const k of chaves) await registrarFalha(d.pool, S, coletaId, 'referencia', k, codigoDe(e));
      }
    }
    const streams: ResumoStream[] = [];
    let fatal = false;
    // 4i: o catálogo de etiquetas vem antes dos cards. Sem ele, ler os cards gravaria versões sem `classes_tag` e a classe já projetada se perderia:
    // a falha para a leitura dos cards (código e entidade `tags` no controle; nada de rótulo).
    try {
      let tetoTags: AvisoTetoTags | undefined;
      x.mapaTags = await lerMapaDeTagsDeClasse(d.cliente, (a) => { tetoTags = a; });
      // O24: o tamanho do mapa fica registrado (só número). Mapa vazio = aviso (contagem sem rótulo nem dado de pessoa); a coleta segue e o status não muda.
      await registrarContagem(d.pool, S, coletaId, 'tags_classe_no_mapa', { lidos: x.mapaTags.size, inseridos: 0, jaExistentes: 0, falhas: 0 });
      if (x.mapaTags.size === 0) await registrarContagem(d.pool, S, coletaId, 'aviso_mapa_classe_vazio', { lidos: 0, inseridos: 0, jaExistentes: 0, falhas: 1 });
      // Aviso, não falha (o status não muda): só contagens, em `ctl_coleta_contagem` (lidos = páginas lidas; falhas = páginas que ficaram sem ler).
      if (tetoTags !== undefined) {
        await registrarContagem(d.pool, S, coletaId, 'tags_teto_paginas', { lidos: tetoTags.lidas, inseridos: 0, jaExistentes: 0, falhas: tetoTags.declaradas - tetoTags.lidas });
      }
    } catch (e) {
      if (!(e instanceof ErroBusinessMap)) throw e;
      x.falhas.push(e.tipo);
      await registrarFalha(d.pool, S, coletaId, 'tags', null, falhaGravada(e), repetidor.tentativas());
      fatal = true;
    }
    for (const quadro of d.quadros) {
      for (const estado of ESTADOS) {
        if (fatal) break;
        const anterior = paginas[`${quadro}|${estado}`];
        if (anterior !== undefined && anterior.total > 0 && anterior.ultima >= anterior.total) continue;
        const c: ResumoStream = { quadro, estado, lidos: 0, inseridos: 0, jaExistentes: 0, falhas: 0, transicoes: { lidas: 0, inseridas: 0, jaExistentes: 0, invalidas: 0 } };
        try {
          await lerStream(x, quadro, estado, Math.max(1, anterior?.ultima ?? 1), c);
        } catch (e) {
          if (!(e instanceof ErroBusinessMap)) throw e;
          c.falhas += 1;
          x.falhas.push(e.tipo);
          await registrarFalha(d.pool, S, coletaId, `card_${quadro}_${estado}`, null, falhaGravada(e), repetidor.tentativas());
          fatal = !NAO_FATAIS.has(e.tipo);
        }
        streams.push(c);
        await registrarContagem(d.pool, S, coletaId, `card_${quadro}_${estado}`, c);
        await registrarContagem(d.pool, S, coletaId, `transicao_${quadro}_${estado}`,
          { lidos: c.transicoes.lidas, inseridos: c.transicoes.inseridas, jaExistentes: c.transicoes.jaExistentes, falhas: c.transicoes.invalidas });
      }
    }

    if (x.mapaTags !== undefined) await registrarContagem(d.pool, S, coletaId, 'cards_com_etiqueta', { lidos: x.cardsComEtiqueta, inseridos: 0, jaExistentes: 0, falhas: 0 });

    let usuarios: ResultadoUsuarios | null = null;
    if (!fatal) {
      usuarios = await resolverResponsaveis(d.pool, d.cliente, x.vistos, d.agora(), S, d.sal);
      if (usuarios.falha !== null) await registrarFalha(d.pool, S, coletaId, 'usuario', null, usuarios.falha);
      await registrarContagem(d.pool, S, coletaId, 'usuario_nao_resolvido', { lidos: 0, inseridos: 0, jaExistentes: 0, falhas: usuarios.naoResolvidos });
    }

    const lidos = streams.reduce((s, c) => s + c.lidos, 0);
    // falha só de `/users` não derruba a coleta (plano F3): fica em `usuarios.falha` e em `ctl_coleta_falha`; o status olha cards e referência
    const estado: StatusFinal = x.falhas.length === 0 ? 'sucesso' : lidos > 0 ? 'parcial' : 'falha';
    await emTransacao(d.pool, async (db) => {
      if (estado === 'sucesso') await db.query(`UPDATE ${S.bm}.ctl_coleta SET marca_dagua_ate = $2 WHERE coleta_id = $1`, [coletaId, iniciadaEm]);
      await fecharColeta(db, {
        fonte: 'businessmap', coletaId, status: estado, agora: d.agora(),
        erroResumo: estado === 'sucesso' ? null : `${CATEGORIA[x.falhas[0]!] ?? 'desconhecido'}: ${x.falhas.length} falha(s) (${[...new Set(x.falhas)].join(', ')})`.slice(0, 500),
      }, S);
    });
    const falhas: Record<string, number> = {};
    for (const f of x.falhas) falhas[f] = (falhas[f] ?? 0) + 1;
    return { coletaId, modo: efetivo.tipo, estado, inicioCarga, retomada, releitura, streams, usuarios, referencia, motivosPendentes: x.motivosPendentes, falhas };
  } catch (e) {
    // erro de banco ou de programação: fecha como falha (sem a mensagem, que pode trazer valor) e repassa
    await emTransacao(d.pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId, status: 'falha', erroResumo: 'desconhecido: erro-interno', agora: d.agora() }, S)).catch(() => undefined);
    throw e;
  }
}
