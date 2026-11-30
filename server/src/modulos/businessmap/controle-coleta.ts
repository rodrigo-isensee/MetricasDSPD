import { createHash } from 'node:crypto';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { hojeEmBrasilia } from '../../plataforma/data.js';
import { CAMPO_CUSTOMIZADO, PREFIXO_VALOR_ID, colunasDosCampos, type LinhaRefDominio } from './dominio-businessmap.js';
import { CAMPOS_NUMERICOS_CARD, COLUNAS_LISTA } from './allow-list.js';

// K-234, Lote 2 (§3.2 do desenho 073-e9): controle de mudança da coleta do BusinessMap, no molde do CA-8 do Acelerato. Só hashes; nunca o valor.
export const CHAVES_COMPARADAS = ['host_sha256', 'quadros_sha256', 'dominio_sha256'] as const;
export type ChaveComparada = (typeof CHAVES_COMPARADAS)[number];
/**
 * K916-C1 (A1 da segurança): `numericos_sha256` é a constante `CAMPOS_NUMERICOS_CARD`, fora de `CHAVES_COMPARADAS` e fora de `dominio_sha256` (o hash da lista
 * continua o da versão anterior, e a base antiga não muda). Só o coletor compara (`numericoMudou`); a varredura e o toque não a têm.
 */
export const CHAVE_NUMERICOS = 'numericos_sha256';
export type HashesColeta = Record<ChaveComparada, string> & { numericos_sha256?: string };
/**
 * Tarefas de `ctl_coleta` cuja última linha de sucesso com a chave é a base dela (por chave, não a última linha).
 * K-234, Lote 2b (§3.5 do desenho): a varredura e a carga do toque também gravam o endereço (e a varredura, os quadros); `dominio_sha256` só existe na coleta.
 * A linha do toque do tipo `incremental` fica fora da base (filtro em `chavesMudadas`): ela roda depois de coleta parcial e não pode consolidar o host novo.
 */
export const TAREFAS_DA_BASE: Record<ChaveComparada, readonly string[]> = {
  host_sha256: ['coleta_incremental', 'varredura', 'carga_toque'], quadros_sha256: ['coleta_incremental', 'varredura'], dominio_sha256: ['coleta_incremental'],
};
/** Orientação da recusa da varredura e do toque: eles não têm opção própria; o reconhecimento é feito num lugar só. */
export const ORIENTACAO_RECONHECER = 'reconheça com bm:coleta incremental --reconhecer-mudanca';

const sha256 = (t: string): string => createHash('sha256').update(t).digest('hex');
/** Quadros ordenados e sem repetição: só a troca de ordem em `BUSINESSMAP_QUADROS_IDS` não para a coleta. */
export const quadrosSha256 = (quadros: readonly number[]): string => sha256([...new Set(quadros)].sort((a, b) => a - b).join(','));
/** Linhas brutas de `ref_dominio` que decidem a coleta: `campo|codigo|rotulo` ordenadas (a `ordem` fica fora; lista vazia é estável). */
export const dominioSha256 = (linhas: readonly LinhaRefDominio[]): string => sha256(linhas.map((l) => `${l.campo}|${l.codigo}|${l.rotulo}`).sort().join('\n'));
/** K916-C1: hash próprio do mapa de campos numéricos (campo numérico novo = mapa mudou = releitura L4, só GET, sem conferir `ref_dominio`). */
export const numericosSha256 = (): string => sha256(Object.entries(CAMPOS_NUMERICOS_CARD).map(([id, nome]) => `numerico|${id}|${nome}`).sort().join('\n'));
export const hashesDaColeta = (hostBase: string, quadros: readonly number[], linhas: readonly LinhaRefDominio[]): HashesColeta =>
  ({ host_sha256: sha256(hostBase), quadros_sha256: quadrosSha256(quadros), dominio_sha256: dominioSha256(linhas), numericos_sha256: numericosSha256() });

/** Nomes (nunca valores) das chaves que diferem da base; chave sem nenhuma linha de sucesso na base não é comparada. */
// Decisão (QA A3 do K-234 L2): a base é a última linha de SUCESSO com a chave. Coleta com `--reconhecer-mudanca` que termina `parcial`
// não grava base nova; a seguinte, sem a opção, recusa de novo. Intencional: só uma coleta completa consolida o parâmetro novo.
// Coberto em `coleta-businessmap.test.ts` (caso "A3 (decisão)").
// Mesma decisão para o endereço no toque incremental (A1 da segurança e A7 do review do K-234 L2b): ele roda depois de coleta parcial e grava `host_sha256`,
// então a linha dele (`carga_toque` com `tipo = 'incremental'`) fica fora da base. Só a carga e o portão do toque entram (coberto no caso "A3 (decisão): toque incremental").
export async function chavesMudadas(db: Consultavel, S: Esquemas, atual: Partial<HashesColeta>): Promise<ChaveComparada[]> {
  return (await compararComBase(db, S, atual)).mudadas;
}

/** Como `chavesMudadas`, e devolve também o `finalizado_em` da linha-base de cada chave mudada (K-234 L3: o dia da base da lista sai da mesma linha da comparação). */
async function compararComBase(db: Consultavel, S: Esquemas, atual: Partial<HashesColeta>): Promise<{ mudadas: ChaveComparada[]; finalizadoEm: Partial<Record<ChaveComparada, Date | null>> }> {
  const mudadas: ChaveComparada[] = [];
  const finalizadoEm: Partial<Record<ChaveComparada, Date | null>> = {};
  for (const k of CHAVES_COMPARADAS) {
    const hash = atual[k];
    if (hash === undefined) continue; // chave que o chamador não compara (a varredura e o toque não têm lista)
    const r = await db.query<{ valor: string; finalizado_em: Date | null }>(
      `SELECT finalizado_em, parametros ->> $2 AS valor FROM ${S.bm}.ctl_coleta WHERE status = 'sucesso' AND tarefa = ANY($1::text[]) AND NOT (tarefa = 'carga_toque' AND COALESCE(parametros ->> 'tipo', '') = 'incremental') AND parametros ->> $2 IS NOT NULL ORDER BY coleta_id DESC LIMIT 1`,
      [TAREFAS_DA_BASE[k], k]);
    const base = r.rows[0]?.valor;
    if (base !== undefined && base !== hash) { mudadas.push(k); finalizadoEm[k] = r.rows[0]!.finalizado_em; }
  }
  return { mudadas, finalizadoEm };
}

export type RecusaDeParametros = { codigo: 'parametros-mudaram' | 'reconhecimento-sem-versao' | 'lista-sobrescrita'; chaves: (ChaveComparada | typeof CHAVE_NUMERICOS)[] };

/**
 * K916-C1: o hash dos numéricos mudou? A base é a última linha de sucesso da coleta que o tem. Sem ele em nenhuma linha, mas com a base da lista
 * (`dominio_sha256`) já gravada, é a base da versão anterior: mudou (é o deploy do campo 45). Sem nenhuma base, não é comparado (primeira carga).
 */
async function numericoMudou(db: Consultavel, S: Esquemas, atual: string | undefined): Promise<boolean> {
  if (atual === undefined) return false;
  const consulta = async (k: string): Promise<string | undefined> => (await db.query<{ valor: string }>(
    `SELECT finalizado_em, parametros ->> $2 AS valor FROM ${S.bm}.ctl_coleta WHERE status = 'sucesso' AND tarefa = ANY($1::text[]) AND parametros ->> $2 IS NOT NULL ORDER BY coleta_id DESC LIMIT 1`,
    [TAREFAS_DA_BASE.dominio_sha256, k])).rows[0]?.valor;
  const base = await consulta(CHAVE_NUMERICOS);
  return base === undefined ? (await consulta('dominio_sha256')) !== undefined : base !== atual;
}
/** `releitura`: com a opção e campo novo no mapa, a execução vira a releitura dos cards antigos (§3.4); nunca junto com uma recusa. */
export interface ConferenciaParametros { recusa: RecusaDeParametros | null; releitura: boolean }

const PREFIXO_VERSAO_BM = '069:ref-bm-campos:';
/** Campos de `ref_dominio` que `dominio_sha256` cobre (os mesmos de `linhasDaColeta`); só constantes do código. */
const CAMPOS_DA_COLETA: readonly string[] = [CAMPO_CUSTOMIZADO, ...COLUNAS_LISTA, ...COLUNAS_LISTA.map((c) => `${PREFIXO_VALOR_ID}${c}`)];

/**
 * K-234 L3 (§3.3): lista mudada, com a opção, precisa de vigência nova (`vigente_de` ou `vigente_ate` no dia do último sucesso ou depois) e, para cada
 * data nova, da versão `businessmap` `069:ref-bm-campos:` com `vigente_desde` nessa data (a mesma consulta do Acelerato). Devolve o código da recusa ou `null`.
 */
async function recusaDeVersaoDaLista(db: Consultavel, S: Esquemas, dia: string): Promise<'lista-sobrescrita' | 'reconhecimento-sem-versao' | null> {
  const datas = await db.query<{ tem_versao: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM ${S.core}.ref_versao_criterio v WHERE v.dominio = 'businessmap' AND starts_with(v.referencia, $3) AND v.vigente_desde = d.data) AS tem_versao
       FROM (SELECT vigente_de AS data FROM ${S.bm}.ref_dominio WHERE campo = ANY($1::text[]) AND vigente_de >= $2::date
             UNION SELECT vigente_ate FROM ${S.bm}.ref_dominio WHERE campo = ANY($1::text[]) AND vigente_ate >= $2::date) d`,
    [CAMPOS_DA_COLETA, dia, PREFIXO_VERSAO_BM]);
  if (datas.rows.length === 0) return 'lista-sobrescrita';
  return datas.rows.some((r) => !r.tem_versao) ? 'reconhecimento-sem-versao' : null;
}

/**
 * K-234 L3 (§3.4, A3 e decisão 31a): há campo novo no mapa? Um par (`field_id`, coluna) vigente e válido (`colunasDosCampos`) é novo quando tem linha com
 * `vigente_de >= dia` e nenhuma linha do mesmo par cobre o dia anterior a `dia`. O par, e não só o `field_id`, faz o campo que troca de coluna contar como novo
 * para a coluna nova. Um campo gravado no mesmo dia do último sucesso conta (a releitura a mais é o lado seguro). Só nomes; o `field_id` não sai daqui.
 */
async function haCampoNovo(db: Consultavel, S: Esquemas, dia: string, linhas: readonly LinhaRefDominio[]): Promise<boolean> {
  const validos = colunasDosCampos(linhas);
  if (validos.size === 0) return false;
  const r = await db.query<{ codigo: string; rotulo: string }>(
    `SELECT DISTINCT n.codigo, n.rotulo FROM ${S.bm}.ref_dominio n WHERE n.campo = $1 AND n.vigente_de >= $2::date
       AND NOT EXISTS (SELECT 1 FROM ${S.bm}.ref_dominio o WHERE o.campo = n.campo AND o.codigo = n.codigo AND o.rotulo = n.rotulo
                         AND o.vigente_de <= $2::date - 1 AND (o.vigente_ate IS NULL OR o.vigente_ate >= $2::date))`,
    [CAMPO_CUSTOMIZADO, dia]);
  return r.rows.some((l) => validos.get(l.codigo) === l.rotulo);
}

/**
 * Sem a opção, qualquer chave mudada recusa. Com a opção, endereço e quadros passam (decisão de operação); a lista mudada passa pela conferência de
 * versão (`lista-sobrescrita`, `reconhecimento-sem-versao`) e, se entrou campo novo, pede a releitura (L4, §3.4: `releitura: true`, sem recusa).
 * `linhas`: as vigentes que a coleta lê, para o gatilho de campo novo.
 */
export async function conferirParametros(
  db: Consultavel, S: Esquemas, atual: HashesColeta, reconhecer: boolean, linhas: readonly LinhaRefDominio[],
): Promise<ConferenciaParametros> {
  const { mudadas, finalizadoEm } = await compararComBase(db, S, atual);
  const numerico = await numericoMudou(db, S, atual.numericos_sha256);
  const chaves: RecusaDeParametros['chaves'] = numerico ? [...mudadas, CHAVE_NUMERICOS] : mudadas;
  if (chaves.length === 0) return { recusa: null, releitura: false };
  if (!reconhecer) return { recusa: { codigo: 'parametros-mudaram', chaves }, releitura: false };
  // numérico novo: reconhecer basta para pedir a releitura, sem a vigência de `ref_dominio` (o campo 45 não está lá); a lista mudada junto ainda é conferida
  if (!chaves.includes('dominio_sha256')) return { recusa: null, releitura: numerico };
  // a chave mudou, logo tem linha-base: o dia civil (Brasília) do último sucesso que a deu (sem `finalizado_em`, `1970-01-01`: o mais rígido)
  const fim = finalizadoEm.dominio_sha256;
  const dia = fim === null || fim === undefined ? '1970-01-01' : hojeEmBrasilia(fim);
  const versao = await recusaDeVersaoDaLista(db, S, dia);
  if (versao !== null) return { recusa: { codigo: versao, chaves: ['dominio_sha256'] }, releitura: false };
  return { recusa: null, releitura: numerico || await haCampoNovo(db, S, dia, linhas) };
}

/** K-234 L4 (§3.4, A6): o menor `inicio_carga` entre as cargas iniciais com sucesso; `null` sem nenhuma. Só data, dos `parametros` que a própria coleta gravou. */
export async function menorInicioCarga(db: Consultavel, S: Esquemas): Promise<string | null> {
  const r = await db.query<{ inicio: string | null }>(
    `SELECT min(parametros ->> 'inicio_carga') AS inicio FROM ${S.bm}.ctl_coleta
     WHERE tarefa = 'coleta_incremental' AND status = 'sucesso' AND parametros ->> 'tipo' = 'carga_inicial'
       AND parametros ->> 'inicio_carga' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'`);
  return r.rows[0]?.inicio ?? null;
}

/**
 * K-234, Lote 2b (§3.5): varredura (endereço e quadros) e carga/portão do toque (só endereço) comparam com a mesma base da coleta (`TAREFAS_DA_BASE`),
 * sem opção própria: o reconhecimento é feito uma vez pelo `bm:coleta --reconhecer-mudanca`. Devolve a recusa (só nomes de chave) ou `null`.
 */
export async function recusaSemReconhecimento(db: Consultavel, S: Esquemas, atual: Partial<HashesColeta>): Promise<RecusaDeParametros | null> {
  const chaves = await chavesMudadas(db, S, atual);
  return chaves.length === 0 ? null : { codigo: 'parametros-mudaram', chaves };
}
