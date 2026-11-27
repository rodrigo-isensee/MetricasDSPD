import type { Esquemas } from '../../../plataforma/db/esquemas.js';
import { emTransacao, type PoolLike } from '../../../plataforma/db/pool.js';
import { CAMPO_SETOR_CENTRO_CUSTO } from '../../referencia/index.js';
import { ErroPessoaSetor } from './arquivo.js';
import { analisarLista, planejar, type Existente, type Pessoa } from './lista.js';

export const REFERENCIA_CRITERIO = '113:setor-da-pessoa-lista-rh';
export const METRICA_SETOR_PESSOA = 'apontamento-setor-pessoa';
const DESCRICAO = 'Setor da pessoa no Apontamento: o CLT da lista do RH pertence ao setor do seu centro de custo; o terceiro, ao setor do quadro do card';
const MOTIVO = 'Decisão do dono (pedido 113, K-600; 16a, 19a e 21a): o setor deixa de ser só o do card. A lista vale também para trás (22a).';

export interface ResultadoCarga { lidas: number; casadas: number; semPar: number; ambiguas: number; abertas: number; fechadas: number; iguais: number; gravou: boolean }
export interface ArgsCarga { arquivo: string; vigenteDe: string; gravar: boolean }

/** Data de calendário real: `2026-02-31` não passa (o `Date.parse` rola para março). */
const dataExiste = (v: string): boolean => { const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v; };

/** `--arquivo <caminho> --vigente-de AAAA-MM-DD [--gravar]`. Não existe opção de contorno do sem par (A2). Mensagem fixa, sem eco do argumento. */
export function analisarArgumentosPessoaSetor(argv: readonly string[]): ArgsCarga {
  const r: { arquivo?: string; vigenteDe?: string; gravar: boolean } = { gravar: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--gravar') r.gravar = true;
    else if (argv[i] === '--arquivo' && r.arquivo === undefined && argv[i + 1] !== undefined) r.arquivo = argv[++i]!;
    else if (argv[i] === '--vigente-de' && r.vigenteDe === undefined && argv[i + 1] !== undefined) r.vigenteDe = argv[++i]!;
    else throw new ErroPessoaSetor('uso');
  }
  if (r.arquivo === undefined || r.vigenteDe === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(r.vigenteDe) || !dataExiste(r.vigenteDe)) throw new ErroPessoaSetor('uso');
  return { arquivo: r.arquivo, vigenteDe: r.vigenteDe, gravar: r.gravar };
}

/**
 * Carga (K-600 L4): o coletor lê `dim_responsavel` num snapshot `READ ONLY` e o casamento é em memória (M4.2). Sem par ou ambíguo acima de zero: nada é gravado, nem com `--gravar` (17a).
 * Grava com `dspd_ref` numa transação só: só INSERT e fechamento de `vigente_ate`; nunca DELETE nem outro UPDATE (o gatilho da tabela garante).
 */
export async function carregarPessoaSetor(d: { coletor: PoolLike; ref: PoolLike; S: Esquemas }, texto: string, a: ArgsCarga): Promise<ResultadoCarga> {
  const base = await emTransacao(d.coletor, async (db) => {
    await db.query('SET TRANSACTION READ ONLY');
    const pessoas = await db.query<{ pessoa_ref: string; responsavel_id: string; responsavel_nome: string }>(`SELECT pessoa_ref, responsavel_id, responsavel_nome FROM ${d.S.bm}.dim_responsavel`);
    const centros = await db.query<{ codigo: string }>(`SELECT codigo FROM ${d.S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_SETOR_CENTRO_CUSTO]);
    const gravados = await db.query<{ pessoa_ref: string; centro_custo: string; vigente_de: string; vigente_ate: string | null }>(`SELECT pessoa_ref, centro_custo, vigente_de, vigente_ate FROM ${d.S.bm}.ref_pessoa_setor`);
    return {
      pessoas: pessoas.rows.map((r): Pessoa => ({ pessoaRef: r.pessoa_ref, responsavelId: r.responsavel_id, nome: r.responsavel_nome })),
      centros: new Set(centros.rows.map((r) => r.codigo)),
      existentes: gravados.rows.map((r): Existente => ({ pessoaRef: r.pessoa_ref, centro: r.centro_custo, vigenteDe: r.vigente_de, vigenteAte: r.vigente_ate })),
    };
  });
  if (base.centros.size === 0) throw new ErroPessoaSetor('mapa de centros de custo vazio no domínio (rode o bm:ref-sync)');
  const p = planejar(analisarLista(texto, base.centros), base.pessoas, base.existentes, a.vigenteDe);
  const r: ResultadoCarga = { lidas: p.lidas, casadas: p.casadas, semPar: p.semPar, ambiguas: p.ambiguas, abertas: p.abrir.length, fechadas: p.fechar.length, iguais: p.iguais, gravou: false };
  if (!a.gravar || p.semPar + p.ambiguas > 0 || (p.abrir.length === 0 && p.fechar.length === 0)) return r;
  await emTransacao(d.ref, async (db) => {
    const ja = await db.query<{ versao_id: string }>(`SELECT versao_id FROM ${d.S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = $1`, [REFERENCIA_CRITERIO]);
    let versao = ja.rows[0]?.versao_id;
    if (versao === undefined) {
      versao = (await db.query<{ versao_id: string }>(
        `INSERT INTO ${d.S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em) VALUES ($1, 'businessmap', $2, $3, $4, now()) RETURNING versao_id`,
        [a.vigenteDe, DESCRICAO, MOTIVO, REFERENCIA_CRITERIO])).rows[0]!.versao_id;
      await db.query(`INSERT INTO ${d.S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [versao, METRICA_SETOR_PESSOA]);
    }
    await db.query(`UPDATE ${d.S.bm}.ref_pessoa_setor SET vigente_ate = ($2::date - 1) WHERE vigente_ate IS NULL AND pessoa_ref = ANY($1::bigint[])`, [p.fechar, a.vigenteDe]);
    await db.query(
      `INSERT INTO ${d.S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) SELECT t.p, t.c, $3::date, $4 FROM unnest($1::bigint[], $2::text[]) AS t(p, c)`,
      [p.abrir.map((x) => x.pessoaRef), p.abrir.map((x) => x.centro), a.vigenteDe, versao]);
  });
  return { ...r, gravou: true };
}
