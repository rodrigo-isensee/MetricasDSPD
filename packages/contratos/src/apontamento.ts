import { z } from 'zod'
import {
  MINIMO_AMOSTRA,
  PISO_AMOSTRA,
  SEM_VALOR_ABAIXO_DO_PISO,
  marcacaoCriterioSchema,
  taxaSchema,
} from './comum'
import { seloFrescorSchema } from './coletas'

/**
 * Contrato de `GET /api/apontamento` (aba Apontamento, pedido 059, plano §3.9, versão 1).
 * Rota única e resposta agregada; nenhum campo traz `user_id`, `responsavel_id`, comentário, título de subtarefa ou
 * e-mail. Horas em segundos inteiros (o front só formata). Pessoa só por `pessoaRef` (chave opaca, ADR 0020 R4-4).
 * Cláusulas da exceção: o1 ordem neutra, o2 sem semáforo nem média por pessoa, o3 percentual a partir de 1 apontamento,
 * abaixo de 20 com o aviso de amostra pequena e `n` (decisão 18b, 2026-11-23, ADR 0039; o `pct` abaixo de 20 em
 * `pctComPisoSchema`, objeto fechado pela ADR 0036: campo opcional `pct` na variante `insuficiente`, aceite na v1 do L4b do K-592, ADR 0039), o4 fora da exportação.
 * Mudar a forma depois que o front começar é mudança de contrato (`docs/contratos/politica-de-mudanca.md`).
 */
export const VERSAO_CONTRATO_APONTAMENTO = 1 as const

/** Janela máxima da consulta (12 meses) e do mapa diário (M-7 do UX), em dias corridos, inclusive nas duas pontas. */
export const JANELA_MAXIMA_DIAS = 366
export const JANELA_DIARIO_MAXIMA_DIAS = 62

// ---------- primitivos ----------
/** Dia do calendário (dias desde 1970-01-01) de um AAAA-MM-DD existente; `null` se a data não existe (ex.: 2026-02-30). */
function diaCivil(iso: string): number | null {
  const ms = Date.parse(`${iso}T00:00:00Z`)
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== iso) return null
  return ms / 86_400_000
}

const dataCivil = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/) // AAAA-MM-DD, America/Sao_Paulo
  .refine((v) => diaCivil(v) !== null, { message: 'Data inexistente' })
const mesCivil = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) // AAAA-MM
const instante = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?([+-]\d{2}:\d{2}|Z)$/)
const idNumerico = z.string().regex(/^\d{1,12}$/) // card_id, type_id do BusinessMap
const codigo = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(40) // códigos de lista fechada da referência
const idEquipe = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/) // slug(nome do time) ou `sem-time`, o mesmo formato do fluxo
const segundos = z.number().int().nonnegative()
const contagem = z.number().int().nonnegative()

/**
 * Chave opaca de pessoa (`dim_responsavel.pessoa_ref`), nunca o `user_id` do BusinessMap (ADR 0020, R4-4). `outra-area` é a
 * entrada única que soma quem não é do time (decisão do dono, 2026-11-02): sem nome nem chave de pessoa.
 */
export const PESSOA_OUTRA_AREA = 'outra-area'
export const pessoaRefSchema = z.union([
  z.string().regex(/^p[1-9]\d{0,8}$/),
  z.literal(PESSOA_OUTRA_AREA),
])
export type PessoaRef = z.infer<typeof pessoaRefSchema>

/**
 * Identificador único da linha sem projeto (card sem iniciativa na referência) em `opcoes.projetos` e em
 * `registroIncompleto` (`projeto.id` e `projetoIds`). Não é um projeto (K-324). Desde a 0.8.0 `distribuicao.porProjeto` não a traz mais (113, K-668). Valor fixo, parte do contrato.
 */
export const ID_SEM_PROJETO = 'sem-projeto'

/** Flags de qualidade (§3.4; não excludentes, M-11 do UX). "completo" (K-742) = card com iniciativa sem flag de texto nem valor-atipico. */
export const FLAGS_QUALIDADE = [
  'sem-comentario',
  'generico',
  'sem-vinculo',
  'sem-iniciativa',
  'valor-atipico',
] as const
export const flagQualidadeSchema = z.enum(FLAGS_QUALIDADE)
export type FlagQualidade = z.infer<typeof flagQualidadeSchema>
export const filtroQualidadeSchema = z.enum([...FLAGS_QUALIDADE, 'completo'])

export const NIVEIS_MATRIZ = ['tipo', 'subtarefa', 'subgrupo'] as const // um nível por vez (CA-5)
export type NivelMatriz = (typeof NIVEIS_MATRIZ)[number]
export const FAIXAS_DIARIO = ['zero', 'ate-4h', '4h-a-8h', 'mais-de-8h'] as const // faixas fixas (M-6 do UX)
export type FaixaDiario = (typeof FAIXAS_DIARIO)[number]

/**
 * Percentual com limite de 20 (o3; P-1 do UX). Abaixo de 20 o `pct` é OPCIONAL (decisão 18b, ADR 0039, L4b): presente = amostra pequena
 * (n de `PISO_AMOSTRA` a 19), que a interface mostra sempre com o aviso e `n`; ausente = não calculado (0 apontamento).
 */
export const pctComPisoSchema = z.discriminatedUnion('status', [
  z
    .object({
      status: z.literal('ok'),
      n: z.number().int().min(MINIMO_AMOSTRA),
      pct: z.number().nonnegative(),
    })
    .strict(),
  z
    .object({
      status: z.literal('insuficiente'),
      n: z
        .number()
        .int()
        .nonnegative()
        .max(MINIMO_AMOSTRA - 1),
      minimo: z.literal(MINIMO_AMOSTRA),
      pct: z.exactOptional(z.number().nonnegative()),
    })
    .strict()
    .refine((o) => o.pct === undefined || o.n >= PISO_AMOSTRA, SEM_VALOR_ABAIXO_DO_PISO),
])
export type PctComPiso = z.infer<typeof pctComPisoSchema>

// ---------- consulta ----------
const lista = <T extends z.ZodType>(item: T, max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? (v === '' ? [] : v.split(',')) : v),
    z.array(item).max(max),
  )

/** Dois limites juntos ou nenhum, `de <= ate` e janela de até `maximoDias` dias (inclusive). Sem eco do valor recebido. */
function conferirJanela(
  de: string | undefined,
  ate: string | undefined,
  maximoDias: number,
  nomes: readonly [string, string],
  ctx: z.RefinementCtx,
): void {
  if (de === undefined && ate === undefined) return
  if (de === undefined || ate === undefined) {
    ctx.addIssue({
      code: 'custom',
      path: [de === undefined ? nomes[0] : nomes[1]],
      message: 'Informe os dois limites do período ou nenhum',
    })
    return
  }
  const d0 = diaCivil(de) as number // as datas já passaram por `dataCivil`
  const d1 = diaCivil(ate) as number
  if (d1 < d0) ctx.addIssue({ code: 'custom', path: [nomes[1]], message: 'Fim anterior ao início' })
  else if (d1 - d0 + 1 > maximoDias)
    ctx.addIssue({
      code: 'custom',
      path: [nomes[1]],
      message: `Período acima do máximo de ${String(maximoDias)} dias`,
    })
}

/** Modos de recorte da aba (K-600): por projeto, ou por setor e equipe (pessoas do time). */
export const MODOS_APONTAMENTO = ['projeto', 'equipe'] as const
export type ModoApontamento = (typeof MODOS_APONTAMENTO)[number]

const vazio = (v: readonly unknown[] | undefined): boolean => v === undefined || v.length === 0

/** Exclusão presa ao `modo` (só quando ele vem; sem `modo` seria endurecer a entrada). 400 só com `path`, sem eco do valor. */
function conferirModo(
  c: {
    modo?: ModoApontamento | undefined
    projeto?: string[] | undefined
    equipe?: string[] | undefined
    setor?: string[] | undefined
  },
  ctx: z.RefinementCtx,
): void {
  const proibidos =
    c.modo === 'projeto'
      ? (['equipe', 'setor'] as const)
      : c.modo === 'equipe'
        ? (['projeto'] as const)
        : []
  for (const campo of proibidos)
    if (!vazio(c[campo]))
      ctx.addIssue({ code: 'custom', path: [campo], message: 'Filtro do outro modo' })
}

/**
 * Consulta de `GET /api/apontamento`. Sem `de`/`ate`, o servidor usa o período padrão do painel
 * (P-3 do UX: 12 semanas); janela máxima de 12 meses (366 dias). `diarioDe`/`diarioAte`: janela do mapa diário
 * (M-7 do UX, padrão 4 semanas, máximo 62 dias). Consulta estrita: chave desconhecida = 400 (CA-AP-6). Quem responde
 * 400 devolve só `path` e código dos problemas, nunca `message` nem o valor recebido (B-4).
 */
export const consultaApontamentoSchema = z
  .object({
    de: dataCivil.optional(),
    ate: dataCivil.optional(),
    pessoa: lista(pessoaRefSchema, 200).optional(),
    projeto: lista(z.union([idNumerico, z.literal(ID_SEM_PROJETO)]), 200).optional(), // card_id da raiz (dim_card_raiz) ou `sem-projeto` (Fora de projeto)
    tipo: lista(idNumerico, 50).optional(), // type_id
    equipe: lista(idEquipe, 50).optional(), // slug do time do card (097 L2); só recorte, nunca agrupamento
    setor: lista(idEquipe, 50).optional(), // slug do setor do quadro do card (097 K-337); só recorte, nunca agrupamento
    /** K-600: modo de recorte. Opcional (aditivo): sem `modo` a consulta vale como antes; com `modo`, os filtros do outro modo são recusados. */
    modo: z.enum(MODOS_APONTAMENTO).optional(),
    subtarefa: lista(codigo, 50).optional(),
    subgrupo: lista(codigo, 50).optional(),
    qualidade: lista(filtroQualidadeSchema, 6).optional(),
    nivelMatriz: z.enum(NIVEIS_MATRIZ).default('tipo'),
    diarioDe: dataCivil.optional(),
    diarioAte: dataCivil.optional(),
    // P-5 da segurança e M-5 do UX: marcar e manter; ocultar é escolha de quem lê
    anomalos: z.enum(['incluir', 'ocultar']).default('incluir'),
  })
  .strict()
  .superRefine((c, ctx) => {
    conferirModo(c, ctx)
    conferirJanela(c.de, c.ate, JANELA_MAXIMA_DIAS, ['de', 'ate'], ctx)
    conferirJanela(
      c.diarioDe,
      c.diarioAte,
      JANELA_DIARIO_MAXIMA_DIAS,
      ['diarioDe', 'diarioAte'],
      ctx,
    )
  })
export type ConsultaApontamento = z.infer<typeof consultaApontamentoSchema>

// ---------- blocos da resposta ----------
/** Teto dos rótulos vindos da origem (título de card raiz, tipo, subgrupo); o mesmo de `rotuloRef` e do rótulo de pessoa. */
export const MAX_ROTULO = 200
const opcaoSchema = z.object({ id: z.string(), rotulo: z.string().max(MAX_ROTULO) }).strict()

/** Rótulos fixos de pessoa com `nomesReais: false` (A5 do parecer 059-alfa): nada além disso é aceito. */
export const ROTULO_PESSOA_NAO_IDENTIFICADA = 'Pessoa não identificada'
export const ROTULO_OUTRA_AREA = 'Outra área'
export const rotuloFixoDePessoa = (rotulo: string): boolean =>
  /^Pessoa [1-9]\d{0,8}$/.test(rotulo) ||
  rotulo === ROTULO_PESSOA_NAO_IDENTIFICADA ||
  rotulo === ROTULO_OUTRA_AREA

export const pessoaApontamentoSchema = z
  .object({
    pessoaRef: pessoaRefSchema,
    /** Nome real só com `APONTAMENTO_NOMES` ligado (R4-5); senão "Pessoa n". Sem de-para: "Pessoa não identificada" (CA-10). */
    rotulo: z.string().min(1).max(MAX_ROTULO),
    identificada: z.boolean(),
  })
  .strict()
export type PessoaApontamento = z.infer<typeof pessoaApontamentoSchema>

/** Linha de distribuição (projeto, tipo, subgrupo). `participacao` = parte das horas do bloco. */
const linhaDistribuicaoSchema = z
  .object({
    id: z.string(),
    rotulo: z.string().max(MAX_ROTULO),
    segundos,
    apontamentos: contagem,
    participacao: pctComPisoSchema,
    /** Só em projeto: raiz fora dos quadros coletados (Q-A7). */
    foraDoEscopo: z.boolean().optional(),
  })
  .strict()

const blocoBaseSchema = z.object({ n: contagem, unidade: z.literal('apontamentos') }).strict()

export const kpisApontamentoSchema = z
  .object({
    segundos,
    apontamentos: contagem,
    pessoasAtivas: contagem,
    completos: taxaSchema, // k de n apontamentos de card COM iniciativa sem flag de texto nem valor-atipico (K-742); % a partir de 1 (abaixo de 20, amostra pequena)
    atipicos: contagem, // apontamentos com valor-atipico no recorte (CA-7)
  })
  .strict()

export const distribuicaoApontamentoSchema = z
  .object({
    base: blocoBaseSchema,
    /**
     * Só projetos (card do tipo Projeto no quadro do Gerente), sem a linha `sem-projeto` (113, K-668, 0.8.0); a parte (`participacao`) é sobre
     * as horas de projeto e o piso de 20 conta só apontamentos de projeto. Forma igual à anterior. Quem precisa do total de projeto soma
     * `segundos` e `apontamentos` desta lista; `base` e as outras listas seguem sobre todas as horas do recorte.
     */
    porProjeto: z.array(linhaDistribuicaoSchema),
    porTipo: z.array(linhaDistribuicaoSchema),
    porSubgrupo: z.array(linhaDistribuicaoSchema),
  })
  .strict()

const qualidadePorFlagSchema = z
  .object({ flag: flagQualidadeSchema, apontamentos: contagem, pct: pctComPisoSchema })
  .strict()

export const qualidadeApontamentoSchema = z
  .object({
    geral: z.object({ completos: taxaSchema, porFlag: z.array(qualidadePorFlagSchema) }).strict(),
    /**
     * o3: percentual por pessoa; abaixo de 20 apontamentos, amostra pequena: `completos` (taxa) e o `pct` por flag
     * (`pctComPisoSchema`) trazem o `pct` de 1 a 19.
     */
    porPessoa: z.array(
      z
        .object({
          pessoaRef: pessoaRefSchema,
          apontamentos: contagem,
          completos: taxaSchema,
          porFlag: z.array(qualidadePorFlagSchema),
        })
        .strict(),
    ),
    /** Flags não excludentes: a soma dos percentuais passa de 100% (M-11). */
    flagsNaoExcludentes: z.literal(true),
  })
  .strict()

export const matrizApontamentoSchema = z
  .object({
    nivel: z.enum(NIVEIS_MATRIZ),
    colunas: z.array(opcaoSchema),
    linhas: z.array(
      z
        .object({
          pessoaRef: pessoaRefSchema,
          segundos, // soma da linha
          apontamentos: contagem,
          celulas: z.array(
            z.object({ colunaId: z.string(), segundos, participacao: pctComPisoSchema }).strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict()

/** Utilização = realizadas ÷ capacidade, sem teto (pode passar de 1), leitura relativa (M-4 do UX); piso de 20 (o3). */
const utilizacaoSchema = pctComPisoSchema

export const capacidadeApontamentoSchema = z
  .object({
    horasPorDiaSegundos: segundos, // jornada do último dia do período: 8 h do calendário antes de 2026-11-25 (versão de critério da capacidade), 8 h 48 min dali em diante
    mensal: z.array(
      z
        .object({
          mes: mesCivil,
          capacidadeSegundos: segundos, // soma por pessoa-dia útil ativa (C-8, Q-A9)
          realizadoSegundos: segundos,
          apontamentos: contagem,
          utilizacao: utilizacaoSchema,
          /** Mês corrente cortado na última coleta ok (C-7). */
          parcialAte: dataCivil.nullable(),
        })
        .strict(),
    ),
    porPessoa: z.array(
      z
        .object({
          pessoaRef: pessoaRefSchema,
          inicio: dataCivil, // primeiro apontamento no período (Q-A4, regra da especificação)
          fim: dataCivil, // último apontamento no período
          diasUteis: contagem, // com feriados (C-10)
          capacidadeSegundos: segundos,
          realizadoSegundos: segundos,
          apontamentos: contagem,
          utilizacao: utilizacaoSchema,
        })
        .strict(),
    ),
    leituraRelativa: z.literal(true), // selo fixo "comparação relativa; não é jornada total"
  })
  .strict()

export const diarioApontamentoSchema = z
  .object({
    de: dataCivil,
    ate: dataCivil,
    limiteAtipicoSegundos: segundos, // 16 h por pessoa e dia (P-4 do UX), configurável
    dias: z.array(z.object({ data: dataCivil, util: z.boolean(), feriado: z.boolean() }).strict()), // M-8
    linhas: z.array(
      z
        .object({
          pessoaRef: pessoaRefSchema,
          segundos,
          celulas: z.array(
            z
              .object({
                data: dataCivil,
                segundos,
                faixa: z.enum(FAIXAS_DIARIO),
                atipico: z.boolean(),
              })
              .strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict()

/** Achados gerados por regra (M-1 do UX, CA-11): código + números; o front monta a frase. Nunca nome ou `pessoaRef`. */
export const CODIGOS_ACHADO = [
  'nao-classificado-alto',
  'sem-comentario-alto',
  'concentracao-em-projeto',
  'dias-atipicos',
  'utilizacao-mensal-variou',
] as const
export type CodigoAchado = (typeof CODIGOS_ACHADO)[number]

const rotuloRef = z.string().max(MAX_ROTULO).nullable() // rótulo de projeto/tipo/subgrupo citado, nunca de pessoa
const achado = <C extends CodigoAchado, V extends z.ZodRawShape>(cod: C, valores: V) =>
  z.object({ codigo: z.literal(cod), valores: z.object(valores).strict(), rotuloRef }).strict()

/**
 * `valores` é uma união discriminada por `codigo`, com as chaves propostas em `docs/ux/059-aba-apontamento-textos.md`
 * (DECISÃO TÉCNICA do Jarvis, 2026-11-01 22:20): evita divergência silenciosa entre front e back.
 * Unidades: `pct` e `pctAnterior` em pontos percentuais (12,5 = 12,5%); `n` em apontamentos (dias, em `dias-atipicos`);
 * `limite` em horas por pessoa e dia (o front formata; é o `limiteAtipicoSegundos` do diário dividido por 3600).
 */
export const achadoApontamentoSchema = z.discriminatedUnion('codigo', [
  achado('nao-classificado-alto', { pct: z.number().nonnegative(), n: contagem }),
  achado('sem-comentario-alto', { pct: z.number().nonnegative(), n: contagem }),
  // rótulo do projeto em `rotuloRef`; a participação é sobre as horas de projeto (113, K-668). `horasSemProjeto` (horas) é legado: opcional
  // só para o front antigo continuar lendo; o servidor deixou de emiti-lo na 0.8.0.
  achado('concentracao-em-projeto', {
    pct: z.number().nonnegative(),
    horasSemProjeto: z.number().nonnegative().optional(),
  }),
  achado('dias-atipicos', { n: contagem, limite: z.number().positive() }),
  achado('utilizacao-mensal-variou', {
    pctAnterior: z.number().nonnegative(),
    pct: z.number().nonnegative(),
    mesAnterior: mesCivil,
    mes: mesCivil,
  }),
])
export type AchadoApontamento = z.infer<typeof achadoApontamentoSchema>

export const opcoesApontamentoSchema = z
  .object({
    pessoas: z.array(pessoaApontamentoSchema), // mesma ordem neutra (o1)
    projetos: z.array(opcaoSchema.extend({ foraDoEscopo: z.boolean() }).strict()),
    tipos: z.array(opcaoSchema),
    equipes: z.array(opcaoSchema).optional(), // times do recorte (097 L2); filtro, nunca comparação
    setores: z.array(opcaoSchema).optional(), // setores do recorte (097 K-337); filtro, nunca comparação
    subtarefas: z.array(opcaoSchema),
    subgrupos: z.array(opcaoSchema),
    historico: z.object({ inicio: dataCivil, fim: dataCivil }).strict(), // limites do período personalizado
  })
  .strict()

/**
 * Pedido 063 (K-200): cards do BusinessMap cujo registro de horas está INCOMPLETO e que têm horas no recorte (período, projeto e tipo; nunca
 * pessoa). Campo aditivo (a versão do contrato segue 1). Sem horas faltantes, sem estimativa, sem contagem de registros e sem pessoa. `total` =
 * `cards.length`. `projetoIds` = ids de projeto (os mesmos de `opcoes.projetos` e de `distribuicao.projeto`, ou `sem-projeto`) que contêm
 * card incompleto: é o que o front usa para o selo da linha do projeto. Lista vazia = nada a avisar.
 */
export const registroIncompletoSchema = z
  .object({
    total: contagem,
    cards: z.array(
      z
        .object({
          cardId: idNumerico,
          titulo: z.string().max(MAX_ROTULO), // título do card do BusinessMap (decisão Q-2 do 063)
          projeto: opcaoSchema.extend({ foraDoEscopo: z.boolean() }).strict(),
        })
        .strict(),
    ),
    projetoIds: z.array(z.string()),
  })
  .strict()
export type RegistroIncompleto = z.infer<typeof registroIncompletoSchema>

// ---------- resposta ----------
export const respostaApontamentoSchema = z
  .object({
    versaoContrato: z.literal(VERSAO_CONTRATO_APONTAMENTO),
    dominio: z.literal('businessmap'), // nunca Acelerato
    periodo: z.object({ de: dataCivil, ate: dataCivil }).strict(),
    frescor: z
      .object({
        selo: seloFrescorSchema,
        ultimaColetaOk: instante.nullable(),
        /** Aditivo (069 M1-a): resultado e fim da última coleta terminada; `parcial` não vale como ok, só é dito. Ausente em respostas antigas. */
        ultimaTentativa: z
          .object({ resultado: z.enum(['ok', 'parcial', 'falha']), fim: instante })
          .strict()
          .nullable()
          .optional(),
      })
      .strict(), // CA-1
    nomesReais: z.boolean(), // true só com APONTAMENTO_NOMES ligado; o front mostra o aviso de nome real
    opcoes: opcoesApontamentoSchema,
    kpis: kpisApontamentoSchema,
    distribuicao: distribuicaoApontamentoSchema,
    qualidade: qualidadeApontamentoSchema,
    matriz: matrizApontamentoSchema,
    capacidade: capacidadeApontamentoSchema,
    diario: diarioApontamentoSchema,
    achados: z.array(achadoApontamentoSchema),
    /** Mudanças de critério com data (T2.6): versões do dicionário de subgrupo/qualidade e do calendário. */
    criterios: z.array(marcacaoCriterioSchema),
    /** Aditivo (063): ausente em respostas antigas; o front trata a ausência como "nada a exibir", nunca como "completo". */
    registroIncompleto: registroIncompletoSchema.optional(),
  })
  .strict()
  .superRefine((r, ctx) => {
    // A5: com o interruptor desligado, o front recusa nome vazado (critério de reversão da R4 da ADR 0020).
    if (r.nomesReais) return
    r.opcoes.pessoas.forEach((p, i) => {
      if (!rotuloFixoDePessoa(p.rotulo))
        ctx.addIssue({
          code: 'custom',
          path: ['opcoes', 'pessoas', i, 'rotulo'],
          message: 'com nomesReais falso só valem os rótulos fixos de pessoa',
        })
    })
  })
export type RespostaApontamento = z.infer<typeof respostaApontamentoSchema>
