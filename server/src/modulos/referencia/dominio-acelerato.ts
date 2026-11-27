import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { METRICA_IDS, METRICAS_SUSTENTACAO } from '@metricas-dspd/contratos';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type PoolLike } from '../../plataforma/db/pool.js';
import { rotuloDeSetorSeguro } from './setor.js';

/**
 * Sincronização do `ref_dominio` do `dspd_ac` a partir do arquivo versionado `docs/architecture/fontes/acelerato-dominio.json`
 * (pedido 056, E4.28; ADR 0023, item 5). Só INSERT de vigência nova e UPDATE de `vigente_ate`: nada é apagado nem sobrescrito.
 * Cada mudança de lista registra uma versão de critério (T2.6) com o hash do arquivo. Nenhum dado de pessoa passa por aqui:
 * o arquivo só traz chaves e nomes de domínio, e a lista de campos é fechada. Escrita pelo papel de referência (`dspd_ref`).
 */
export const ARQUIVO_DOMINIO = new URL('../../../../docs/architecture/fontes/acelerato-dominio.json', import.meta.url);

/** Campos de `ref_dominio` que o arquivo pode trazer (conjunto fechado). */
export const CAMPOS_DOMINIO = [
  'tipo_recorte', 'organizacao_recorte', 'equipe', 'etapa', 'prioridade', 'categoria', 'descricao_workflow', 'natureza_prefixo', 'campo_personalizado', 'etapa_fluxo', 'fluxo_proc',
  // Valores permitidos dos campos de etapa de tratamento `lista` (`campoDominioEtapa`); só valores, nunca texto livre nem dado de pessoa.
  'cpe_motivo_escalacao', 'cpe_motivo_encerramento', 'cpe_tipo_prioridade', 'cpe_motivo_pendencia', 'cpe_avaliacao_problema', 'cpe_prioridade_ajustada',
  // Setor de cada equipe (pedido 116, B1): `codigo` = chave da equipe, `rotulo` = nome do setor. Fora do recorte e do vocabulário da coleta (não entra nos hashes que a travam).
  'setor_equipe',
] as const;
/** Listas de chave: o código é a chave numérica em texto decimal (recorte e `categoria_key`). */
export const CAMPOS_DE_CHAVE: readonly string[] = ['tipo_recorte', 'organizacao_recorte', 'equipe', 'categoria', 'etapa_fluxo', 'setor_equipe'];
/**
 * Listas em que a posição (`ordem`, o índice do item no arquivo) tem significado: `etapa_fluxo` guarda a posição de cada etapa no desenho do
 * fluxo de atendimento (L9-c do 069; `codigo` = `kanbanStatusKey`, `rotulo` = nome da etapa). Nelas, mudar só a posição é mudança da lista.
 */
export const CAMPOS_COM_ORDEM: readonly string[] = ['etapa_fluxo'];

/** Data civil existente no formato AAAA-MM-DD (2026-02-30 não passa). */
export function dataCivilValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const d = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}
export class ErroDominio extends Error {
  constructor(readonly tipo: 'arquivo' | 'vigencia', mensagem: string) {
    super(mensagem);
    this.name = 'ErroDominio';
  }
}

// Sem controle, sem formatação invisível (U+200B, bidi), sem separador de linha ou parágrafo (U+2028, U+2029) e sem arroba
// (um e-mail nunca entra como valor de domínio). Vale para os valores das listas e para os textos da versão de critério.
export const textoSeguro = (max: number): z.ZodString => z.string().min(1).max(max).regex(/^[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}@]+$/u, 'caractere não aceito');
/**
 * Lista FECHADA dos setores da Sustentação (P-116-1 = 4a): os mesmos 6 nomes do setor do fluxo, só como nomes, guardados do lado do Acelerato
 * (nada é lido da outra fonte). Setor novo exige mudança de código e pergunta ao dono antes.
 */
export const SETORES_SUSTENTACAO: readonly string[] = [
  'Sistemas Corporativos', 'Escritório de Processos e Projetos', 'Sistemas de Vendas e Operações', 'Plataformas', 'Ciência de Dados', 'Marketing e Vendas',
];
const itemDominio = z.object({ codigo: textoSeguro(80), rotulo: textoSeguro(120) }).strict();

export type Item = { codigo: string; rotulo: string };
const listasDe = (dominios: Partial<Record<string, Item[]>>): [string, Item[]][] =>
  Object.entries(dominios).filter((e): e is [string, Item[]] => e[1] !== undefined);

export const esquemaDominio = z
  .object({
    versao: z.literal(1),
    versao_criterio: z
      .object({
        dominio: z.literal('acelerato'),
        descricao: textoSeguro(300),
        motivo: textoSeguro(500),
        referencia: textoSeguro(300),
        // Métricas que a mudança afeta (T2.6, decisão 15a: só as cujo valor muda): vão para `ref_versao_criterio_metrica`. Omitido = nenhuma.
        // Só métricas da sustentação: as fontes não se misturam (id de outra fonte ou desconhecido recusa a carga).
        afeta: z.array(z.enum(METRICA_IDS).refine((m) => METRICAS_SUSTENTACAO.includes(m), 'métrica fora da sustentação')).max(40).default([]),
      })
      .strict(),
    schema: z.literal('dspd_ac'),
    tabela: z.literal('ref_dominio'),
    regra: textoSeguro(2000),
    dominios: z.partialRecord(z.enum(CAMPOS_DOMINIO), z.array(itemDominio).min(1).max(32_000)),
  })
  .strict()
  .superRefine((d, ctx) => {
    for (const [campo, itens] of listasDe(d.dominios)) {
      const vistos = new Set<string>();
      for (const [i, item] of itens.entries()) {
        if (vistos.has(item.codigo)) ctx.addIssue({ code: 'custom', path: ['dominios', campo, i, 'codigo'], message: 'código repetido' });
        vistos.add(item.codigo);
        if (CAMPOS_DE_CHAVE.includes(campo) && !/^\d{1,15}$/.test(item.codigo)) {
          ctx.addIssue({ code: 'custom', path: ['dominios', campo, i, 'codigo'], message: 'a chave do recorte é numérica' });
        }
      }
    }
    // setor_equipe: a chave tem de existir na lista `equipe` do mesmo arquivo e o nome do setor, na lista fechada (sem sobrenome em caixa alta nem arroba). A mensagem não cita o valor.
    const equipes = new Set((d.dominios.equipe ?? []).map((e) => e.codigo));
    for (const [i, item] of (d.dominios.setor_equipe ?? []).entries()) {
      if (!equipes.has(item.codigo)) ctx.addIssue({ code: 'custom', path: ['dominios', 'setor_equipe', i, 'codigo'], message: 'equipe fora da lista equipe' });
      if (!SETORES_SUSTENTACAO.includes(item.rotulo) || !rotuloDeSetorSeguro(item.rotulo)) {
        ctx.addIssue({ code: 'custom', path: ['dominios', 'setor_equipe', i, 'rotulo'], message: 'setor fora da lista fechada' });
      }
    }
  });
export type ArquivoDominio = z.infer<typeof esquemaDominio>;

export interface DominioLido { arquivo: ArquivoDominio; sha256: string }

/** Lê e valida o texto (nunca grava nada). O hash é o do texto exato do arquivo. */
export function analisarDominio(texto: string): DominioLido {
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    throw new ErroDominio('arquivo', 'o arquivo de domínio do Acelerato não é um JSON válido');
  }
  const r = esquemaDominio.safeParse(bruto);
  if (!r.success) {
    const onde = [...new Set(r.error.issues.map((i) => i.path.slice(0, 2).join('.') || 'raiz'))].join(', ');
    throw new ErroDominio('arquivo', `o arquivo de domínio do Acelerato é inválido (${onde})`);
  }
  return { arquivo: r.data, sha256: createHash('sha256').update(texto, 'utf8').digest('hex') };
}

export const lerDominio = (caminho: URL | string = ARQUIVO_DOMINIO): DominioLido => analisarDominio(readFileSync(caminho, 'utf8'));

export interface LinhaVigente { campo: string; codigo: string; rotulo: string; vigente_de: string; ordem?: number }
export interface Insercao { campo: string; codigo: string; rotulo: string; ordem: number }
export interface Fechamento { campo: string; codigo: string }
/** Última data de vigência já registrada por campo (a maior entre `vigente_de` e `vigente_ate`). */
export type UltimaVigencia = ReadonlyMap<string, string>;
export interface RecusaDominio { campo: string; mensagem: string }
export interface PlanoDominio { inserir: Insercao[]; fechar: Fechamento[]; campos: number; inicial: boolean; recusados: RecusaDominio[] }

/**
 * Compara o arquivo com as linhas vigentes dos campos que o arquivo traz. Campo ausente do arquivo não é tocado.
 * Código novo abre vigência; rótulo diferente fecha a anterior e abre a nova; código que saiu da lista só fecha.
 * Só a ordem diferente não muda nada (a posição não altera o significado da lista), exceto nas listas de `CAMPOS_COM_ORDEM`, em que a posição é o dado.
 * Data menor que a última vigência do campo é recusada quando o campo muda: sem períodos sobrepostos nem versão T2.6 com data passada.
 * Na recusa por campo (`porCampo`, bm:ref-sync, K-383) valem os dois motivos: data anterior à última vigência e vigência já aberta na data.
 */
export function planejarDominio(
  arquivo: { dominios: Partial<Record<string, Item[]>> }, vigentes: readonly LinhaVigente[], hoje: string, ultima: UltimaVigencia = new Map(),
  opcoes: { porCampo?: boolean } = {},
): PlanoDominio {
  const inserir: Insercao[] = [];
  const fechar: Fechamento[] = [];
  const recusados: RecusaDominio[] = [];
  const campos = listasDe(arquivo.dominios);
  for (const [campo, itens] of campos) {
    const ins: Insercao[] = [];
    const fec: Fechamento[] = [];
    const atuais = new Map(vigentes.filter((v) => v.campo === campo).map((v) => [v.codigo, v]));
    const desejados = new Set<string>();
    for (const [ordem, item] of itens.entries()) {
      desejados.add(item.codigo);
      const atual = atuais.get(item.codigo);
      if (atual?.rotulo === item.rotulo && (!CAMPOS_COM_ORDEM.includes(campo) || atual.ordem === ordem)) continue;
      if (atual !== undefined) fec.push({ campo, codigo: item.codigo });
      ins.push({ campo, codigo: item.codigo, rotulo: item.rotulo, ordem });
    }
    for (const codigo of atuais.keys()) if (!desejados.has(codigo)) fec.push({ campo, codigo });
    let recusa: string | undefined;
    const ultimo = ultima.get(campo);
    if (ultimo !== undefined && hoje < ultimo && ins.length + fec.length > 0) {
      recusa = `ref_dominio ${campo}: a data ${hoje} é anterior à última vigência do campo (${ultimo}); use essa data ou uma posterior`;
    } else if (fec.some((f) => atuais.get(f.codigo)!.vigente_de >= hoje)) {
      recusa = `ref_dominio ${campo}: já existe vigência aberta em ${hoje} para o mesmo código; repita depois dessa data`;
    }
    if (recusa === undefined) { inserir.push(...ins); fechar.push(...fec); continue; }
    // Padrão (Acelerato): tudo ou nada. Por campo (bm:ref-sync, K-383): só o campo que mudou e foi recusado (data anterior à última vigência do campo ou vigência já aberta hoje) fica de fora; os outros gravam.
    if (!opcoes.porCampo) throw new ErroDominio('vigencia', recusa);
    recusados.push({ campo, mensagem: recusa });
  }
  return { inserir, fechar, campos: campos.length, inicial: vigentes.length === 0, recusados };
}

export interface ResultadoDominio {
  sha256: string;
  campos: number;
  inseridas: number;
  fechadas: number;
  versaoRegistrada: boolean;
}

export const referenciaDaVersao = (sha256: string, dia: string): string => `056:ref-dominio:${sha256}:${dia}`;

/**
 * Lê as vigentes, planeja e grava numa transação só (tudo ou nada). Sem diferença nada é gravado (idempotente); com diferença
 * grava a vigência e registra a versão de critério (T2.6) com o hash do arquivo e a data da carga (P-E10-4), uma por hash e dia:
 * voltar a um arquivo já visto deixa versão nova, com data nova; repetir a mesma carga no mesmo dia não duplica. As métricas marcadas são as de
 * `versao_criterio.afeta` do arquivo (decisão de negócio, escrita no PR que muda o arquivo); sem `afeta` a versão não marca métrica.
 */
export async function sincronizarDominio(
  pool: PoolLike, S: Esquemas, lido: DominioLido, hoje: string, agora: Date,
): Promise<ResultadoDominio> {
  return emTransacao(pool, async (db) => {
    const campos = Object.keys(lido.arquivo.dominios);
    const vigentes = (await db.query<LinhaVigente>(
      `SELECT campo, codigo, rotulo, vigente_de, ordem FROM ${S.ac}.ref_dominio WHERE vigente_ate IS NULL AND campo = ANY($1::text[])`, [campos])).rows;
    const ultimas = (await db.query<{ campo: string; ultima: string }>(
      `SELECT campo, max(greatest(vigente_de, coalesce(vigente_ate, vigente_de)))::text AS ultima FROM ${S.ac}.ref_dominio WHERE campo = ANY($1::text[]) GROUP BY campo`, [campos])).rows;
    const plano = planejarDominio(lido.arquivo, vigentes, hoje, new Map(ultimas.map((u) => [u.campo, u.ultima])));
    for (const f of plano.fechar) {
      await db.query(`UPDATE ${S.ac}.ref_dominio SET vigente_ate = $1 WHERE vigente_ate IS NULL AND campo = $2 AND codigo = $3`, [hoje, f.campo, f.codigo]);
    }
    for (const i of plano.inserir) {
      await db.query(
        `INSERT INTO ${S.ac}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ($1, $2, $3, $4, $5)`, [i.campo, i.codigo, hoje, i.rotulo, i.ordem]);
    }
    const mudou = plano.inserir.length + plano.fechar.length > 0;
    let versaoRegistrada = false;
    if (mudou) {
      const referencia = referenciaDaVersao(lido.sha256, hoje);
      const existe = await db.query(`SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = 'acelerato' AND referencia = $1`, [referencia]);
      if (existe.rows.length === 0) {
        const v = lido.arquivo.versao_criterio;
        const nova = await db.query<{ versao_id: string }>(
          `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
           VALUES ($1, 'acelerato', $2, $3, $4, $5) RETURNING versao_id`, [hoje, v.descricao, v.motivo, referencia, agora.toISOString()]);
        for (const m of new Set(v.afeta)) {
          await db.query(`INSERT INTO ${S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [nova.rows[0]!.versao_id, m]);
        }
        versaoRegistrada = true;
      }
    }
    return { sha256: lido.sha256, campos: plano.campos, inseridas: plano.inserir.length, fechadas: plano.fechar.length, versaoRegistrada };
  });
}
