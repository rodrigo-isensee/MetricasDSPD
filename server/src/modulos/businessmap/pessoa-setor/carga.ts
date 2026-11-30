import type { Esquemas } from '../../../plataforma/db/esquemas.js';
import { emTransacao, type PoolLike } from '../../../plataforma/db/pool.js';
import { CAMPO_SETOR_CENTRO_CUSTO } from '../../referencia/index.js';
import { ErroPessoaSetor } from './arquivo.js';
import { analisarLista, planejar, type Existente, type ExistenteGrupo, type Pessoa } from './lista.js';

export const REFERENCIA_CRITERIO = '113:setor-da-pessoa-lista-rh';
export const METRICA_SETOR_PESSOA = 'apontamento-setor-pessoa';
/** Pedido 123 (RHC-B2): contas do BusinessMap da mesma linha do RH contam como uma pessoa na Capacidade. */
export const REFERENCIA_CRITERIO_GRUPO = '123:contas-da-pessoa-lista-rh';
/**
 * A2 do review: esta versão em `ref_versao_criterio` é só procedência (`incluido_por_versao_id` é NOT NULL) e não vira marca em gráfico: `apontamento-capacidade` não está no catálogo nem na leitura de marcas do Apontamento.
 * A marca T2.6 da Capacidade tem fonte única, a versão em código (`VERSAO_CRITERIO_CAPACIDADE_CONTAS_DA_PESSOA`, RHC-B3a, que ainda não existe nesta branch), com a data dela; esta carga não cria outra marca.
 */
export const METRICA_GRUPO_CONTAS = 'apontamento-capacidade';
const DESCRICAO_GRUPO = 'Contas do BusinessMap da mesma linha do RH contam como uma pessoa na aba Capacidade do Apontamento';
const MOTIVO_GRUPO = 'Decisão do dono (pedido 119, 2026-11-30, juntar numa pessoa; P-RHC-M35 forma A): a lista do RH liga as contas da mesma pessoa.';
const DESCRICAO = 'Setor da pessoa no Apontamento: o CLT da lista do RH pertence ao setor do seu centro de custo; o terceiro, ao setor do quadro do card';
const MOTIVO = 'Decisão do dono (pedido 113, K-600; 16a, 19a e 21a): o setor deixa de ser só o do card. A lista vale também para trás (22a).';

/** Só contagens (M2.5, A2): vão à saída padrão do comando e nunca a tabela, log nem mensagem. */
export interface ResultadoCarga {
  lidas: number; casadas: number; semPar: number; ambiguas: number; abertas: number; fechadas: number; iguais: number;
  grupos: number; contasAgrupadas: number; abertasGrupo: number; fechadasGrupo: number; iguaisGrupo: number; gravou: boolean;
}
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
 * Grupo de contas (pedido 123): o último apontamento de cada conta é lido no mesmo snapshot, só para escolher a principal, e fica em memória (A4). O par de contas vai a
 * `ref_pessoa_grupo` na mesma transação do setor, com a referência de critério `123:contas-da-pessoa-lista-rh`.
 */
export async function carregarPessoaSetor(d: { coletor: PoolLike; ref: PoolLike; S: Esquemas }, texto: string, a: ArgsCarga): Promise<ResultadoCarga> {
  const base = await emTransacao(d.coletor, async (db) => {
    await db.query('SET TRANSACTION READ ONLY');
    const pessoas = await db.query<{ pessoa_ref: string; responsavel_id: string; responsavel_nome: string }>(`SELECT pessoa_ref, responsavel_id, responsavel_nome FROM ${d.S.bm}.dim_responsavel`);
    const centros = await db.query<{ codigo: string }>(`SELECT codigo FROM ${d.S.bm}.ref_dominio WHERE campo = $1 AND vigente_ate IS NULL`, [CAMPO_SETOR_CENTRO_CUSTO]);
    const gravados = await db.query<{ pessoa_ref: string; centro_custo: string; vigente_de: string; vigente_ate: string | null }>(`SELECT pessoa_ref, centro_custo, vigente_de, vigente_ate FROM ${d.S.bm}.ref_pessoa_setor`);
    const grupos = await db.query<{ pessoa_ref: string; pessoa_ref_principal: string; vigente_de: string; vigente_ate: string | null }>(`SELECT pessoa_ref, pessoa_ref_principal, vigente_de::text AS vigente_de, vigente_ate::text AS vigente_ate FROM ${d.S.bm}.ref_pessoa_grupo`);
    const apontou = await db.query<{ pessoa_ref: string; ultimo: string }>(`SELECT pessoa_ref, max(data_apontamento)::text AS ultimo FROM ${d.S.bm}.fato_apontamento WHERE excluido_em IS NULL AND pessoa_ref IS NOT NULL GROUP BY pessoa_ref`);
    return {
      ultimoApontamento: new Map(apontou.rows.map((r) => [r.pessoa_ref, r.ultimo])),
      existentesGrupo: grupos.rows.map((r): ExistenteGrupo => ({ pessoaRef: r.pessoa_ref, principal: r.pessoa_ref_principal, vigenteDe: r.vigente_de, vigenteAte: r.vigente_ate })),
      pessoas: pessoas.rows.map((r): Pessoa => ({ pessoaRef: r.pessoa_ref, responsavelId: r.responsavel_id, nome: r.responsavel_nome })),
      centros: new Set(centros.rows.map((r) => r.codigo)),
      existentes: gravados.rows.map((r): Existente => ({ pessoaRef: r.pessoa_ref, centro: r.centro_custo, vigenteDe: r.vigente_de, vigenteAte: r.vigente_ate })),
    };
  });
  if (base.centros.size === 0) throw new ErroPessoaSetor('mapa de centros de custo vazio no domínio (rode o bm:ref-sync)');
  const p = planejar(analisarLista(texto, base.centros), base.pessoas, base.existentes, a.vigenteDe, { existentes: base.existentesGrupo, ultimoApontamento: base.ultimoApontamento });
  const r: ResultadoCarga = { lidas: p.lidas, casadas: p.casadas, semPar: p.semPar, ambiguas: p.ambiguas, abertas: p.abrir.length, fechadas: p.fechar.length, iguais: p.iguais, grupos: p.grupos, contasAgrupadas: p.contasAgrupadas, abertasGrupo: p.abrirGrupo.length, fechadasGrupo: p.fecharGrupo.length, iguaisGrupo: p.iguaisGrupo, gravou: false };
  if (!a.gravar || p.semPar + p.ambiguas > 0 || (p.abrir.length === 0 && p.fechar.length === 0 && p.abrirGrupo.length === 0 && p.fecharGrupo.length === 0)) return r;
  await emTransacao(d.ref, async (db) => {
    const versaoDe = async (referencia: string, descricao: string, motivo: string, metrica: string): Promise<string> => {
      const ja = await db.query<{ versao_id: string }>(`SELECT versao_id FROM ${d.S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = $1`, [referencia]);
      let versao = ja.rows[0]?.versao_id;
      if (versao === undefined) {
        versao = (await db.query<{ versao_id: string }>(
          `INSERT INTO ${d.S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em) VALUES ($1, 'businessmap', $2, $3, $4, now()) RETURNING versao_id`,
          [a.vigenteDe, descricao, motivo, referencia])).rows[0]!.versao_id;
        await db.query(`INSERT INTO ${d.S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [versao, metrica]);
      }
      return versao;
    };
    if (p.abrir.length > 0 || p.fechar.length > 0) {
      const versao = await versaoDe(REFERENCIA_CRITERIO, DESCRICAO, MOTIVO, METRICA_SETOR_PESSOA);
      await db.query(`UPDATE ${d.S.bm}.ref_pessoa_setor SET vigente_ate = ($2::date - 1) WHERE vigente_ate IS NULL AND pessoa_ref = ANY($1::bigint[])`, [p.fechar, a.vigenteDe]);
      await db.query(
        `INSERT INTO ${d.S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) SELECT t.p, t.c, $3::date, $4 FROM unnest($1::bigint[], $2::text[]) AS t(p, c)`,
        [p.abrir.map((x) => x.pessoaRef), p.abrir.map((x) => x.centro), a.vigenteDe, versao]);
    }
    if (p.abrirGrupo.length > 0 || p.fecharGrupo.length > 0) {
      const versao = await versaoDe(REFERENCIA_CRITERIO_GRUPO, DESCRICAO_GRUPO, MOTIVO_GRUPO, METRICA_GRUPO_CONTAS);
      await db.query(`UPDATE ${d.S.bm}.ref_pessoa_grupo SET vigente_ate = ($2::date - 1) WHERE vigente_ate IS NULL AND pessoa_ref = ANY($1::bigint[])`, [p.fecharGrupo, a.vigenteDe]);
      await db.query(
        `INSERT INTO ${d.S.bm}.ref_pessoa_grupo (pessoa_ref, pessoa_ref_principal, vigente_de, incluido_por_versao_id) SELECT t.p, t.q, $3::date, $4 FROM unnest($1::bigint[], $2::bigint[]) AS t(p, q)`,
        [p.abrirGrupo.map((x) => x.pessoaRef), p.abrirGrupo.map((x) => x.principal), a.vigenteDe, versao]);
    }
  });
  return { ...r, gravou: true };
}
