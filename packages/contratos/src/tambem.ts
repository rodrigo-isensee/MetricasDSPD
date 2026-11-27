/**
 * Contratos das métricas "também disponíveis" da fase 1 (pedido 011, cartão B1). São só os schemas: nenhum
 * id entra em `METRICA_IDS` aqui, cada id entra com o seu cálculo (B2 a B11), para não existir rota que
 * devolva dado inventado. Regras inviolaveis refletidas no formato:
 * - todo objeto é `strict`: campo extra (inclusive de pessoa) é rejeitado, nunca descartado em silêncio;
 * - nenhum campo de pessoa nem de equipe como série (briefing 7.1); `tambem.test.ts` varre os nomes;
 * - estatística de distribuição e taxa vêm de `estatisticaSchema`/`taxaSchema`: abaixo de 20 itens só "k de n";
 * - séries devolvem `marcacoes` (T2.6, praticas.md §3), exceto o O20, que usa `mudancasCriterio` (plano §2).
 */
import { z } from 'zod'
import { notaT12IdSchema } from './origem'
import {
  MINIMO_AMOSTRA,
  MOTIVOS_BLOQUEIO_PUBLICADOS,
  NATUREZAS_ENTREGA,
  baseAmostralSchema,
  amostraPequenaSchema,
  criteriosSchema,
  estatisticaSchema,
  marcacaoCriterioSchema,
  percentisSchema,
  PISO_AMOSTRA,
  SEM_VALOR_ABAIXO_DO_PISO,
  taxaSchema,
} from './comum'

/** Objeto fechado: chave que não está no schema invalida o resultado. */
const fechado = <T extends z.ZodRawShape>(forma: T) => z.object(forma).strict()

const comum = { base: baseAmostralSchema, criterios: criteriosSchema }
const duracao = estatisticaSchema(percentisSchema)
/** Rótulo fixo ou nome real do tipo do BusinessMap (pedido 113, E13.20). */
const tipo = z.string().min(1).max(80)
const marcacoes = z.array(marcacaoCriterioSchema)
const mes = z.string() // AAAA-MM
const iso = z.string() // AAAA-MM-DD

/** O23, bloco do O2 (sem id próprio): estoque parado dentro do WIP. O limite é constante única na biblioteca. */
export const paradosSchema = fechado({
  limiteDiasUteis: z.number(),
  taxa: taxaSchema,
  porEtapa: z.array(fechado({ etapa: z.string(), k: z.number() })),
})

/**
 * Participação da causa no total de dias úteis bloqueados (O19-pct = B, 2026-10-16). O percentual é sobre os DIAS úteis;
 * o mínimo de 20 vale sobre o número de BLOQUEIOS da causa (abaixo, `diasUteis` de `totalDiasUteis` e `pct` opcional: presente = amostra pequena, com o aviso e o número de bloqueios; ADR 0039).
 */
export const pctDiasUteisSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    bloqueios: z.number().int().min(MINIMO_AMOSTRA),
    diasUteis: z.number(),
    totalDiasUteis: z.number(),
    pct: z.number(),
  }),
  z
    .object({
      status: z.literal('insuficiente'),
      bloqueios: z
        .number()
        .int()
        .max(MINIMO_AMOSTRA - 1),
      diasUteis: z.number(),
      totalDiasUteis: z.number(),
      minimo: z.literal(MINIMO_AMOSTRA),
      pct: z.exactOptional(z.number()),
    })
    .refine((o) => o.pct === undefined || o.bloqueios >= PISO_AMOSTRA, SEM_VALOR_ABAIXO_DO_PISO),
])
export type PctDiasUteis = z.infer<typeof pctDiasUteisSchema>

/** O19 Bloqueios por causa: 7 motivos em ordem neutra do domínio; a interface é que ordena por soma. */
export const resultadoO19 = fechado({
  ...comum,
  motivos: z.array(
    fechado({
      motivo: z.enum(MOTIVOS_BLOQUEIO_PUBLICADOS),
      bloqueios: z.number(),
      diasUteis: z.number(),
      pctDoTotal: pctDiasUteisSchema,
      duracao,
    }),
  ),
  abertosForaDaSoma: z.number(),
  totalDiasUteis: z.number(),
})

/** O20 Fluxo cumulativo: faixa por coluna (uma equipe) ou por papel ("Todas"). */
export const resultadoO20 = fechado({
  ...comum,
  agrupamento: z.enum(['coluna', 'papel']),
  faixas: z.array(
    fechado({
      chave: z.string(),
      rotulo: z.string(),
      ordem: z.number(),
      tipoColuna: z.enum(['fila', 'execucao']),
    }),
  ),
  dias: z.array(fechado({ dia: iso, contagens: z.array(z.number()), emProgresso: z.number() })),
  destaque: fechado({ faixa: z.string(), de: z.number(), para: z.number() }).nullable(),
  mudancasCriterio: marcacoes,
})

/**
 * O21 Fluxo reverso. O par com × sem é por tipo (regra 7) e exige 20 em cada grupo: cada `estatistica` diz o seu n e
 * `grupoAbaixoDoMinimo` diz qual grupo faltou (CA-6). A célula `reaberto` marca o retorno a partir de "Entregue".
 */
export const resultadoO21 = fechado({
  ...comum,
  entregas: taxaSchema,
  matriz: fechado({
    eixo: z.enum(['coluna', 'papel']),
    celulas: z.array(
      fechado({
        origem: z.string(),
        destino: z.string(),
        retornos: z.number(),
        reaberto: z.boolean(),
      }),
    ),
  }),
  reaberturas: z.number(),
  segmentoPor: z.literal('tipo'),
  comparacoes: z.array(
    fechado({
      tipo,
      com: duracao,
      sem: duracao,
      grupoAbaixoDoMinimo: z.enum(['com', 'sem', 'ambos']).nullable(),
    }),
  ),
})

/**
 * O24 Ordem de chegada. O grupo é literal único (D-6' = A); `equipe-tipo-padrao` guarda o nome histórico: desde o pedido 105 (E7.100)
 * a fila é a da prioridade Média do BusinessMap (P-1 do dono), não mais a da classe de serviço Padrão.
 */
export const resultadoO24 = fechado({
  ...comum,
  /** Inícios do período de cards sem prioridade: ficam fora da fila (nunca Média por omissão) e são contados aqui. */
  semPrioridade: fechado({ n: z.number(), total: z.number() }),
  inicios: taxaSchema,
  meses: z.array(
    fechado({
      mes,
      emOrdem: z.number(),
      foraDeOrdem: z.number(),
      emAndamento: z.boolean(),
    }),
  ),
  marcacoes,
  /**
   * Espera dos ultrapassados (R-1 = A): dias úteis entre o início do primeiro item que passou na frente e o início
   * do ultrapassado. Só dentro de cada tipo (regra 7; a interface mostra um por vez); mínimo 20 por tipo.
   */
  custo: fechado({
    segmentoPor: z.literal('tipo'),
    porTipo: z.array(fechado({ tipo, ultrapassados: z.number(), estatistica: duracao })),
  }),
  grupo: z.literal('equipe-tipo-padrao'),
})

/** O25 Descarte. `porMotivo` é anulável (CA-44); o aviso de preenchimento fica fora da taxa (R-2', CA-26). */
export const resultadoO25 = fechado({
  ...comum,
  encerrados: taxaSchema,
  meses: z.array(fechado({ mes, taxa: taxaSchema, emAndamento: z.boolean() })),
  marcacoes,
  consumido: fechado({
    antesDoInicio: fechado({ itens: z.number() }),
    depoisDoInicio: fechado({
      itens: z.number(),
      diasUteis: z.number(),
      segmentoPor: z.literal('tipo'),
      /** P50/P85/P95 do tempo consumido só dentro de cada tipo (regra 7); mínimo 20 por tipo; a UI mostra um por vez. */
      porTipo: z.array(
        fechado({ tipo, itens: z.number(), diasUteis: z.number(), estatistica: duracao }),
      ),
    }),
  }),
  /** Descartes cujo instante veio da última revisão (aproximado). */
  instanteAproximado: fechado({ itens: z.number() }),
  /** Cards com motivo sem descarte nem exclusão: aviso, nunca entra na taxa. */
  avisoPreenchimento: fechado({ itens: z.number() }),
  porMotivo: z.array(fechado({ motivo: z.string(), itens: z.number() })).nullable(),
})

/** T10 Tempo de terceiros: sem prazo contratado, sem status (D-10 = A, CA-36). */
export const resultadoT10 = fechado({
  ...comum,
  fornecedores: z.array(
    fechado({
      fornecedor: z.string(),
      bloqueios: z.number(),
      diasUteis: z.number(),
      duracao,
    }),
  ),
  totalDiasUteis: z.number(),
  /**
   * Pedido 105 (E7.77, decisão do dono de 2026-11-16, opção A): tempo total esperando fornecedores, dos bloqueios encerrados
   * com o motivo "Aguardando fornecedor", sem separar por fornecedor (o nome fica no texto livre, que nunca entra na base).
   * Campo novo opcional (política de mudança de contrato); P50/P85/P95 só com 20 ou mais na janela de 12 semanas.
   */
  esperaFornecedores: fechado({ bloqueios: z.number(), diasUteis: z.number(), duracao }).optional(),
  /** Por que `fornecedores` vem vazio (texto simples). Ausente quando a lista tem linhas (resposta antiga). */
  motivoSemFornecedores: z.string().optional(),
})

const anosT11 = z.array(
  fechado({
    ano: z.number().int(),
    meses: z.array(
      fechado({
        mes: z.number().int().min(1).max(12),
        entradas: z.number().nullable(),
        emAndamento: z.boolean(),
      }),
    ),
  }),
)
/** T11 Sazonalidade da chegada: 24 meses fechados mais o corrente, sem depender do período do filtro (CA-12). */
export const resultadoT11 = fechado({
  ...comum,
  anos: anosT11,
  marcacoes,
  mesesComDado: z.number(),
  mediaMensal: z.number().nullable(),
  /** K-592 L4a: com 1 a 19 demandas na janela (`n`, base real), a média mensal e os anos com o aviso; `mediaMensal` segue null e `anos` vazio. Ausentes com 20 ou mais. */
  mediaMensalAmostraPequena: amostraPequenaSchema(z.number().nullable()).optional(),
  anosAmostraPequena: amostraPequenaSchema(anosT11).optional(),
  historicoCurto: z.boolean(),
})

/** T12 Qualidade da entrada por área (D-8 = A). */
export const resultadoT12 = fechado({
  ...comum,
  total: taxaSchema,
  areas: z.array(fechado({ area: z.string(), taxa: taxaSchema })),
  /** Pedido 113 (E18.138, decisão 44b): nota da linha "Área não informada" (o texto vive em `origem.ts`). */
  notas: z.array(notaT12IdSchema).optional(),
})

/**
 * E7 Entregas por sistema. Participação percentual por contagem de entregas (D-2; D2 = A, sem R$: nenhum campo de
 * valor em dinheiro, pedido 024).
 */
export const resultadoE7 = fechado({
  ...comum,
  total: z.number(),
  sistemas: z.array(
    fechado({
      sistema: z.string(),
      entregas: z.number(),
      /** `taxa(entregas, total)` com 20 ou mais entregas no sistema; `null` abaixo (a interface monta o "k de n" com `entregas` e `total`). */
      participacao: taxaSchema.nullable(),
      /** K-592 L4a: participação do sistema com 1 a 19 entregas (`n` = entregas do sistema); `participacao` segue null. Ausente com 20 ou mais. */
      participacaoAmostraPequena: amostraPequenaSchema(taxaSchema).optional(),
      porNatureza: z.array(fechado({ natureza: z.enum(NATUREZAS_ENTREGA), taxa: taxaSchema })),
    }),
  ),
})

/** E9 Projetos aguardando início. Projeto tem código e título; não é pessoa. O P85 vem do E1, um só (Q-5). */
export const resultadoE9 = fechado({
  ...comum,
  projetos: z.array(
    fechado({
      cardId: z.string(),
      codigo: z.string(),
      titulo: z.string(),
      tipo,
      criadoEm: iso,
      idadeDiasUteis: z.number(),
      faixa: z.string(),
    }),
  ),
  segmentoPor: z.literal('todos'),
  /** Q-5: uma referência P85 só, com todos os projetos concluídos; abaixo de 20 sai insuficiente. */
  referenciaP85: estatisticaSchema(fechado({ p85: z.number() })),
})

/**
 * Fase 2 do pedido 011 (extração nova, primeiro em mock). Mesmas regras da fase 1: objeto `strict`, nenhum campo de
 * pessoa nem de outra equipe, percentil e percentual só com 20 ou mais (`estatisticaSchema`/`taxaSchema`) e percentil
 * só dentro de uma classe (por tipo, um bloco por tipo; a interface mostra um por vez).
 */
const p50p85 = estatisticaSchema(fechado({ p50: z.number(), p85: z.number() }))
const p85 = estatisticaSchema(fechado({ p85: z.number() }))

/** Faixas fixas do histograma do O22, em dias úteis (spec 02, O22). */
export const FAIXAS_PRIMEIRO_TOQUE = ['0–0,5', '0,5–1', '1–2', '2–5', '5–10', '10+'] as const

/**
 * O22 Primeiro toque (D-9', CA-43): dias úteis da criação ao primeiro comentário humano. P50/P85/P95 e histograma por
 * tipo (nunca misturados), só com 20 ou mais pedidos tocados do tipo na janela (abaixo, `histograma` é `null`).
 * `semToque` é retrato de hoje: pedidos abertos sem nenhuma reação e a idade do mais antigo. `foraDoCalculo` (sempre enviado pelo servidor; opcional só para o schema publicado, K-545) é a nota (P2 = A do dono):
 * quantos pedidos dos filtros ficaram fora da conta por leitura incompleta (leituraIncompleta) ou por a origem da primeira atualização ainda não estar disponível (origemPendente; o nome evita o vocabulário de pessoa da trava); só contagens, nunca quem nem o texto.
 */
export const resultadoO22 = fechado({
  ...comum,
  segmentoPor: z.literal('tipo'),
  porTipo: z.array(
    fechado({
      tipo,
      distribuicao: duracao,
      histograma: z.array(fechado({ faixa: z.string(), itens: z.number() })).nullable(),
      semToque: fechado({ itens: z.number(), maisAntigoDiasUteis: z.number().nullable() }),
    }),
  ),
  foraDoCalculo: fechado({ leituraIncompleta: z.number(), origemPendente: z.number() }).optional(),
})

/** Faixas de passagens de mão do O26 (D-5' = B): 0, 1, 2, 3 e 4 ou mais. */
export const FAIXAS_PASSAGENS = ['0', '1', '2', '3', '4+'] as const

/**
 * O26 Passagens de mão (D-5' = B; Q-a = 1 passagem; Q-b = conta). Só o inteiro `passagens` por card, nunca quem.
 * Histograma de entregas por faixa (contagem sempre; percentual com 20 ou mais) e P85 do ciclo por faixa (20 ou mais).
 * `semDado` conta as entregas sem `passagens` (anteriores à coleta). Por tipo, um bloco por tipo.
 */
export const resultadoO26 = fechado({
  ...comum,
  segmentoPor: z.literal('tipo'),
  porTipo: z.array(
    fechado({
      tipo,
      entregas: z.number(),
      semDado: z.number(),
      faixas: z.array(
        fechado({
          faixa: z.enum(FAIXAS_PASSAGENS),
          itens: z.number(),
          pct: taxaSchema,
          cicloP85: p85,
        }),
      ),
    }),
  ),
})

/**
 * T13 Dependências entre quadros (D-14' = A, R-4 = sim). Só o booleano "dependeu de outro quadro": a resposta não traz
 * o quadro nem a equipe do outro lado. Uma granularidade por bloco (story e frente nunca no mesmo cálculo; a interface
 * troca entre os blocos, CA-8). `semDado` = entregas cujo vínculo tem quadro desconhecido (nunca "não dependeu").
 * O par com × sem é por tipo e exige 20 em cada grupo (CA-6). Q-12 (2026-11-20): o vínculo que já existia na primeira coleta conta
 * para qualquer entrega; o visto depois conta do dia em que foi visto; o removido antes da primeira coleta é invisível.
 */
export const resultadoT13 = fechado({
  ...comum,
  segmentoPor: z.literal('tipo'),
  porGranularidade: z.array(
    fechado({
      granularidade: z.enum(['story', 'frente']),
      entregas: taxaSchema,
      semDado: z.number(),
      comparacoes: z.array(
        fechado({
          tipo,
          com: duracao,
          sem: duracao,
          grupoAbaixoDoMinimo: z.enum(['com', 'sem', 'ambos']).nullable(),
        }),
      ),
    }),
  ),
})

/**
 * E6 Datas do portfólio (D-7, CA-20). Deslize em dias úteis inteiros entre a data comprometida e a conclusão, com
 * sinal (negativo = antes; 0 = na data; tolerância zero). Percentual e P50/P85 só com 20 ou mais projetos.
 * A data comprometida é o prazo do card na versão vigente no instante em que ele entrou na coluna Comprometido (pedido 110, L6; Q-10 refeita e Q-16).
 * `semData` conta os concluídos que passaram pela coluna mas não têm versão naquele instante ou não têm prazo na versão; `semEntradaNoCompromisso`
 * conta os que nunca passaram por ela (campo aditivo, opcional no contrato; a biblioteca sempre o envia). Os três casos ficam fora de `projetos` e das estatísticas.
 */
export const resultadoE6 = fechado({
  ...comum,
  projetos: z.array(
    fechado({
      cardId: z.string(),
      codigo: z.string(),
      titulo: z.string(),
      /** Dia da conclusão (AAAA-MM-DD, America/Sao_Paulo): o front ordena os projetos por ele. */
      concluidoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      deslizeDiasUteis: z.number().int(),
      replanejamentos: z.number().int(),
    }),
  ),
  semData: z.number(),
  semEntradaNoCompromisso: z.number().optional(),
  naData: taxaSchema,
  deslize: p50p85,
})

/**
 * E8 Concentração de conhecimento (D-3, R-1 = B). Só a contagem de sistemas por faixa de pessoas (1, 2, 3 ou mais):
 * nenhum nome de sistema nem de pessoa. Com menos de 5 sistemas com entrega, `faixas` é `null` (CA-10).
 */
export const resultadoE8 = fechado({
  ...comum,
  janelaMeses: z.number().int(),
  sistemasComEntrega: z.number(),
  faixas: fechado({ uma: z.number(), duas: z.number(), tresOuMais: z.number() }).nullable(),
  recortePequeno: z.boolean(),
})

/**
 * T14 Participação do meu time no projeto (Q-T14-1 = B, Q-T14-5 = D, Q-T14-6 = A revista pela R-1 = B, T14-M1 = B,
 * K-130). "Meu time" é a equipe do filtro (exatamente uma). Cada projeto é uma união por `oculto`: o visível traz os
 * outros times como UM inteiro (sem nome, tempo, vazão nem ranking); o oculto (outros times com menos de 2 pessoas,
 * R-1 = B) traz só a fatia do meu time, `meuTime.k`, sem `total`, `semTime`, `n`, taxa nem `outrosTimes`, para que
 * `n - k` não seja dedutível. `total` do bloco e `base` somam só os visíveis. Nenhum campo traz outra equipe nem número
 * de pessoas. Um bloco por granularidade (story e frente); com `semEquipe`, a lista de blocos é vazia (CA-28).
 */
export const projetoT14Schema = z.discriminatedUnion('oculto', [
  fechado({
    oculto: z.literal(false),
    projetoId: z.string(),
    codigo: z.string(),
    titulo: z.string(),
    total: z.number(),
    meuTime: taxaSchema,
    outrosTimes: z.number().int(),
    semTime: z.number(),
  }),
  fechado({
    oculto: z.literal(true),
    projetoId: z.string(),
    codigo: z.string(),
    titulo: z.string(),
    meuTime: fechado({ k: z.number().int().min(0) }),
  }),
])

export const resultadoT14 = fechado({
  ...comum,
  equipe: z.string().nullable(),
  semEquipe: z.boolean(),
  porGranularidade: z.array(
    fechado({
      granularidade: z.enum(['story', 'frente']),
      total: taxaSchema,
      projetos: z.array(projetoT14Schema),
    }),
  ),
})

export type ResultadoO22 = z.infer<typeof resultadoO22>
export type ResultadoO26 = z.infer<typeof resultadoO26>
export type ResultadoT13 = z.infer<typeof resultadoT13>
export type ResultadoE6 = z.infer<typeof resultadoE6>
export type ResultadoE8 = z.infer<typeof resultadoE8>
export type ResultadoT14 = z.infer<typeof resultadoT14>

export type ResultadoO19 = z.infer<typeof resultadoO19>
export type ResultadoO20 = z.infer<typeof resultadoO20>
export type ResultadoO21 = z.infer<typeof resultadoO21>
export type ResultadoO24 = z.infer<typeof resultadoO24>
export type ResultadoO25 = z.infer<typeof resultadoO25>
export type ResultadoT10 = z.infer<typeof resultadoT10>
export type ResultadoT11 = z.infer<typeof resultadoT11>
export type ResultadoT12 = z.infer<typeof resultadoT12>
export type ResultadoE7 = z.infer<typeof resultadoE7>
export type ResultadoE9 = z.infer<typeof resultadoE9>
export type ParadosO2 = z.infer<typeof paradosSchema>

/**
 * Schemas da fase 1 por código. Não é `SCHEMAS_RESULTADO` (esse é por `MetricaId`): cada código passa para lá
 * no cartão do seu cálculo. Serve de insumo ao teste de pessoa e ao registro dos próximos cartões.
 */
export const SCHEMAS_TAMBEM_FASE1 = {
  O19: resultadoO19,
  O20: resultadoO20,
  O21: resultadoO21,
  O24: resultadoO24,
  O25: resultadoO25,
  T10: resultadoT10,
  T11: resultadoT11,
  T12: resultadoT12,
  E7: resultadoE7,
  E9: resultadoE9,
} as const
export type CodigoTambemFase1 = keyof typeof SCHEMAS_TAMBEM_FASE1

/** Schemas da fase 2 por código (mesmo papel do mapa da fase 1: insumo do teste de pessoa e do C4). */
export const SCHEMAS_TAMBEM_FASE2 = {
  O22: resultadoO22,
  O26: resultadoO26,
  T13: resultadoT13,
  T14: resultadoT14,
  E6: resultadoE6,
  E8: resultadoE8,
} as const
export type CodigoTambemFase2 = keyof typeof SCHEMAS_TAMBEM_FASE2

/** Os 16 ids novos do pedido 011 que têm id próprio (fases 1 e 2). */
export const SCHEMAS_TAMBEM = { ...SCHEMAS_TAMBEM_FASE1, ...SCHEMAS_TAMBEM_FASE2 } as const
