import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import type { Esquemas } from '../../../plataforma/db/esquemas.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../../plataforma/db/pool.js';

// Pedido 119, E1.20 (L4, K-898): mecanismo das categorias de investimento da aba Capacidade do Tático (decisão P5 e Q-E = a do dono).
// As regras vêm do arquivo versionado `docs/architecture/fontes/capacidade-categorias.json` e são carregadas por `ref:sync` em
// `dspd_bm.ref_capacidade_categoria` (vigência: nunca apaga nem sobrescreve; versão de critério T2.6 com o hash do arquivo). A função
// `classificarCategoria` é pura: a primeira regra que casa, na ordem, vence; sem regra que case, a hora vai para `nao-classificado`.
// Vale só para a aba Capacidade: nenhum outro painel nem critério publicado lê estas regras. Nenhuma regra, tabela ou retorno guarda pessoa.

export const ARQUIVO_CATEGORIAS = new URL('../../../../../docs/architecture/fontes/capacidade-categorias.json', import.meta.url);
/** Prefixo de `ref_versao_criterio.referencia` desta carga: `119:ref-capacidade-categorias:<versao do arquivo>:<sha256 do arquivo>`. */
export const PREFIXO_REFERENCIA_CATEGORIAS = '119:ref-capacidade-categorias:';
export const MAX_REGRAS = 200;
/** Categoria de saída quando nenhuma regra casa (e, com a herança da Q-E = a, quando nenhum card da cadeia tem a finalidade). */
export const CATEGORIA_NAO_CLASSIFICADO = 'nao-classificado';
/** As 10 categorias (data-model §13.2; as 9 do dono mais a de saída). O CHECK da migração 0055 repete esta lista. */
export const CATEGORIAS = [
  'sustentacao', 'discovery', 'administrativo', 'capacitacao', 'consultoria', 'evolucao-negocio', 'saude-tecnologica',
  'eficiencia-engenharia', 'regulatorio', CATEGORIA_NAO_CLASSIFICADO,
] as const;
export type Categoria = (typeof CATEGORIAS)[number];
/** O que a regra olha no card. `finalidade` herda do card acima (Q-E = a); os demais valem só no próprio card. `coluna` é a etapa. */
export const TIPOS_DE_REGRA = ['objetivo', 'finalidade', 'tipo', 'template', 'coluna', 'card_sprint_ciclo'] as const;
export type TipoDeRegra = (typeof TIPOS_DE_REGRA)[number];
/** Teto da cadeia de cards acima que a herança percorre (guarda contra ciclo de dados). */
export const PROFUNDIDADE_MAXIMA_CATEGORIA = 20;

export class ErroCategorias extends Error {
  constructor(readonly tipo: 'arquivo' | 'mudanca' | 'vigencia', mensagem: string) {
    super(mensagem);
    this.name = 'ErroCategorias';
  }
}

/** Minúsculas, sem acento e só `a-z0-9` separado por hífen: "Obrigação legal" e `saude_tecnologica` viram `obrigacao-legal` e `saude-tecnologica`. */
export const slug = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const valor = z.string().min(1).max(80).regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
export const esquemaCategorias = z
  .object({
    versao: z.string().regex(/^[A-Za-z0-9._-]{1,40}$/),
    regras: z
      .array(
        z.object({
          id: z.string().min(1).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
          ordem: z.number().int().min(1).max(32_000),
          tipoRegra: z.enum(TIPOS_DE_REGRA),
          valor,
          categoria: z.enum(CATEGORIAS),
        }).strict(),
      )
      .max(MAX_REGRAS),
  })
  .strict()
  .superRefine((d, ctx) => {
    const erro = (i: number, message: string): void => { ctx.addIssue({ code: 'custom', path: ['regras', i], message }); };
    const ids = new Set<string>();
    const ordens = new Set<number>();
    const casamentos = new Set<string>();
    for (const [i, r] of d.regras.entries()) {
      if (ids.has(r.id)) erro(i, 'id de regra repetido');
      if (ordens.has(r.ordem)) erro(i, 'ordem repetida');
      // duas regras com o mesmo tipo e valor: a segunda nunca seria alcançada (a primeira que casa vence)
      const c = `${r.tipoRegra}|${slug(r.valor)}`;
      if (casamentos.has(c)) erro(i, 'regra repetida para o mesmo tipo e valor');
      ids.add(r.id); ordens.add(r.ordem); casamentos.add(c);
    }
  });
export type ArquivoCategorias = z.infer<typeof esquemaCategorias>;
export type RegraCategoria = ArquivoCategorias['regras'][number];
export interface CategoriasLidas { arquivo: ArquivoCategorias; sha256: string }

/** Lê e valida o texto (nunca grava). O hash é o do texto exato do arquivo. A mensagem cita só onde está o erro, nunca o valor. */
export function analisarCategorias(conteudo: string): CategoriasLidas {
  let bruto: unknown;
  try {
    bruto = JSON.parse(conteudo);
  } catch {
    throw new ErroCategorias('arquivo', 'o arquivo das categorias da capacidade não é um JSON válido');
  }
  const r = esquemaCategorias.safeParse(bruto);
  if (!r.success) {
    const onde = [...new Set(r.error.issues.map((i) => i.path.slice(0, 2).join('.') || 'raiz'))].join(', ');
    throw new ErroCategorias('arquivo', `o arquivo das categorias da capacidade é inválido (${onde})`);
  }
  return { arquivo: r.data, sha256: createHash('sha256').update(conteudo, 'utf8').digest('hex') };
}
export const lerCategorias = (caminho: URL | string = ARQUIVO_CATEGORIAS): CategoriasLidas => analisarCategorias(readFileSync(caminho, 'utf8'));

/* ---------- classificação (pura) ---------- */

/**
 * O card como a classificação o vê: só atributos de card, nunca pessoa. Texto livre entra como veio (a regra compara pelo `slug`).
 * `pai` é o card acima (story, frente, projeto). `ehSubtarefa` marca a subtarefa: ela não tem atributo próprio e segue o card dela (P5).
 */
export interface CardParaCategoria {
  objetivo?: string | null;
  finalidade?: string | null;
  tipo?: string | null;
  template?: string | null;
  coluna?: string | null;
  cardSprintCiclo?: string | null;
  ehSubtarefa?: boolean;
  pai?: CardParaCategoria | null;
}
export interface ResultadoCategoria { categoria: Categoria; regraId: string | null }

const NAO_CLASSIFICADO: ResultadoCategoria = { categoria: CATEGORIA_NAO_CLASSIFICADO, regraId: null };
const preenchido = (t: string | null | undefined): t is string => t !== undefined && t !== null && slug(t) !== '';

/** Valor de `finalidade` do card: o do próprio card ou o do card mais próximo acima que tiver o campo (Q-E = a). */
function finalidadeHerdada(card: CardParaCategoria): string | null {
  let atual: CardParaCategoria | null | undefined = card;
  for (let i = 0; atual && i < PROFUNDIDADE_MAXIMA_CATEGORIA; i++, atual = atual.pai) {
    if (preenchido(atual.finalidade)) return slug(atual.finalidade);
  }
  return null;
}

/** Card que vale para a hora: a subtarefa segue o card dela; sem card acima, não há de onde classificar. */
function cardDaHora(card: CardParaCategoria): CardParaCategoria | null {
  let atual: CardParaCategoria | null | undefined = card;
  for (let i = 0; atual?.ehSubtarefa === true; i++) {
    if (i >= PROFUNDIDADE_MAXIMA_CATEGORIA) return null;
    atual = atual.pai;
  }
  return atual ?? null;
}

/**
 * A categoria da hora apontada em `card` (P5): o card onde a hora foi apontada, e a subtarefa segue o card dela. As regras valem na ordem
 * (`ordem` crescente, a primeira que casa vence), então o objetivo "Obrigação legal" leva a Regulatório antes da finalidade. Sem regra que
 * case, `nao-classificado`. Não muda a lista recebida.
 */
export function classificarCategoria(card: CardParaCategoria, regras: readonly RegraCategoria[]): ResultadoCategoria {
  const alvo = cardDaHora(card);
  if (alvo === null) return NAO_CLASSIFICADO;
  const doCard = (tipo: TipoDeRegra): string | null => {
    if (tipo === 'finalidade') return finalidadeHerdada(alvo);
    const bruto = { objetivo: alvo.objetivo, tipo: alvo.tipo, template: alvo.template, coluna: alvo.coluna, card_sprint_ciclo: alvo.cardSprintCiclo }[tipo];
    return preenchido(bruto) ? slug(bruto) : null;
  };
  for (const r of [...regras].sort((a, b) => a.ordem - b.ordem)) {
    if (doCard(r.tipoRegra) === slug(r.valor)) return { categoria: r.categoria, regraId: r.id };
  }
  return NAO_CLASSIFICADO;
}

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
