import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CATEGORIA_NAO_CLASSIFICADO, CATEGORIAS_CAPACIDADE, type CategoriaCapacidade } from '@metricas-dspd/contratos';
import { z } from 'zod';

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
export { CATEGORIA_NAO_CLASSIFICADO };
/** As 10 categorias (data-model §13.2): a lista única do contrato (F-ID1), sem lista própria. O CHECK da migração 0055 repete os ids. */
export const CATEGORIAS = CATEGORIAS_CAPACIDADE;
export type Categoria = CategoriaCapacidade;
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
  /** Nome do tipo no BusinessMap (`ref_tipo_card.nome`; a regra `tipo` compara o slug dele). Nunca o `dim_card.tipo`. */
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
