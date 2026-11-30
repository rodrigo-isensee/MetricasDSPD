import { z } from 'zod'
import {
  MINIMO_AMOSTRA,
  PISO_AMOSTRA,
  baseAmostralSchema,
  criteriosSchema,
  janelaSchema,
  marcacaoCriterioSchema,
  percentisSchema,
} from './comum'
import { seloFrescorSchema } from './coletas'
import { MAX_ROTULO, pctComPisoSchema, ROTULO_OUTRA_AREA, rotuloFixoDePessoa } from './apontamento'
import { resultadoS1, resultadoS8 } from './schemas'

/**
 * Contrato da aba Capacidade do Tático (pedido 119, lote L8 e volta única L8v, K-904, versão 1). Resposta agregada e fechada
 * (`.strict()`, campo extra é recusado) que o L9 preenche e o front lê; a fixture do mock a exercita.
 *
 * Duas fontes, dois blocos, nunca misturados num campo (exceção 2 do CLAUDE.md, P4: lado a lado não é cálculo combinado):
 * - `businessmap`: horas apontadas (investimento por categoria, Placar), indicadores por categoria e a capacidade por pessoa;
 * - `acelerato`: incidentes do mês, MTTR por prioridade (Q-F = a), reincidência e os indicadores do Placar que vêm do Acelerato.
 *   O Acelerato não tem a equipe do BusinessMap: o bloco é sempre do departamento (`escopo`), qualquer que seja o `recorte`.
 * Cada indicador do Placar leva a `origem` presa ao bloco em que está (literal). Os únicos campos que juntam as duas fontes são
 * `leitura` (frase automática da coluna Leitura, Q-B = b) e `cruzamentos` (leitura cruzada de horas e resultado): texto e
 * estado, não estatística; só eles citam o outro bloco, e só por id. A guarda de fronteira libera os dois por nome e mais nenhum.
 *
 * Pessoa: pela exceção 2 (decisão do dono, 2026-11-27 21:40) o NOME aparece só aqui e só em `businessmap.capacidade.pessoas[]`
 * (a lista do RH, sem `outra-area`), sem chave de pessoa nem id de origem (R12-4: a chave da linha é a posição). Ordem neutra
 * (alfabética do nome; com o nome desligado, a ordem estável de dim_responsavel, R12-4 A1); sem ranking, meta, semáforo ou
 * comparação entre pessoas ou equipes. Os percentuais por pessoa (decisão F = B) existem só em `pessoas[].totais` e no arquivo
 * da lista por pessoa (G9), em ordem alfabética, sem ranking, meta ou cor; a amostra pequena por pessoa conta dias úteis (G10).
 * Nenhum outro campo do contrato traz pessoa. O `recorte` é o filtro de equipe (G3): `todas` é o total do departamento.
 *
 * Horas em segundos inteiros (o front só formata). Percentual de 1 a 19 itens sai com o aviso e a quantidade (ADR 0039);
 * indicador sem fonte sai como `semDado`, sem valor e sem situação, nunca simulado (P10). Sustentação vem só do Acelerato, que não
 * traz horas (decisão do dono de 29/11 às 10:21, que troca a Q-A = a): `sustentacao` nunca é categoria da distribuição nem da série
 * de horas do `businessmap`, e a linha Sustentação do Placar sai sem esforço (`pct` nulo, sem indicador do BusinessMap). O bloco
 * `acelerato` não tem categoria (`linhaPlacar` é só a posição do indicador na tela). Os campos opcionais (`z.exactOptional`: `base`, `serie`, `grupos`, `cruzamentos`, `custo`,
 * `governanca`) dependem de biblioteca ainda não pronta: ausentes, o front mostra "sem dado ainda", e o L9b os preenche
 * sem nova volta do contrato. Mudar a forma depois que o front começar é mudança de contrato (`docs/contratos/politica-de-mudanca.md`).
 */
export const VERSAO_CONTRATO_CAPACIDADE = 1 as const

/** Nomes dos dois blocos de fonte (a guarda de fronteira lê por eles). */
export const BLOCO_BUSINESSMAP = 'businessmap'
export const BLOCO_ACELERATO = 'acelerato'

/** Faixa própria das horas sem categoria: sempre presente e por último (L5). */
export const CATEGORIA_NAO_CLASSIFICADO = 'nao-classificado'
/** Id da linha e do grupo Sustentação: não é categoria de horas do BusinessMap (decisão de 29/11 às 10:21, que troca a Q-A = a). */
export const CATEGORIA_SUSTENTACAO = 'sustentacao'
/**
 * Ids que ficam sem horas do BusinessMap: nunca entram em `investimento.categorias` nem em `investimento.serie[].categorias`, e a
 * linha do Placar sai com `pct` nulo. O front a usa para mostrar a linha Sustentação mesmo sem a categoria na distribuição.
 */
export const CATEGORIAS_SEM_HORAS_BUSINESSMAP = [CATEGORIA_SUSTENTACAO] as const

/**
 * Lista única dos ids de categoria da aba Capacidade (pedido 119, F-ID1), a fonte de servidor, biblioteca e mock; o CHECK da migração
 * 0055 repete os 9 ids de horas. Ordem de exibição (UX, docs/ux/revisoes/119-ordem-categorias.md): as 4 finalidades, a Sustentação (sem horas) em 5.º, as 4 de
 * categoria própria e a faixa `nao-classificado` por último.
 */
export const CATEGORIA_CAPACIDADE = {
  evolucaoNegocio: 'evolucao-negocio',
  saudeTecnologica: 'saude-tecnologica',
  eficienciaEngenharia: 'eficiencia-engenharia',
  regulatorio: 'regulatorio',
  consultoria: 'consultoria',
  discovery: 'discovery',
  capacitacao: 'capacitacao',
  administrativo: 'administrativo',
} as const
export const CATEGORIAS_CAPACIDADE = [
  CATEGORIA_CAPACIDADE.evolucaoNegocio,
  CATEGORIA_CAPACIDADE.saudeTecnologica,
  CATEGORIA_CAPACIDADE.eficienciaEngenharia,
  CATEGORIA_CAPACIDADE.regulatorio,
  CATEGORIA_SUSTENTACAO,
  CATEGORIA_CAPACIDADE.consultoria,
  CATEGORIA_CAPACIDADE.discovery,
  CATEGORIA_CAPACIDADE.capacitacao,
  CATEGORIA_CAPACIDADE.administrativo,
  CATEGORIA_NAO_CLASSIFICADO,
] as const
export type CategoriaCapacidade = (typeof CATEGORIAS_CAPACIDADE)[number]
export const categoriaCapacidadeSchema = z.enum(CATEGORIAS_CAPACIDADE)
const semHorasDoBusinessMap = (id: string): boolean =>
  (CATEGORIAS_SEM_HORAS_BUSINESSMAP as readonly string[]).includes(id)

// ---------- primitivos ----------
const dataCivil = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const ms = Date.parse(`${v}T00:00:00Z`)
    return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === v
  }, 'Data inexistente')
const mesCivil = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)
const instante = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?([+-]\d{2}:\d{2}|Z)$/)
const segundos = z.number().int().nonnegative()
const contagem = z.number().int().nonnegative()
const rotulo = z.string().min(1).max(MAX_ROTULO)
const aviso = z.string().min(1).max(MAX_ROTULO)

/**
 * Cobertura com o teto diário de 8 h 48 min e só em dia útil (06:43): nunca passa de 100% (folga só para o arredondamento);
 * `null` quando o nominal é 0.
 */
const coberturaPctSchema = z.number().nonnegative().max(100.000001).nullable()
const pctNulo = z.number().nonnegative().nullable()

/** De 1 a 19 itens é amostra pequena (ADR 0039). */
const ehAmostraPequena = (n: number): boolean => n >= PISO_AMOSTRA && n < MINIMO_AMOSTRA

const frescorSchema = z
  .object({ selo: seloFrescorSchema, ultimaColetaOk: instante.nullable() })
  .strict()

// ---------- BusinessMap: investimento por categoria (L5) ----------
export const MOVIMENTOS_ESFORCO = ['alta', 'estavel', 'queda', 'sem-base'] as const
export const movimentoEsforcoSchema = z.enum(MOVIMENTOS_ESFORCO)

export const categoriaInvestimentoSchema = z
  .object({
    categoria: categoriaCapacidadeSchema,
    segundos,
    apontamentos: contagem,
    /** Parte das horas do mês, com o piso de 20 apontamentos (ADR 0039). */
    participacao: pctComPisoSchema,
    pct: z.number().nonnegative().nullable(),
    /** Mês com 1 a 19 apontamentos (ADR 0039, item 2): `pct`, `variacaoPp` e `movimento` saem com o aviso. */
    amostraPequena: z.boolean(),
    /** Algum mês da base com 1 a 19 apontamentos: a `basePct` e a variação carregam o aviso. */
    baseAmostraPequena: z.boolean(),
    /** Média da participação nos meses da base; `null` sem mês anterior com horas. */
    basePct: z.number().nonnegative().nullable(),
    /** Variação em pontos percentuais contra a base; `null` sem base. */
    variacaoPp: z.number().nullable(),
    movimento: movimentoEsforcoSchema,
  })
  .strict()

const mesMarcadoSchema = z.object({ mes: mesCivil, parcial: z.boolean() }).strict()

/** Ids fixos dos grupos de categoria da aba (P3); o cartão "Evolução e adequação" lê `evolucao-adequacao`, sem campo duplicado. */
export const GRUPOS_INVESTIMENTO = [
  'evolucao-adequacao',
  'sustentacao',
  'consultoria-discovery',
  'capacitacao-administrativo',
] as const

/**
 * Participação de um grupo de categorias no mesmo denominador das categorias (T2.5, sem soma no front). Presente no mês e em
 * cada ponto de `serie[]`; `basePct` e `variacaoPp` ficam `null` sem base. Opcional (L5b).
 */
export const grupoInvestimentoSchema = z
  .object({
    id: z.enum(GRUPOS_INVESTIMENTO),
    pct: pctNulo,
    basePct: pctNulo,
    variacaoPp: z.number().nullable(),
    amostraPequena: z.boolean(),
  })
  .strict()

const gruposSchema = z.exactOptional(
  z.array(grupoInvestimentoSchema).superRefine((g, ctx) => {
    const ids = g.map((x) => x.id)
    if (new Set(ids).size !== ids.length || ids.length !== GRUPOS_INVESTIMENTO.length)
      ctx.addIssue({
        code: 'custom',
        message: 'os quatro grupos fixos, cada um uma vez',
      })
  }),
)

/**
 * Governança x finalidade (G5, P6): horas por categoria e coluna, em segundos. `projetoPpm` só nas finalidades e
 * `categoriaPropria` só nas demais (`null` onde o HTML mostra "—"); `total` é o mesmo número da distribuição. A coluna do
 * Unidesk é `semDado: true` até existir fonte (depois entra outra variante, aditiva). Opcional (GV-B, depende do G11); `semProjetoSegundos` é obrigatório dentro dele (GV-0a).
 */
export const provaRealSchema = z
  .object({
    /** Limite de horas do projeto (100 h, em segundos), parâmetro de versão datado (T2.6). */
    limiteSegundos: segundos,
    /** Projetos do quadro 35 com horas no mês, em ordem neutra por id do card (nunca por horas). `titulo` só com a P-GV-T = 1a. */
    projetos: z.array(
      z
        .object({
          cardId: z.string().min(1),
          titulo: z.exactOptional(rotulo),
          segundosMes: segundos,
          segundosAcumulados: segundos,
          /** `segundosAcumulados` menor que `limiteSegundos`, estritamente. */
          abaixoDoLimite: z.boolean(),
        })
        .strict(),
    ),
  })
  .strict()
  .superRefine((p, ctx) => {
    p.projetos.forEach((x, k) => {
      if (x.abaixoDoLimite !== x.segundosAcumulados < p.limiteSegundos)
        ctx.addIssue({
          code: 'custom',
          path: ['projetos', k, 'abaixoDoLimite'],
          message: 'abaixoDoLimite é segundosAcumulados menor que limiteSegundos',
        })
    })
    const ids = p.projetos.map((x) => x.cardId)
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({ code: 'custom', path: ['projetos'], message: 'projeto repetido na prova' })
  })

export const governancaSchema = z
  .object({
    colunaUnidesk: z.object({ semDado: z.literal(true) }).strict(),
    /** Horas das finalidades fora de projeto no quadro 35 (soma de `total - projetoPpm` nas finalidades, G11 = A), pronta para a frase da tabela (T2.5, sem conta no front). */
    semProjetoSegundos: segundos,
    linhas: z.array(
      z
        .object({
          categoria: categoriaCapacidadeSchema,
          projetoPpm: segundos.nullable(),
          categoriaPropria: segundos.nullable(),
          total: segundos,
        })
        .strict()
        .refine((l) => (l.projetoPpm ?? 0) + (l.categoriaPropria ?? 0) <= l.total, {
          message: 'projeto + categoria própria não passam do total da linha',
        }),
    ),
    /** Prova real, tabela abaixo da Governança: fora do total e de qualquer conta, só comparação (GV-0b). Opcional. */
    provaReal: z.exactOptional(provaRealSchema),
  })
  .strict()

export const investimentoCapacidadeSchema = z
  .object({
    mes: mesCivil,
    parcial: z.boolean(),
    /** Meses anteriores com horas que entraram na linha de base. */
    mesesBase: contagem,
    mesesDaBase: z.array(mesMarcadoSchema),
    /** Menos meses que o máximo da versão do Placar: a base é parcial e a interface avisa. */
    baseIncompleta: z.boolean(),
    total: z.object({ segundos, apontamentos: contagem }).strict(),
    categorias: z.array(categoriaInvestimentoSchema),
    /** Grupos de categoria no mês (P3, L5b). */
    grupos: gruposSchema,
    /** Governança x finalidade (P6, GV-B). */
    governanca: z.exactOptional(governancaSchema),
    /** Do primeiro mês com horas até o mês escolhido. */
    serie: z.array(
      z
        .object({
          mes: mesCivil,
          parcial: z.boolean(),
          segundos,
          apontamentos: contagem,
          /** Mês com 1 a 19 apontamentos: o `pct` de cada categoria sai com o aviso (ADR 0039, item 2). */
          amostraPequena: z.boolean(),
          /** Grupos no ponto da série (P3, L5b). */
          grupos: gruposSchema,
          categorias: z.array(
            z
              .object({
                categoria: categoriaCapacidadeSchema,
                segundos,
                pct: z.number().nonnegative().nullable(),
                amostraPequena: z.boolean(),
              })
              .strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict()
  .superRefine((i, ctx) => {
    const ids = i.categorias.map((c) => c.categoria)
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({
        code: 'custom',
        path: ['categorias'],
        message: 'categoria repetida',
      })
    ids.forEach((id, k) => {
      if (semHorasDoBusinessMap(id))
        ctx.addIssue({
          code: 'custom',
          path: ['categorias', k, 'categoria'],
          message: 'Sustentação não tem horas do BusinessMap: não entra na distribuição',
        })
    })
    i.serie.forEach((p, n) =>
      p.categorias.forEach((c, k) => {
        if (semHorasDoBusinessMap(c.categoria))
          ctx.addIssue({
            code: 'custom',
            path: ['serie', n, 'categorias', k, 'categoria'],
            message: 'Sustentação não tem horas do BusinessMap: não entra na série',
          })
      }),
    )
    if (ids[ids.length - 1] !== CATEGORIA_NAO_CLASSIFICADO)
      ctx.addIssue({
        code: 'custom',
        path: ['categorias'],
        message: 'a faixa nao-classificado é sempre a última',
      })
    if (i.mesesBase !== i.mesesDaBase.length)
      ctx.addIssue({
        code: 'custom',
        path: ['mesesBase'],
        message: 'mesesBase é o tamanho de mesesDaBase',
      })
    if (i.categorias.reduce((s, c) => s + c.segundos, 0) !== i.total.segundos)
      ctx.addIssue({
        code: 'custom',
        path: ['total', 'segundos'],
        message: 'as categorias somam o total do mês',
      })
    i.governanca?.linhas.forEach((l, k) => {
      const c = i.categorias.find((x) => x.categoria === l.categoria)
      if (c === undefined || c.segundos !== l.total)
        ctx.addIssue({
          code: 'custom',
          path: ['governanca', 'linhas', k, 'total'],
          message: 'o total da linha é o das horas da categoria na distribuição',
        })
    })
    const linhasGov = i.governanca?.linhas.map((l) => l.categoria) ?? []
    if (new Set(linhasGov).size !== linhasGov.length)
      ctx.addIssue({
        code: 'custom',
        path: ['governanca', 'linhas'],
        message: 'categoria repetida na governança',
      })
  })
export type InvestimentoCapacidade = z.infer<typeof investimentoCapacidadeSchema>

// ---------- indicadores do Placar (P10: sem fonte = semDado) ----------
export const SITUACOES_INDICADOR = ['melhor', 'estavel', 'pior', 'contexto', 'sem-base'] as const
export const UNIDADES_INDICADOR = ['pct', 'numero', 'reais', 'dias', 'horas'] as const

const indicadorComum = {
  id: z
    .string()
    .regex(/^[a-z0-9]+([-_][a-z0-9]+)*$/)
    .max(60),
  rotulo,
  unidade: z.enum(UNIDADES_INDICADOR),
}

/**
 * Indicador do Placar de uma fonte. Com `semDado: true` (P10) não há valor, situação nem aviso: só o cartão "sem dado ainda".
 * Com dado, `aviso` e `amostraPequena` andam juntos (ADR 0039).
 */
export function indicadorPlacarSchema<
  O extends 'businessmap' | 'acelerato',
  // sem `extra` o tipo é o do indicador puro: o padrão tem de ser o objeto vazio, não a restrição (que traria índice aberto)
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  E extends z.ZodRawShape = {},
>(origem: O, extra?: E) {
  const adicional = (extra ?? {}) as E
  return z.discriminatedUnion('semDado', [
    z
      .object({
        ...indicadorComum,
        ...adicional,
        origem: z.literal(origem),
        semDado: z.literal(false),
        atual: z.number().nullable(),
        base: z.number().nullable(),
        situacao: z.enum(SITUACOES_INDICADOR),
        amostraPequena: z.boolean(),
        aviso: aviso.nullable(),
      })
      .strict()
      .refine(
        // com `extra` genérico o tipo do objeto não se resolve aqui: lê só os dois campos que a regra usa
        (i) => {
          const { amostraPequena, aviso } = i as { amostraPequena: boolean; aviso: string | null }
          return amostraPequena === (aviso !== null)
        },
        { path: ['aviso'], message: 'o aviso acompanha a amostra pequena' },
      ),
    z
      .object({
        ...indicadorComum,
        ...adicional,
        origem: z.literal(origem),
        semDado: z.literal(true),
        atual: z.null(),
        base: z.null(),
        situacao: z.null(),
        amostraPequena: z.literal(false),
        aviso: z.null(),
      })
      .strict(),
  ])
}
const indicadorBusinessMapSchema = indicadorPlacarSchema('businessmap')
/** O indicador do Acelerato leva `linhaPlacar`: só a posição na tela (Q-B = b, P4); o nome não é `categoria` (o Acelerato não entra na distribuição de horas, e a Sustentação não tem horas: decisão de 29/11 às 10:21). */
const indicadorAceleratoSchema = indicadorPlacarSchema('acelerato', {
  linhaPlacar: categoriaCapacidadeSchema,
})
export type IndicadorPlacarBusinessMap = z.infer<typeof indicadorBusinessMapSchema>
export type IndicadorPlacarAcelerato = z.infer<typeof indicadorAceleratoSchema>

/** Placar esforço x resultado (P2) do BusinessMap: a linha leva só indicadores do BusinessMap; a frase fica em `leitura`. */
export const placarCapacidadeSchema = z
  .object({
    mes: mesCivil,
    mesesBase: contagem,
    baseIncompleta: z.boolean(),
    linhas: z.array(
      z
        .object({
          categoria: categoriaCapacidadeSchema,
          pct: z.number().nonnegative().nullable(),
          variacaoPp: z.number().nullable(),
          movimento: movimentoEsforcoSchema,
          indicadores: z.array(indicadorBusinessMapSchema),
        })
        .strict(),
    ),
  })
  .strict()

// ---------- BusinessMap: indicadores por categoria (L6) ----------
const fatiaObrigacaoLegalSchema = z
  .object({
    n: contagem,
    total: contagem,
    /** Com 20 ou mais itens no total; abaixo disso `null` (ADR 0039). */
    pct: z.number().nonnegative().nullable(),
    amostraPequena: z.boolean(),
    aviso: aviso.nullable(),
    pctAmostraPequena: z.exactOptional(
      z
        .object({
          n: z
            .number()
            .int()
            .min(PISO_AMOSTRA)
            .max(MINIMO_AMOSTRA - 1),
          valor: z.number().nonnegative(),
        })
        .strict(),
    ),
  })
  .strict()
  .refine((o) => o.n <= o.total, { path: ['n'], message: 'n não passa do total' })
  .refine((o) => o.amostraPequena === ehAmostraPequena(o.total), {
    path: ['amostraPequena'],
    message: 'amostra pequena é de 1 a 19 itens',
  })
  .refine((o) => o.amostraPequena === (o.aviso !== null), {
    path: ['aviso'],
    message: 'o aviso acompanha a amostra pequena',
  })

const indicadoresDaCategoriaSchema = z
  .object({
    categoria: categoriaCapacidadeSchema,
    /** Itens entregues na janela (O4). */
    entregas: z.object({ itens: contagem }).strict(),
    /** Acordos de prazo e quantos venceram (O12). */
    prazos: z.object({ acordos: contagem, vencidos: contagem }).strict(),
    /** Itens com ciclo na janela: base do ciclo e da amostra pequena. */
    n: contagem,
    amostraPequena: z.boolean(),
    aviso: aviso.nullable(),
    /** Tempo de ciclo em dias úteis, P50/85/95 (T2.5), sem faixa de tamanho (P11); `null` sem item. */
    ciclo: percentisSchema.strict().nullable(),
    /** Cards de Dívida técnica da categoria ainda abertos no fim do período (decisão 1a). */
    estoqueDividaTecnica: contagem,
  })
  .strict()
  .refine((o) => o.prazos.vencidos <= o.prazos.acordos, {
    path: ['prazos', 'vencidos'],
    message: 'vencidos não passam dos acordos',
  })
  .refine((o) => o.amostraPequena === ehAmostraPequena(o.n), {
    path: ['amostraPequena'],
    message: 'amostra pequena é de 1 a 19 itens',
  })
  .refine((o) => o.amostraPequena === (o.aviso !== null), {
    path: ['aviso'],
    message: 'o aviso acompanha a amostra pequena',
  })
  .refine((o) => o.n > 0 || o.ciclo === null, {
    path: ['ciclo'],
    message: 'sem item não há ciclo',
  })

export const indicadoresCategoriaSchema = z
  .object({
    janela: z.object({ inicio: dataCivil, fim: dataCivil }).strict(),
    categorias: z.array(indicadoresDaCategoriaSchema),
    /** Regulatório no prazo (O12 da categoria `regulatorio`); `null` sem a categoria. */
    regulatorioNoPrazo: z
      .object({ acordos: contagem, noPrazo: contagem })
      .strict()
      .refine((o) => o.noPrazo <= o.acordos, {
        path: ['noPrazo'],
        message: 'no prazo não passa dos acordos',
      })
      .nullable(),
    /** Segundo número do Regulatório (decisão b): fatia da capacidade em Obrigação legal (E2), separada do O12. */
    obrigacaoLegal: fatiaObrigacaoLegalSchema,
  })
  .strict()

// ---------- BusinessMap: capacidade por pessoa (L2) ----------
/**
 * Por pessoa (decisão F = B, G9, G10): os cinco números em segundos e quatro campos novos, com os mesmos refinamentos do total.
 * `disponibilidadePct` e `coberturaPct` ficam `null` com nominal 0; a cobertura leva o teto de 8 h 48 min por dia útil e só dias
 * úteis (06:43), logo nunca passa de 100%; `amostraPequena` é de 1 a 19 DIAS ÚTEIS nominais (`diasNominais`, G10). Os percentuais
 * ficam só aqui e no arquivo da lista por pessoa: ordem alfabética, sem ranking, meta ou cor, e `indisponibilidadePct` e
 * `apontadasParaCobertura` continuam só no total do time.
 */
export const totaisPessoaCapacidadeSchema = z
  .object({
    nominal: segundos,
    apontadas: segundos,
    extras: segundos,
    ausencia: segundos,
    disponivel: segundos,
    /** Disponível sobre nominal, em %; `null` com nominal 0. */
    disponibilidadePct: pctNulo,
    /** Apontadas (teto diário, só dias úteis) sobre nominal, em %; `null` com nominal 0; no máximo 100. */
    coberturaPct: coberturaPctSchema,
    /** Dias úteis nominais da pessoa (o n da regra de amostra pequena, G10). */
    diasNominais: contagem,
    amostraPequena: z.boolean(),
  })
  .strict()
  .refine((t) => t.disponivel === t.nominal - t.ausencia, {
    path: ['disponivel'],
    message: 'disponível = nominal - ausência',
  })
  .refine((t) => t.amostraPequena === ehAmostraPequena(t.diasNominais), {
    path: ['amostraPequena'],
    message: 'amostra pequena é de 1 a 19 dias nominais',
  })
  .refine((t) => (t.coberturaPct === null) === (t.nominal === 0), {
    path: ['coberturaPct'],
    message: 'percentual só com nominal maior que 0',
  })
  .refine((t) => (t.disponibilidadePct === null) === (t.nominal === 0), {
    path: ['disponibilidadePct'],
    message: 'percentual só com nominal maior que 0',
  })
export type TotaisPessoaCapacidadeContrato = z.infer<typeof totaisPessoaCapacidadeSchema>

/** Total do time em segundos (nominal, apontadas, extras, ausência) e os percentuais refeitos sobre as somas. */
export const totaisCapacidadeSchema = z
  .object({
    nominal: segundos,
    apontadas: segundos,
    extras: segundos,
    ausencia: segundos,
    disponivel: segundos,
    /** Fórmula do HTML: disponível + extras (O2). */
    trabalhadas: segundos,
    /**
     * 4b: hora em dia sem vigência no RH conta como apontada, não como extra nem na cobertura; a tela avisa quantas horas (O3).
     * Já está dentro de `apontadas`.
     */
    apontadasForaDaVigencia: segundos,
    /** Disponível sobre nominal, em %; `null` com nominal 0. */
    disponibilidadePct: pctNulo,
    indisponibilidadePct: pctNulo,
    /** Q-C: apontadas (com o teto diário de 8 h 48 min, só dias úteis) sobre nominal, em %; `null` com nominal 0; no máximo 100. */
    coberturaPct: coberturaPctSchema,
    apontadasParaCobertura: segundos,
    /** Dias úteis nominais na soma (o n da regra de amostra pequena). */
    diasNominais: contagem,
    amostraPequena: z.boolean(),
  })
  .strict()
  .refine((t) => t.disponivel === t.nominal - t.ausencia, {
    path: ['disponivel'],
    message: 'disponível = nominal - ausência',
  })
  .refine((t) => t.amostraPequena === ehAmostraPequena(t.diasNominais), {
    path: ['amostraPequena'],
    message: 'amostra pequena é de 1 a 19 dias nominais',
  })
  .refine((t) => (t.coberturaPct === null) === (t.nominal === 0), {
    path: ['coberturaPct'],
    message: 'percentual só com nominal maior que 0',
  })
  .refine((t) => (t.disponibilidadePct === null) === (t.nominal === 0), {
    path: ['disponibilidadePct'],
    message: 'percentual só com nominal maior que 0',
  })
  .refine((t) => t.trabalhadas === t.disponivel + t.extras, {
    path: ['trabalhadas'],
    message: 'trabalhadas = disponível + extras',
  })
  .refine((t) => t.apontadasForaDaVigencia <= t.apontadas, {
    path: ['apontadasForaDaVigencia'],
    message: 'as horas fora da vigência estão dentro das apontadas',
  })
export type TotaisCapacidadeContrato = z.infer<typeof totaisCapacidadeSchema>

/**
 * Pessoa da lista do RH. É o ÚNICO ponto do contrato com nome (exceção 2). O nome segue APONTAMENTO_NOMES (R12-3): com
 * `nomesReais` falso só valem os rótulos fixos (`Pessoa n`), travados no `superRefine` do bloco. Sem chave de pessoa (R12-4).
 * Só para ver: nenhum campo daqui é meta, ranking ou comparação.
 */
export const pessoaCapacidadeSchema = z
  .object({
    nome: rotulo,
    totais: totaisPessoaCapacidadeSchema,
  })
  .strict()
export type PessoaCapacidade = z.infer<typeof pessoaCapacidadeSchema>

/**
 * Linha de base da capacidade (P1, L2c): até 3 meses anteriores, com a MESMA regra e a mesma versão de critério do L5
 * (média mensal; uma regra de base só na aba), por isso `mesesDaBase` é igual ao do investimento. `variacao` é o mês menos a
 * base (`trabalhadas` em segundos, com sinal; os demais em p.p.); `null` quando o percentual não existe. Opcional.
 */
export const baseCapacidadeSchema = z
  .object({
    mesesBase: contagem,
    mesesDaBase: z.array(mesMarcadoSchema),
    baseIncompleta: z.boolean(),
    trabalhadas: segundos,
    disponibilidadePct: pctNulo,
    indisponibilidadePct: pctNulo,
    coberturaPct: coberturaPctSchema,
    variacao: z
      .object({
        trabalhadas: z.number().int(),
        disponibilidadePp: z.number().nullable(),
        indisponibilidadePp: z.number().nullable(),
        coberturaPp: z.number().nullable(),
      })
      .strict(),
    amostraPequena: z.boolean(),
  })
  .strict()
  .refine((b) => b.mesesBase === b.mesesDaBase.length, {
    path: ['mesesBase'],
    message: 'mesesBase é o tamanho de mesesDaBase',
  })

/** Ponto da série mensal "Disponibilidade e cobertura" (P2, L2c): do primeiro mês com horas até o mês escolhido. */
export const pontoSerieCapacidadeSchema = z
  .object({
    mes: mesCivil,
    parcial: z.boolean(),
    disponibilidadePct: pctNulo,
    coberturaPct: coberturaPctSchema,
    diasNominais: contagem,
    amostraPequena: z.boolean(),
  })
  .strict()
  .refine((p) => p.amostraPequena === ehAmostraPequena(p.diasNominais), {
    path: ['amostraPequena'],
    message: 'amostra pequena é de 1 a 19 dias nominais',
  })

export const capacidadeBusinessMapSchema = z
  .object({
    /** Jornada em segundos da versão de critério vigente (8 h 48 min = 31.680 s). */
    jornadaSegundos: z.number().int().positive(),
    /** true só com APONTAMENTO_NOMES ligado; o front mostra o aviso de nome real. Falso: `nome` é só `Pessoa n` (trava A5). */
    nomesReais: z.boolean(),
    /** Teto diário das apontadas só na cobertura (06:43): 31.680 s (8 h 48 min); nunca `null`. */
    tetoApontadasPorDiaSegundos: z.number().int().positive(),
    /** Ordem neutra: alfabética do nome; com `nomesReais` falso, a ordem estável de dim_responsavel (R12-4 A1). */
    pessoas: z.array(pessoaCapacidadeSchema),
    /** Total do time: soma das pessoas, com os percentuais refeitos sobre as somas. */
    total: totaisCapacidadeSchema,
    /** Linha de base de até 3 meses (P1, L2c). */
    base: z.exactOptional(baseCapacidadeSchema),
    /** Série mensal da disponibilidade e da cobertura (P2, L2c). */
    serie: z.exactOptional(z.array(pontoSerieCapacidadeSchema)),
  })
  .strict()
  .superRefine((c, ctx) => {
    const somar = (k: 'nominal' | 'apontadas' | 'extras' | 'ausencia'): number =>
      c.pessoas.reduce((s, p) => s + p.totais[k], 0)
    for (const k of ['nominal', 'apontadas', 'extras', 'ausencia'] as const)
      if (c.total[k] !== somar(k))
        ctx.addIssue({
          code: 'custom',
          path: ['total', k],
          message: 'o total do time é a soma das pessoas',
        })
    // R12-4: `pessoas[]` é a lista do RH; quem não é do time (`Outra área`) não entra, com o nome ligado ou desligado.
    c.pessoas.forEach((p, i) => {
      if (p.nome === ROTULO_OUTRA_AREA)
        ctx.addIssue({
          code: 'custom',
          path: ['pessoas', i, 'nome'],
          message: 'Outra área não entra em pessoas (R12-4: só a lista do RH)',
        })
    })
    // A5: com o interruptor desligado, o contrato recusa nome vazado (critério de reversão da R4 da ADR 0020).
    if (!c.nomesReais)
      c.pessoas.forEach((p, i) => {
        if (!rotuloFixoDePessoa(p.nome))
          ctx.addIssue({
            code: 'custom',
            path: ['pessoas', i, 'nome'],
            message: 'com nomesReais falso só valem os rótulos fixos de pessoa',
          })
      })
  })

export const blocoBusinessMapSchema = z
  .object({
    frescor: frescorSchema,
    investimento: investimentoCapacidadeSchema,
    placar: placarCapacidadeSchema,
    indicadores: indicadoresCategoriaSchema,
    capacidade: capacidadeBusinessMapSchema,
    /** Valor da hora para os indicadores de custo do Placar (P5): configuração versionada, sem custo por pessoa. */
    custo: z.exactOptional(
      z.object({ valorHoraReais: z.number().positive(), vigenteDesde: dataCivil }).strict(),
    ),
  })
  .strict()
export type BlocoBusinessMapCapacidade = z.infer<typeof blocoBusinessMapSchema>

// ---------- Acelerato (L7): sem categoria, sem pessoa ----------
const restauracaoS1 = resultadoS1.shape.prioridades.element.shape.restauracao
const prioridadeS1 = resultadoS1.shape.prioridades.element.shape.prioridade

export const blocoAceleratoSchema = z
  .object({
    frescor: frescorSchema,
    /** O Acelerato não tem a equipe do BusinessMap: o bloco é sempre do departamento, qualquer que seja o `recorte` (O7). */
    escopo: z.literal('departamento'),
    /** Incidentes abertos no último mês do período (linha da S8); `null` sem mês. */
    incidentesDoMes: z
      .object({ mes: mesCivil, emAndamento: z.boolean(), n: contagem })
      .strict()
      .nullable(),
    /** MTTR por prioridade como o S1 publica, nunca agregado (Q-F = a). */
    mttr: z
      .object({
        base: baseAmostralSchema,
        criterios: criteriosSchema,
        janelaPercentis: janelaSchema,
        prioridades: z.array(
          z.object({ prioridade: prioridadeS1, restauracao: restauracaoS1 }).strict(),
        ),
      })
      .strict(),
    /** Reincidência como o S8 publica, com a cobertura "n de N". */
    reincidencia: resultadoS8
      .pick({
        base: true,
        criterios: true,
        metaMaxPct: true,
        campoDisponivel: true,
        cobertura: true,
        semResposta: true,
        total: true,
        statusMeta: true,
      })
      .strict(),
    /** Indicadores do Placar vindos do Acelerato, sem categoria: `linhaPlacar` só diz em que linha da tela cada um aparece. */
    indicadores: z.array(indicadorAceleratoSchema),
  })
  .strict()
export type BlocoAceleratoCapacidade = z.infer<typeof blocoAceleratoSchema>

// ---------- Leitura (Q-B = b): o único campo que junta as duas fontes ----------
/** Frase automática da coluna Leitura por linha do Placar; texto, não estatística. */
export const leituraCapacidadeSchema = z
  .object({
    linhas: z.array(
      z
        .object({
          categoria: categoriaCapacidadeSchema,
          /** `null` quando a linha não tem nenhum indicador com dado. */
          frase: z.string().min(1).max(MAX_ROTULO).nullable(),
          /** Ids dos indicadores do bloco `acelerato` que entraram na frase (podem ser vazios). */
          indicadoresAcelerato: z.array(indicadorComum.id),
        })
        .strict(),
    ),
  })
  .strict()

// ---------- Cruzamentos (P4): o segundo campo que junta as fontes, ao lado de `leitura` ----------
export const IDS_CRUZAMENTO = [
  'sustentacao-incidentes-alta',
  'sustentacao-incidentes-estaveis',
  'saude-incidentes-queda',
  'capacitacao-sem-evolucao',
  'administrativo-sem-melhora',
  'consultoria-alta',
  'discovery-alta',
] as const
/**
 * Linha do Placar onde cada cruzamento do BusinessMap procura o indicador (CRZ-2): o C5 lê "Prazos cumpridos" da Evolução de negócio, o C4 lê
 * "Avaliações com evolução" da Capacitação. O `superRefine` procura o indicador só nessa linha, nunca em todas.
 */
export const LINHA_DO_INDICADOR_CRUZAMENTO = {
  'administrativo-sem-melhora': CATEGORIA_CAPACIDADE.evolucaoNegocio,
  'capacitacao-sem-evolucao': CATEGORIA_CAPACIDADE.capacitacao,
} as const
export const ESTADOS_CRUZAMENTO = [
  'presente',
  'nao-observado',
  'sem-base',
  'amostra-pequena',
  'sem-dado',
] as const

/** Cruzamentos que testam só as horas, como no HTML: não citam indicador. */
const CRUZAMENTOS_SO_HORAS: readonly string[] = ['consultoria-alta', 'discovery-alta']

/**
 * Cruzamento de horas e resultado: id fixo, categoria das horas, o indicador testado (por bloco e id, nunca o valor) e o
 * estado. Limiares do HTML (0,5 p.p. nas horas, 5% no indicador) na versão P12. Hipótese e "Como investigar" ficam em texto
 * do front, por id. Opcional (L5c).
 */
export const cruzamentoSchema = z
  .object({
    id: z.enum(IDS_CRUZAMENTO),
    categoria: categoriaCapacidadeSchema,
    indicador: z
      .object({ bloco: z.enum([BLOCO_BUSINESSMAP, BLOCO_ACELERATO]), id: indicadorComum.id })
      .strict()
      .nullable(),
    estado: z.enum(ESTADOS_CRUZAMENTO),
  })
  .strict()
  .refine((c) => !CRUZAMENTOS_SO_HORAS.includes(c.id) || c.indicador === null, {
    path: ['indicador'],
    message: 'este cruzamento testa só as horas, sem indicador',
  })
const cruzamentosSchema = z.array(cruzamentoSchema).superRefine((c, ctx) => {
  const ids = c.map((x) => x.id)
  if (new Set(ids).size !== ids.length || ids.length !== IDS_CRUZAMENTO.length)
    ctx.addIssue({ code: 'custom', message: 'os sete cruzamentos fixos, cada um uma vez' })
})

// ---------- recorte (G3) ----------
/** `todas` é o total do departamento, um valor só; ou uma equipe por vez, nunca lista de equipes. */
export const EQUIPE_TODAS = 'todas'
export const recorteCapacidadeSchema = z.union([
  z.object({ equipe: z.literal(EQUIPE_TODAS) }).strict(),
  z
    .object({
      equipe: z.string().min(1).max(40),
      rotulo,
    })
    .strict()
    .refine((r) => r.equipe !== EQUIPE_TODAS, {
      path: ['equipe'],
      message: 'todas não leva rótulo de equipe',
    }),
])

// ---------- resposta ----------
export const respostaCapacidadeSchema = z
  .object({
    versaoContrato: z.literal(VERSAO_CONTRATO_CAPACIDADE),
    periodo: z.object({ de: dataCivil, ate: dataCivil }).strict(),
    /** Mês escolhido do Placar e do investimento (AAAA-MM). */
    mes: mesCivil,
    /** Filtro de equipe aplicado ao bloco `businessmap` (G3); o bloco `acelerato` é sempre do departamento. */
    recorte: recorteCapacidadeSchema,
    /** Mudanças de critério com data (T2.6), só da família `capacidade`. */
    criterios: z.array(marcacaoCriterioSchema).min(1),
    [BLOCO_BUSINESSMAP]: blocoBusinessMapSchema,
    [BLOCO_ACELERATO]: blocoAceleratoSchema,
    leitura: leituraCapacidadeSchema,
    /** Cruzamentos de horas e resultado (P4, L5c); ausente, a aba mostra "sem dado ainda". */
    cruzamentos: z.exactOptional(cruzamentosSchema),
  })
  .strict()
  .superRefine((r, ctx) => {
    if (r.periodo.ate < r.periodo.de)
      ctx.addIssue({ code: 'custom', path: ['periodo', 'ate'], message: 'Fim anterior ao início' })
    const bm = r.businessmap
    if (bm.investimento.mes !== r.mes || bm.placar.mes !== r.mes)
      ctx.addIssue({
        code: 'custom',
        path: ['mes'],
        message: 'investimento e Placar são do mês escolhido',
      })
    const linhas = new Set(bm.placar.linhas.map((l) => l.categoria))
    bm.placar.linhas.forEach((l, i) => {
      if (semHorasDoBusinessMap(l.categoria) && (l.pct !== null || l.indicadores.length > 0))
        ctx.addIssue({
          code: 'custom',
          path: ['businessmap', 'placar', 'linhas', i],
          message:
            'a linha sem horas (Sustentação) sai com pct nulo e sem indicador do BusinessMap',
        })
    })
    r.leitura.linhas.forEach((l, i) => {
      if (!linhas.has(l.categoria))
        ctx.addIssue({
          code: 'custom',
          path: ['leitura', 'linhas', i, 'categoria'],
          message: 'a leitura é de uma linha do Placar',
        })
      const ids = new Set(r.acelerato.indicadores.map((x) => x.id))
      l.indicadoresAcelerato.forEach((id, j) => {
        if (!ids.has(id))
          ctx.addIssue({
            code: 'custom',
            path: ['leitura', 'linhas', i, 'indicadoresAcelerato', j],
            message: 'indicador que não está no bloco acelerato',
          })
      })
    })
    // O6: a linha em que o indicador do Acelerato aparece existe no Placar
    r.acelerato.indicadores.forEach((x, i) => {
      if (!linhas.has(x.linhaPlacar))
        ctx.addIssue({
          code: 'custom',
          path: ['acelerato', 'indicadores', i, 'linhaPlacar'],
          message: 'a linha do Placar não existe em businessmap.placar.linhas',
        })
    })
    // P1: uma regra de base só na aba: os meses da base da capacidade são os do investimento
    const base = bm.capacidade.base
    if (
      base !== undefined &&
      JSON.stringify(base.mesesDaBase) !== JSON.stringify(bm.investimento.mesesDaBase)
    )
      ctx.addIssue({
        code: 'custom',
        path: ['businessmap', 'capacidade', 'base', 'mesesDaBase'],
        message:
          'a base da capacidade usa os mesmos meses da base do investimento (regra única do L5)',
      })
    // P2: do primeiro mês com horas até o mês escolhido, em ordem
    const serie = bm.capacidade.serie
    if (serie !== undefined && serie.length > 0) {
      if (serie[serie.length - 1]?.mes !== r.mes)
        ctx.addIssue({
          code: 'custom',
          path: ['businessmap', 'capacidade', 'serie'],
          message: 'a série termina no mês escolhido',
        })
      if (serie.some((p, i) => i > 0 && p.mes <= (serie[i - 1] as { mes: string }).mes))
        ctx.addIssue({
          code: 'custom',
          path: ['businessmap', 'capacidade', 'serie'],
          message: 'a série vem em ordem de mês, sem repetir',
        })
    }
    // P4: o indicador citado existe no bloco citado; G7: amostra pequena e sem dado nunca viram "presente"
    const doBm = new Map(bm.placar.linhas.flatMap((l) => l.indicadores).map((x) => [x.id, x]))
    const linhaDoBm = (cat: string) =>
      new Map(
        bm.placar.linhas
          .filter((l) => l.categoria === cat)
          .flatMap((l) => l.indicadores)
          .map((x) => [x.id, x]),
      )
    const doAc = new Map(r.acelerato.indicadores.map((x) => [x.id, x]))
    r.cruzamentos?.forEach((c, i) => {
      if (c.indicador === null) return
      const linhaFixa =
        c.indicador.bloco === BLOCO_BUSINESSMAP
          ? (LINHA_DO_INDICADOR_CRUZAMENTO as Record<string, string | undefined>)[c.id]
          : undefined
      const ind = (
        c.indicador.bloco === BLOCO_BUSINESSMAP
          ? linhaFixa === undefined
            ? doBm
            : linhaDoBm(linhaFixa)
          : doAc
      ).get(c.indicador.id)
      if (ind === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['cruzamentos', i, 'indicador'],
          message: 'o indicador citado não existe no bloco citado',
        })
        return
      }
      if ((ind.amostraPequena || ind.semDado) && c.estado === 'presente')
        ctx.addIssue({
          code: 'custom',
          path: ['cruzamentos', i, 'estado'],
          message: 'indicador em amostra pequena ou sem dado nunca dá padrão presente (G7)',
        })
    })
  })
export type RespostaCapacidade = z.infer<typeof respostaCapacidadeSchema>
