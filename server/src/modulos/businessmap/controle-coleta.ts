import { createHash } from 'node:crypto';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import type { LinhaRefDominio } from './dominio-businessmap.js';

// K-234, Lote 2 (§3.2 do desenho 073-e9): controle de mudança da coleta do BusinessMap, no molde do CA-8 do Acelerato. Só hashes; nunca o valor.
export const CHAVES_COMPARADAS = ['host_sha256', 'quadros_sha256', 'dominio_sha256'] as const;
export type ChaveComparada = (typeof CHAVES_COMPARADAS)[number];
export type HashesColeta = Record<ChaveComparada, string>;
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
export const dominioSha256 = (linhas: readonly LinhaRefDominio[]): string =>
  sha256(linhas.map((l) => `${l.campo}|${l.codigo}|${l.rotulo}`).sort().join('\n'));
export const hashesDaColeta = (hostBase: string, quadros: readonly number[], linhas: readonly LinhaRefDominio[]): HashesColeta =>
  ({ host_sha256: sha256(hostBase), quadros_sha256: quadrosSha256(quadros), dominio_sha256: dominioSha256(linhas) });

/** Nomes (nunca valores) das chaves que diferem da base; chave sem nenhuma linha de sucesso na base não é comparada. */
// Decisão (QA A3 do K-234 L2): a base é a última linha de SUCESSO com a chave. Coleta com `--reconhecer-mudanca` que termina `parcial`
// não grava base nova; a seguinte, sem a opção, recusa de novo. Intencional: só uma coleta completa consolida o parâmetro novo.
// Coberto em `coleta-businessmap.test.ts` (caso "A3 (decisão)").
// Mesma decisão para o endereço no toque incremental (A1 da segurança e A7 do review do K-234 L2b): ele roda depois de coleta parcial e grava `host_sha256`,
// então a linha dele (`carga_toque` com `tipo = 'incremental'`) fica fora da base. Só a carga e o portão do toque entram (coberto no caso "A3 (decisão): toque incremental").
export async function chavesMudadas(db: Consultavel, S: Esquemas, atual: Partial<HashesColeta>): Promise<ChaveComparada[]> {
  const mudadas: ChaveComparada[] = [];
  for (const k of CHAVES_COMPARADAS) {
    const hash = atual[k];
    if (hash === undefined) continue; // chave que o chamador não compara (a varredura e o toque não têm lista)
    const r = await db.query<{ valor: string }>(
      `SELECT parametros ->> $2 AS valor FROM ${S.bm}.ctl_coleta WHERE status = 'sucesso' AND tarefa = ANY($1::text[]) AND NOT (tarefa = 'carga_toque' AND COALESCE(parametros ->> 'tipo', '') = 'incremental') AND parametros ->> $2 IS NOT NULL ORDER BY coleta_id DESC LIMIT 1`,
      [TAREFAS_DA_BASE[k], k]);
    const base = r.rows[0]?.valor;
    if (base !== undefined && base !== hash) mudadas.push(k);
  }
  return mudadas;
}

export type RecusaDeParametros = { codigo: 'parametros-mudaram' | 'reconhecimento-sem-versao'; chaves: ChaveComparada[] };
/**
 * Sem a opção, qualquer chave mudada recusa. Com a opção, endereço e quadros passam (decisão de operação); a lista mudada recusa com
 * `reconhecimento-sem-versao` até o Lote 3 trazer a conferência de vigência e versão (A2 do review: o L2 nasce fechado).
 */
export async function conferirParametros(db: Consultavel, S: Esquemas, atual: HashesColeta, reconhecer: boolean): Promise<RecusaDeParametros | null> {
  const chaves = await chavesMudadas(db, S, atual);
  if (chaves.length === 0) return null;
  if (!reconhecer) return { codigo: 'parametros-mudaram', chaves };
  return chaves.includes('dominio_sha256') ? { codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] } : null;
}

/**
 * K-234, Lote 2b (§3.5): varredura (endereço e quadros) e carga/portão do toque (só endereço) comparam com a mesma base da coleta (`TAREFAS_DA_BASE`),
 * sem opção própria: o reconhecimento é feito uma vez pelo `bm:coleta --reconhecer-mudanca`. Devolve a recusa (só nomes de chave) ou `null`.
 */
export async function recusaSemReconhecimento(db: Consultavel, S: Esquemas, atual: Partial<HashesColeta>): Promise<RecusaDeParametros | null> {
  const chaves = await chavesMudadas(db, S, atual);
  return chaves.length === 0 ? null : { codigo: 'parametros-mudaram', chaves };
}
