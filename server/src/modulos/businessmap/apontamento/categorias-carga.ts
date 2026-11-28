import type { Esquemas } from '../../../plataforma/db/esquemas.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../../plataforma/db/pool.js';
import {
  ErroCategorias, PREFIXO_REFERENCIA_CATEGORIAS,
  type ArquivoCategorias, type Categoria, type CategoriasLidas, type RegraCategoria, type TipoDeRegra,
} from './categorias.js';

// Pedido 119, E1.20 (L4, K-898) e K-928: carga das regras de categoria (plano puro, `ref:sync` com `dspd_ref` e leitura das vigentes).
// A classificação pura, o esquema e a leitura do arquivo ficam em `categorias.ts`.

/* ---------- plano (puro) ---------- */

export interface RegraBanco { regra_id: string; ordem: number; tipo_regra: string; valor: string; categoria: string }
export interface MudancaCategorias { abrir: RegraBanco[]; fechar: RegraBanco[] }

const doArquivo = (r: RegraCategoria): RegraBanco => ({ regra_id: r.id, ordem: r.ordem, tipo_regra: r.tipoRegra, valor: r.valor, categoria: r.categoria });
const igual = (a: RegraBanco, b: RegraBanco): boolean => a.ordem === b.ordem && a.tipo_regra === b.tipo_regra && a.valor === b.valor && a.categoria === b.categoria;

/** Regra nova abre; mudada fecha a antiga e abre a nova; retirada só fecha. Nada é apagado. */
export function planejarCategorias(arquivo: ArquivoCategorias, banco: readonly RegraBanco[]): MudancaCategorias {
  const doBanco = new Map(banco.map((b) => [b.regra_id, b]));
  const noArquivo = new Map(arquivo.regras.map((r) => [r.id, doArquivo(r)]));
  const m: MudancaCategorias = { abrir: [], fechar: [] };
  for (const b of banco) if (!noArquivo.has(b.regra_id)) m.fechar.push(b);
  for (const a of noArquivo.values()) {
    const b = doBanco.get(a.regra_id);
    if (b === undefined) m.abrir.push(a);
    else if (!igual(a, b)) { m.fechar.push(b); m.abrir.push(a); }
  }
  return m;
}

/* ---------- carga (dspd_ref) ---------- */

export interface ResultadoCategorias { sha256: string; versao: string; abertas: number; fechadas: number; versaoRegistrada: boolean }
export const referenciaDasCategorias = (versao: string, sha256: string): string => `${PREFIXO_REFERENCIA_CATEGORIAS}${versao}:${sha256}`;

const VIGENTE = 'vigente_ate IS NULL';
const COLUNAS = 'regra_id, ordem::int AS ordem, tipo_regra, valor, categoria';

/**
 * Lê o vigente, planeja e grava numa transação só (tudo ou nada): primeiro fecha (`UPDATE vigente_ate`), depois abre (`INSERT` com `vigente_de`).
 * Sem diferença nada é gravado (idempotente); com diferença registra uma versão de critério nova (T2.6, domínio `businessmap`, data da carga,
 * referência com a versão e o hash do arquivo) e as linhas abertas apontam para ela (`incluido_por_versao_id`).
 */
export async function sincronizarCategorias(pool: PoolLike, S: Esquemas, lido: CategoriasLidas, hoje: string, agora: Date): Promise<ResultadoCategorias> {
  return emTransacao(pool, async (db) => {
    const banco = (await db.query<RegraBanco>(`SELECT ${COLUNAS} FROM ${S.bm}.ref_capacidade_categoria WHERE ${VIGENTE}`)).rows;
    const plano = planejarCategorias(lido.arquivo, banco);
    const base = { sha256: lido.sha256, versao: lido.arquivo.versao };
    if (plano.abrir.length === 0 && plano.fechar.length === 0) return { ...base, abertas: 0, fechadas: 0, versaoRegistrada: false };

    // O rótulo identifica a versão carregada: arquivo mudado com um rótulo já usado por outro conteúdo (outro sha256) recusa. `starts_with`, não LIKE.
    const referencia = referenciaDasCategorias(lido.arquivo.versao, lido.sha256);
    const mesmaVersao = await db.query(
      `SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND starts_with(referencia, $1) AND referencia <> $2 LIMIT 1`,
      [`${PREFIXO_REFERENCIA_CATEGORIAS}${lido.arquivo.versao}:`, referencia]);
    if (mesmaVersao.rows.length > 0) {
      throw new ErroCategorias('mudanca', `a versão "${lido.arquivo.versao}" das categorias já foi carregada com outro conteúdo: troque o campo versao do arquivo`);
    }
    // A vigência nunca volta no tempo.
    const ultima = (await db.query<{ ultima: string | null }>(
      `SELECT max(vigente_desde)::text AS ultima FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND starts_with(referencia, $1)`,
      [PREFIXO_REFERENCIA_CATEGORIAS])).rows[0]!.ultima;
    if (ultima !== null && hoje < ultima) {
      throw new ErroCategorias('vigencia', `a data ${hoje} é anterior à última versão das categorias (${ultima}); use essa data ou uma posterior`);
    }
    const nova = await db.query<{ versao_id: string }>(
      `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ($1, 'businessmap', $2, $3, $4, $5) RETURNING versao_id`,
      [hoje, `Categorias de investimento da aba Capacidade do Tático, versão ${lido.arquivo.versao}`,
        'Carga das regras de categoria de investimento por ref:sync (pedido 119, família capacidade); critério versionado com vigência: vale a partir da data e só para a aba Capacidade.', referencia, agora.toISOString()]);
    const versaoId = nova.rows[0]!.versao_id;
    for (const r of plano.fechar) await db.query(`UPDATE ${S.bm}.ref_capacidade_categoria SET vigente_ate = $1 WHERE ${VIGENTE} AND regra_id = $2`, [hoje, r.regra_id]);
    for (const r of plano.abrir) {
      await db.query(
        `INSERT INTO ${S.bm}.ref_capacidade_categoria (regra_id, ordem, tipo_regra, valor, categoria, incluido_por_versao_id, vigente_de) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [r.regra_id, r.ordem, r.tipo_regra, r.valor, r.categoria, versaoId, hoje]);
    }
    return { ...base, abertas: plano.abrir.length, fechadas: plano.fechar.length, versaoRegistrada: true };
  });
}

/* ---------- leitura (coletor e papéis de leitura) ---------- */

/** Regras vigentes na forma do arquivo, em ordem, para `classificarCategoria`. Sem carga, lista vazia: tudo cai em `nao-classificado`, nunca em chute. */
export async function carregarRegrasCategoria(db: Consultavel, S: Esquemas): Promise<RegraCategoria[]> {
  const linhas = (await db.query<RegraBanco>(`SELECT ${COLUNAS} FROM ${S.bm}.ref_capacidade_categoria WHERE ${VIGENTE} ORDER BY ordem`)).rows;
  return linhas.map((l) => ({
    id: l.regra_id, ordem: l.ordem, tipoRegra: l.tipo_regra as TipoDeRegra, valor: l.valor, categoria: l.categoria as Categoria,
  }));
}
