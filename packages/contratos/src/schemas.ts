/**
 * Schemas zod dos resultados de cada métrica. São a fonte da verdade dos DTOs
 * (os tipos em `metricas.ts` são inferidos daqui). Regras invioláveis refletidas no formato:
 * nenhum DTO expõe pessoa; equipe nunca é série; estatísticas de distribuição vêm em `Estatistica`.
 */
import { z } from 'zod'
import {
  CAUSAS_RAIZ,
  CAUSAS_RAIZ_BUG,
  NIVEIS_PRIORIDADE_BM,
  MINIMOS_PESQUISA,
  NATUREZAS_PROJETO,
  SEVERIDADES,
  METRICA_IDS,
  ETAPAS_DETECCAO,
  FASES_DETECCAO,
  TAMANHOS_REGUA,
  MOTIVOS_BLOQUEIO_PUBLICADOS,
  MOTIVOS_ENCERRAMENTO_PUBLICADOS,
  MOTIVOS_ESCALACAO_PUBLICADOS,
  FATIAS_T3,
  NIVEIS_RESOLUCAO,
  ORIGENS_DEMANDA,
  PRIORIDADES,
  amostraPequenaSchema,
  baseAmostralSchema,
  criteriosSchema,
  estatisticaSchema,
  faixaHistogramaSchema,
  intervaloSchema,
  janelaCalculoSchema,
  janelaSchema,
  marcacaoCriterioSchema,
  percentisComMediaSchema,
  percentisSchema,
  statusMetaSchema,
  statusMetaAmostraPequenaSchema,
  taxaSchema,
} from './comum'
import {
  NOTA_SUSTENTACAO_IDS,
  notaCartaoIdSchema,
  notaMotivosIdSchema,
  notaS12IdSchema,
  notaS1IdSchema,
  notaSustentacaoIdSchema,
} from './origem'
import { trimestreSchema } from './pesquisa'
import { paradosSchema } from './tambem'

const iso = z.string() // AAAA-MM-DD
const mes = z.string() // AAAA-MM
/** Rótulo fixo ou nome real do tipo do BusinessMap (pedido 113, E13.20). */
const tipo = z.string().min(1).max(80)
/** Nível da prioridade nativa do BusinessMap (a chave `classe` dos resultados guarda o nível; um só ponto troca o domínio). */
const classe = z.enum(NIVEIS_PRIORIDADE_BM)
/** Cards sem prioridade (priority nula no BusinessMap): ficam fora da separação por nível e são contados aqui, nunca somados a um nível. */
const semPrioridade = z.object({
  n: z.number(),
  /** Universo da mesma contagem (cartões com e sem prioridade), para a faixa dizer "N de M". */
  total: z.number(),
})
const prioridade = z.enum(PRIORIDADES)

/** Campos presentes em todo resultado. */
const comum = { base: baseAmostralSchema, criterios: criteriosSchema }

/* ---------- FL1 ---------- */
export const resultadoO1 = z.object({
  ...comum,
  hoje: z.object({
    total: z.number(),
    limite: z.number(),
    bloqueados: z.number().nullable(),
    acimaDoLimite: z.number(),
  }),
  /** Só com exatamente uma equipe selecionada; senão null e usa-se `porTipoColuna`. */
  porColuna: z
    .array(
      z.object({
        coluna: z.string(),
        tipoColuna: z.enum(['fila', 'execucao']),
        itens: z.number(),
        bloqueados: z.number().nullable(),
        limite: z.number().nullable(),
      }),
    )
    .nullable(),
  porTipoColuna: z.array(
    z.object({
      tipoColuna: z.enum(['fila', 'execucao']),
      itens: z.number(),
      bloqueados: z.number().nullable(),
    }),
  ),
  equipesConsideradas: z.number(),
  serie: z.array(
    z.object({
      data: iso,
      wip: z.number(),
      bloqueados: z.number().nullable(),
      limite: z.number(),
      acimaDoLimite: z.boolean(),
    }),
  ),
  diasDentroDoLimite: taxaSchema,
  statusMeta: statusMetaSchema,
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
  /** K-737 (decisão P-K621-1 = 1a): times do recorte sem limite no BusinessMap e com menos pessoas que o piso ficam sem limite calculado; só nomes de time e o piso, nunca pessoa. Ausente = nenhum. */
  avisoPisoTime: z.object({ piso: z.number(), times: z.array(z.string()) }).optional(),
  /** A1 do review (W3-1): o O1 diz por si que o recorte não tem limite de WIP (H-12); a Visão geral só lê este campo. Ausente = há limite. */
  semLimite: z.literal(true).optional(),
  /** K-754 (decisão do dono A2 = a): a fonte de horas veio vazia (coleta de horas parada); os times sem limite no BusinessMap ficam sem informação, não são tratados como 0 pessoas e não recebem `avisoPisoTime`. Só nomes de time. Ausente = a fonte de horas existe. */
  semFonteHoras: z.object({ times: z.array(z.string()) }).optional(),
  /** Notas do cartão (H-15 e H-24). Pedido 075, lote 9b: a nota de bloqueio sem dado real saiu do enum. */
  notas: z.array(notaCartaoIdSchema).optional(),
})

export const resultadoBloqueados = z.object({
  ...comum,
  itens: z.array(
    z.object({
      cardId: z.string(),
      titulo: z.string(),
      tipo,
      etapa: z.string(),
      motivo: z.enum(MOTIVOS_BLOQUEIO_PUBLICADOS),
      fornecedor: z.string().nullable(),
      bloqueadoHaDiasUteis: z.number(),
    }),
  ),
})

export const situacaoItem = z.enum(['acima-p95', 'entre-p85-p95', 'dentro', 'sem-referencia'])
/** K-592 L10 (ADR 0039): a situação do item contra uma referência de amostra pequena (sem `sem-referencia`). */
const situacaoItemAmostraPequena = amostraPequenaSchema(
  z.enum(['acima-p95', 'entre-p85-p95', 'dentro']),
)
export const resultadoO2 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  /** Eixo x do gráfico de pontos: colunas do fluxo (uma equipe) ou ['Fila', 'Execução']. */
  etapas: z.array(z.string()),
  agrupadoPorColuna: z.boolean(),
  tipos: z.array(
    z.object({
      tipo,
      abertos: z.number(),
      acimaP85: z.number(),
      acimaP95: z.number(),
      referencia: estatisticaSchema(percentisSchema),
    }),
  ),
  /** Tipo com mais itens acima do P85 (aba padrão do seletor local). */
  tipoSugerido: tipo.nullable(),
  itens: z.array(
    z.object({
      cardId: z.string(),
      titulo: z.string(),
      tipo,
      etapa: z.string(),
      idadeDiasUteis: z.number(),
      semMoverHaDiasUteis: z.number(),
      situacao: situacaoItem,
      /** K-592 L10: com a referência do tipo de 1 a 19 itens concluídos (`n`), `situacao` segue `sem-referencia` e a situação contra ela sai aqui. Ausente com 20 ou mais e com 0. */
      situacaoAmostraPequena: situacaoItemAmostraPequena.optional(),
      bloqueioMotivo: z.enum(MOTIVOS_BLOQUEIO_PUBLICADOS).nullable(),
    }),
  ),
  acimaP95: z.number(),
  statusMeta: statusMetaSchema,
  /** K-592 L10 (ADR 0039, L6): com `statusMeta` `sem-referencia` por referência de 1 a 19 itens (`n` = a menor entre as usadas), o veredito que a mesma regra daria. Ausente com 20 ou mais e com 0. */
  statusMetaAmostraPequena: amostraPequenaSchema(z.enum(['dentro', 'fora'])).optional(),
  /** O23 (pedido 011, B2): bloco do O2; obrigatório desde que o cálculo o devolve. */
  parados: paradosSchema,
  /** Notas do cartão (H-15 e H-24). Pedido 075, lote 9b: a nota de bloqueio sem dado real saiu do enum. */
  notas: z.array(notaCartaoIdSchema).optional(),
})

const serieP85 = z.array(
  z.object({
    semana: iso,
    n: z.number(),
    p85: z.number().nullable(),
    /** Decisão 11a (ADR 0039): com `n` de 1 a 19 o P85 da janela da semana sai aqui, com `n`; `p85` segue `null`. */
    p85AmostraPequena: amostraPequenaSchema(z.number()).optional(),
  }),
)
/** Faixa de dias úteis do O3 (inclusiva nas duas pontas; `ate` null = aberta, "24+"). Estrita (K-609): campo extra é recusado, como diz o `additionalProperties: false` do contrato. */
export const faixaDiasSchema = z.strictObject({
  rotulo: z.string(),
  de: z.number(),
  ate: z.number().nullable(),
  contagem: z.number(),
})
/** Rótulo da faixa de dias úteis em que cai cada linha (P50, P85, P95). */
const faixasDasLinhasSchema = z.strictObject({ p50: z.string(), p85: z.string(), p95: z.string() })
export const resultadoO3 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  /** Notas que o cartão mostra por indicação do servidor (H-24: "SLE não definido"); os textos vivem em `origem.ts`. */
  notas: z.array(notaCartaoIdSchema).optional(),
  classes: z.array(
    z.object({
      tipo,
      n: z.number(),
      estatistica: estatisticaSchema(percentisComMediaSchema),
      pontos: z.array(
        z.object({
          cardId: z.string(),
          titulo: z.string(),
          dataEntrega: iso,
          cicloDiasUteis: z.number(),
        }),
      ),
      /** K-594: itens prontos por faixa de dias úteis, só do tipo. Ausente abaixo de 20 itens (de 1 a 19 vale `faixasDiasAmostraPequena`). Não altera percentil, n nem série. */
      faixasDias: z.array(faixaDiasSchema).optional(),
      /** Decisão 11a (ADR 0039, molde do L3a): de 1 a 19 itens as faixas saem aqui, com `n`; `faixasDias` segue ausente. */
      faixasDiasAmostraPequena: amostraPequenaSchema(z.array(faixaDiasSchema)).optional(),
      /** K-594 B1: rótulo da faixa em que cai cada linha (P50, P85, P95), pelo mesmo `indiceFaixa`; só com 20 itens ou mais. De 1 a 19 vale `faixasDasLinhasAmostraPequena`. */
      faixasDasLinhas: faixasDasLinhasSchema.optional(),
      /** Decisão 11a (ADR 0039, molde do L3a): de 1 a 19 itens as faixas das linhas saem aqui, com `n`; `faixasDasLinhas` segue ausente. */
      faixasDasLinhasAmostraPequena: amostraPequenaSchema(faixasDasLinhasSchema).optional(),
      serieP85,
      variacaoP85: z.object({
        status: z.enum(['ok', 'indisponivel']),
        atual: z.number().nullable(),
        anterior: z.number().nullable(),
        variacaoPct: z.number().nullable(),
        janelaAnterior: janelaCalculoSchema,
        /** Decisão 11a (ADR 0039): lado com 1 a 19 itens (`n` do lado); `atual` e `anterior` seguem `null`. */
        atualAmostraPequena: amostraPequenaSchema(z.number()).optional(),
        anteriorAmostraPequena: amostraPequenaSchema(z.number()).optional(),
        /** Variação com ao menos um lado de 1 a 19 itens (`n` = o menor dos dois lados); `variacaoPct` segue `null`. */
        variacaoPctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
      }),
    }),
  ),
})

export const resultadoO4 = z.object({
  ...comum,
  semanas: z.array(
    z.object({
      semana: iso,
      itens: z.number(),
      emAndamento: z.boolean(),
      porTipo: z.array(z.object({ tipo, itens: z.number() })),
    }),
  ),
  janelaFaixa: janelaCalculoSchema,
  faixa: estatisticaSchema(z.object({ min: z.number(), max: z.number(), mediana: z.number() })),
})

const saldoSituacao = z.enum(['cresce', 'estavel', 'diminui'])
export const resultadoO7 = z.object({
  ...comum,
  mesesExibidos: z.number(),
  totais: z.object({ entrou: z.number(), saiu: z.number() }),
  /**
   * K-872 L1: a meta do O7 é mensal (K-797). Mês fechado é cumprido quando saída >= entrada em todos os tipos
   * mostrados; nada é somado sobre o período. Opcional e aditivo: o front em versão anterior ignora.
   */
  metaMensal: z
    .object({
      /** Meses fechados (nenhum tipo em andamento). */
      mesesFechados: z.number(),
      /** Meses fechados em que nenhum tipo teve entrada acima da saída. */
      mesesCumpridos: z.number(),
      /** Tipos com entrada acima da saída em algum mês fechado, na ordem de `porTipo`. */
      tiposEmFaltaNosFechados: z.array(tipo),
      meses: z.array(
        z.object({
          mes,
          emAndamento: z.boolean(),
          /** Nulo no mês em andamento (não avaliado). */
          cumprida: z.boolean().nullable(),
          /** Tipos com entrada acima da saída no mês; no mês em andamento é só informativo. */
          tiposEmFalta: z.array(tipo),
        }),
      ),
    })
    .optional(),
  porTipo: z.array(
    z.object({
      tipo,
      entrou: z.number(),
      saiu: z.number(),
      saldoPeriodo: z.number(),
      /** F4: soma semanal de (chegadas - saídas) no período filtrado; ordena a tabela. */
      saldoAcumulado: z.number(),
      situacao: saldoSituacao,
      /** Entrada acima da saída somando todos os meses mostrados em `meses` (selo "Entrada acima da saída"). K-768. */
      entradaAcimaDaSaidaNosMeses: z.boolean().optional(),
      /** OBSOLETO (sem a marca de descontinuado da linguagem, que quebra o lint do web até o front migrar): soma só os 3 últimos meses; use `entradaAcimaDaSaidaNosMeses`. Mantido com o mesmo valor de antes. */
      entradaAcimaDaSaidaNoTrimestre: z.boolean(),
      meses: z.array(
        z.object({
          mes,
          emAndamento: z.boolean(),
          entrada: z.number(),
          saida: z.number(),
          saldoAcumulado: z.number(),
        }),
      ),
    }),
  ),
})

const tres = z.object({ cliente: percentisSchema, equipe: percentisSchema, ciclo: percentisSchema })
const doisPValor = z.object({ p50: z.number(), p85: z.number() })
const doisP = doisPValor.nullable()
export const resultadoO9 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  classes: z.array(
    z.object({
      tipo,
      n: z.number(),
      relogios: estatisticaSchema(tres.extend({ distanciaClienteCicloP50: z.number() })),
      histogramas: estatisticaSchema(
        z.object({
          cliente: z.array(faixaHistogramaSchema),
          equipe: z.array(faixaHistogramaSchema),
          ciclo: z.array(faixaHistogramaSchema),
        }),
      ),
      serieMensal: z.array(
        z.object({
          mes,
          n: z.number(),
          cliente: doisP,
          equipe: doisP,
          ciclo: doisP,
          /** Decisão 11a (ADR 0039, L3a): com `n` de 1 a 19 o P50/P85 do relógio sai aqui, com `n`; o campo sem sufixo segue `null`. */
          clienteAmostraPequena: amostraPequenaSchema(doisPValor).optional(),
          equipeAmostraPequena: amostraPequenaSchema(doisPValor).optional(),
          cicloAmostraPequena: amostraPequenaSchema(doisPValor).optional(),
        }),
      ),
    }),
  ),
})

const histoEmpilhado = estatisticaSchema(z.object({ faixas: z.array(faixaHistogramaSchema) }))
export const resultadoO10 = z.object({
  ...comum,
  referencia: iso,
  acimaDe180: z.object({ time: z.number(), cliente: z.number() }),
  time: z.object({ n: z.number(), histograma: histoEmpilhado }),
  cliente: z.object({ n: z.number(), histograma: histoEmpilhado }),
  evolucao: z.array(
    z.object({
      tipo,
      serie: z.array(
        z.object({
          mes,
          n: z.number(),
          p50: z.number().nullable(),
          p85: z.number().nullable(),
          /** Decisão 11a (ADR 0039, L3a): com `n` de 1 a 19 o P50 e o P85 saem aqui, com `n`; os campos sem sufixo seguem `null`. */
          p50AmostraPequena: amostraPequenaSchema(z.number()).optional(),
          p85AmostraPequena: amostraPequenaSchema(z.number()).optional(),
        }),
      ),
    }),
  ),
  statusMeta: statusMetaSchema,
})

const responsabilidadeOuNao = z.object({
  Interno: z.number(),
  Solicitante: z.number(),
  Terceiro: z.number(),
  naoClassificado: z.number(),
})
export const resultadoO12 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      acordos: z.number(),
      vencidos: z.number(),
      /** Nulo sem o campo de responsabilidade no quadro (099, Q-099-4 = A): nunca 0. */
      porResponsabilidade: responsabilidadeOuNao.nullable(),
      pctVencidos: taxaSchema,
    }),
  ),
  totais: z.object({
    acordos: z.number(),
    vencidos: z.number(),
    porResponsabilidade: responsabilidadeOuNao.nullable(),
    pctVencidos: taxaSchema,
  }),
  /** Nulo sem o campo de responsabilidade no quadro; `motivoResponsabilidade` diz por quê. */
  vencidosCausaInterna: z.number().nullable(),
  motivoResponsabilidade: z.string().min(1).nullable(),
  statusMeta: statusMetaSchema,
})

export const resultadoO15 = z.object({
  ...comum,
  fases: z.array(
    z.object({
      fase: z.enum(FASES_DETECCAO),
      grupo: z.enum(['contido', 'negocio', 'producao']),
      /** Bugs da fase; `null` abaixo do mínimo de 20 (a fase não publica contagem, só entra no total de `base.n`). */
      contagem: z.number().int().nullable(),
      /** Decisão 11a (ADR 0039, L3a; P-K592-2 = c): com 1 a 19 bugs na fase a contagem sai aqui, com `n`; `contagem` segue `null`. */
      contagemAmostraPequena: amostraPequenaSchema(z.number().int()).optional(),
    }),
  ),
  /**
   * Bugs do período sem fase de detecção (sem pai na base, pai sem coluna conhecida ou coluna sem fase na tabela aprovada): ficam
   * fora da conta e a nota do cartão diz quantos (pedido 105, E7.5). `base.n` conta só os que têm fase.
   */
  bugsSemFase: z.number().int().min(0),
  /**
   * Pedido 113, K-623b: a etapa em que o bug foi achado (a coluna do card da demanda na abertura, agrupada nas etapas dos quadros), uma linha por
   * etapa de `ETAPAS_DETECCAO`, na ordem do processo. Abaixo de 20 bugs `contagem` é `null` e a contagem sai no irmão (ADR 0039). Opcional: front
   * com pin antigo descarta o campo; `fases`, `contencao` e `escape` não mudam.
   */
  etapas: z
    .array(
      z.object({
        etapa: z.enum(ETAPAS_DETECCAO),
        fase: z.enum(FASES_DETECCAO),
        contagem: z.number().int().nullable(),
        contagemAmostraPequena: amostraPequenaSchema(z.number().int()).optional(),
      }),
    )
    .optional(),
  /** Bugs com fase, mas sem etapa (tabela de etapas atrasada em relação à de fases); só presente junto de `etapas`. */
  bugsComFaseSemEtapa: z.number().int().min(0).optional(),
  contencao: taxaSchema,
  escape: taxaSchema,
  serieMensal: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      n: z.number(),
      contencao: taxaSchema,
      escape: taxaSchema,
    }),
  ),
})

const densidade = estatisticaSchema(z.number())
export const resultadoO18 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      /** Preenchido enquanto a janela de 30 dias do mês ainda não fechou. */
      emApuracaoAte: iso.nullable(),
      entregues: z.number(),
      comBug: z.number(),
      semBug: z.number(),
      bugs: z.number(),
      taxaLimpa: taxaSchema,
      densidadeGeral: densidade,
      densidadeAfetados: densidade,
    }),
  ),
  totais: z.object({
    entregues: z.number(),
    comBug: z.number(),
    bugs: z.number(),
    /**
     * Bugs ativos criados no período que ficaram fora da conta, cada um em uma classe só (K-623 A-5; só exibição, a regra não muda).
     * Opcionais: resultado aberto, compatível pela ADR 0036. Sem vínculo com entrega.
     */
    bugsSemEntrega: z.number().int().min(0).optional(),
    /** Criados mais de 30 dias depois da entrega a que estão ligados. */
    bugsForaDaJanela: z.number().int().min(0).optional(),
    /** Ligados a um card que não é story ativa entregue (não entregue, frente ou projeto). */
    bugsEntregaNaoConcluida: z.number().int().min(0).optional(),
    /** Ligados a uma entrega concluída que o recorte do cartão não conta: entregue antes do período, ou de outra equipe, sistema ou setor quando há filtro. */
    bugsEntregaForaDoRecorte: z.number().int().min(0).optional(),
    taxaLimpa: taxaSchema,
    densidadeGeral: densidade,
    densidadeAfetados: densidade,
  }),
})

/* ---------- FL2 ---------- */
export const resultadoT1 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  semPrioridade,
  classes: z.array(
    z.object({
      classe,
      n: z.number(),
      estatistica: estatisticaSchema(
        z.object({
          /** Mediana de cada bloco em dias úteis. A soma NÃO é a mediana do total. */
          blocos: z.object({
            fila: z.number(),
            espera: z.number(),
            execucao: z.number(),
            homologacao: z.number(),
          }),
          total: percentisSchema,
          /** Mediana da fração fila/total por item (0 a 100). */
          fracaoFilaPct: z.number(),
        }),
      ),
    }),
  ),
})

const etapaT1 = z.enum(['Fila', 'Espera', 'Execução', 'Homologação'])
export const resultadoT2 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  semPrioridade,
  classes: z.array(
    z.object({
      classe,
      /** null = "SLE: não publicado" (classe sem SLE publicado ou amostra insuficiente). */
      sle: z.object({ diasUteis: z.number(), publicadoEm: iso }).nullable(),
      /** K-592 L3b: com 1 a 19 itens na classe e SLE publicado, o SLE com o aviso (`sle` segue null). Ausente: 20 ou mais, ou sem SLE. */
      sleAmostraPequena: amostraPequenaSchema(
        z.object({ diasUteis: z.number(), publicadoEm: iso }),
      ).optional(),
      n: z.number(),
      dentroDoSle: taxaSchema.nullable(),
      statusMeta: statusMetaSchema,
      statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
      estouros: z.object({
        total: z.number(),
        porEtapa: z.array(z.object({ etapa: etapaT1, contagem: z.number() })),
      }),
    }),
  ),
})

/** Pedido 105 (E7.496): a fatia do T3 traz a contagem sempre; o percentual só quando a fatia tem 20 entregas ou mais (nulo = "menos de 20 entregas"). */
const medidaFatia = z.object({
  /** itens ou dias úteis em execução. */
  quantidade: z.number(),
  pct: z.number().nullable(),
  /** K-592 L3b: percentual da fatia com 1 a 19 entregas (`n` = entregas da fatia); `pct` segue null. Ausente com 20 ou mais. */
  pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
})
export const resultadoT3 = z.object({
  ...comum,
  status: z.enum(['ok', 'insuficiente']),
  /** As quatro fatias, na ordem de `FATIAS_T3`. Sem acordado, desvio nem selo de meta (D-T3b). */
  naturezas: z.array(
    z.object({
      natureza: z.enum(FATIAS_T3),
      /** Fatia com menos de 20 entregas: só a contagem, sem percentual de itens nem de tempo; nunca somada a outra. */
      abaixoDe20: z.boolean(),
      itens: medidaFatia,
      tempo: medidaFatia,
    }),
  ),
})

const faixaSemanal = z.object({
  min: z.number(),
  max: z.number(),
  mediana: z.number(),
  media: z.number(),
})
export const resultadoT4 = z.object({
  ...comum,
  semPrioridade,
  classes: z.array(
    z.object({
      classe,
      n: z.number(),
      estatistica: estatisticaSchema(
        z.object({
          chegada: faixaSemanal,
          vazao: faixaSemanal,
          razao: z.number().nullable(),
          backlog: z.number(),
          /** null quando a fila não diminui (cresce ou estável). */
          semanasParaZerar: z.number().nullable(),
          /** Igual a `situacaoFila === 'cresce'` (compatibilidade). */
          filaCresce: z.boolean(),
          /** Pela soma exata das semanas completas: chegou mais que saiu (cresce), igual (estavel) ou menos (diminui). */
          situacaoFila: z.enum(['cresce', 'estavel', 'diminui']),
          saldo: z.number(),
        }),
      ),
      statusMeta: statusMetaSchema,
      statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
      /** Contagens do período (todas as semanas), publicadas mesmo abaixo de 20 itens. */
      totais: z.object({ chegadas: z.number(), saidas: z.number(), backlog: z.number() }),
      semanas: z.array(
        z.object({
          semana: iso,
          emAndamento: z.boolean(),
          chegada: z.number(),
          vazao: z.number(),
        }),
      ),
    }),
  ),
})

const origemOuValor = z.enum(['Demanda de valor', ...ORIGENS_DEMANDA])
const grupoT5 = z.object({
  id: z.string(),
  nome: z.string(),
  n: z.number(),
  estatistica: estatisticaSchema(
    z.object({
      pctFalha: z.number(),
      origens: z.array(z.object({ origem: origemOuValor, n: z.number(), pct: z.number() })),
      origemMaior: z.enum(ORIGENS_DEMANDA).nullable(),
    }),
  ),
})
export const resultadoT5 = z.object({
  ...comum,
  porSistema: z.array(grupoT5),
  porArea: z.array(grupoT5),
  /** Variação dos dois sistemas mais afetados contra 6 meses antes (meta -15%). */
  variacaoSemestre: z.array(
    z.object({
      sistema: z.string(),
      atualPct: z.number().nullable(),
      /** K-592 L10: com 1 a 19 itens no semestre atual (`n`), `atualPct` segue null e sai aqui. Ausente com 20 ou mais. */
      atualPctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
      anteriorPct: z.number().nullable(),
      variacaoPct: z.number().nullable(),
      /** K-592 L3b: com 1 a 19 itens no semestre anterior (`n`), os dois campos de cima seguem null e saem aqui. Ausentes com 20 ou mais. */
      anteriorPctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
      variacaoPctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
    }),
  ),
})

export const resultadoT7 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  kpis: z.object({
    frentesEmAndamento: z.number(),
    projetosComFrentes: z.number(),
    /** Nulo = sem limite vigente (nunca 0). */
    limiteFrentes: z.number().nullable(),
    /** Nulo quando não há limite para comparar. */
    acimaDoLimite: z.boolean().nullable(),
  }),
  porProjeto: z.array(
    z.object({ projetoId: z.string(), projeto: z.string(), abertas: z.number() }),
  ),
  idades: z.array(
    z.object({
      cardId: z.string(),
      titulo: z.string(),
      projeto: z.string(),
      /** K-674: id do projeto da frente, igual a `porProjeto[].projetoId` ('-' = Sem projeto). Opcional só para a mudança ser compatível (a API sempre o envia). */
      projetoId: z.string().optional(),
      idadeDiasUteis: z.number(),
      situacao: situacaoItem,
      /** K-592 L10: com a referência de 1 a 19 frentes concluídas (`n`), `situacao` segue `sem-referencia` e a situação contra ela sai aqui. Ausente com 20 ou mais e com 0. */
      situacaoAmostraPequena: situacaoItemAmostraPequena.optional(),
    }),
  ),
  referencia: estatisticaSchema(percentisSchema),
  histograma: estatisticaSchema(z.object({ faixas: z.array(faixaHistogramaSchema) })),
})

export const resultadoT9 = z.object({
  ...comum,
  projetos: z.array(
    z.object({
      projetoId: z.string(),
      projeto: z.string(),
      totalFrentes: z.number(),
      originais: z.number(),
      adicionadas: z.number(),
      concluidas: z.number(),
      emAndamento: z.number(),
      aFazer: z.number(),
      avancoPct: z.number(),
      /** adicionadas / originais, em %. */
      crescimentoEscopoPct: z.number(),
    }),
  ),
  projetosComEscopoCrescido: z.number(),
  /**
   * Projetos com frentes filhas e sem `iniciado_em`: ficam fora da tabela e da conta, e a nota do cartão diz quantos (pedido 105, D-T9).
   * Sem início não há como separar frente original de frente adicionada. Opcional só para a mudança ser compatível (a API sempre o envia);
   * ausente lê-se 0.
   */
  projetosSemInicio: z.number().int().min(0).optional(),
})

/* ---------- FL3 ---------- */
const segmentoE1 = z.object({
  /** id do tipo do projeto (Iniciativa, Melhoria): projetos de tipos diferentes nunca se misturam (briefing 4.2, decisão Q4). */
  chave: z.string(),
  rotulo: z.string(),
  /** Projetos do segmento na janela de percentis. */
  n: z.number(),
  pontos: z.array(
    z.object({
      cardId: z.string(),
      titulo: z.string(),
      concluidoEm: iso,
      trimestre: z.string(),
      leadTimeDiasUteis: z.number(),
    }),
  ),
  estatistica: estatisticaSchema(
    z.object({
      total: percentisSchema,
      medianaAntesDoInicio: z.number(),
      medianaExecucao: z.number(),
      /** Mediana da fração antes do início sobre o total, por projeto (0 a 100). */
      fracaoAntesPct: z.number(),
    }),
  ),
  variacaoMediana: z.object({
    status: z.enum(['ok', 'indisponivel']),
    atual: z.number().nullable(),
    anterior: z.number().nullable(),
    variacaoPct: z.number().nullable(),
    /** K-592 L3b: medianas de 1 a 19 projetos (`n` de cada janela; na variação, o menor dos dois); os campos de cima seguem null. */
    atualAmostraPequena: amostraPequenaSchema(z.number()).optional(),
    anteriorAmostraPequena: amostraPequenaSchema(z.number()).optional(),
    variacaoPctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
  }),
})
export const resultadoE1 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  segmentoPor: z.literal('todos'),
  /** Q-5: um segmento só ('todos', "Todos os projetos"), sem separar Iniciativa e Melhoria. */
  segmentos: z.array(segmentoE1),
})

const categoriaE2 = z.object({
  categoria: z.string(),
  tipo: z.enum(['objetivo', 'obrigacao-legal', 'manutencao', 'fora-de-objetivo']),
  n: z.number(),
  pct: z.number().nullable(),
  /** K-592 L3b: percentual com 1 a 19 itens no trimestre (`n` = itens do trimestre); `pct` segue null. Ausente com 20 ou mais. */
  pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
})
export const resultadoE2 = z.object({
  ...comum,
  trimestres: z.array(
    z.object({
      trimestre: z.string(),
      emAndamento: z.boolean(),
      n: z.number(),
      segmentos: z.array(categoriaE2),
      evolucaoVinculada: taxaSchema,
    }),
  ),
  evolucaoVinculada: taxaSchema,
  statusMeta: statusMetaSchema,
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
})

export const resultadoE3 = z.object({
  ...comum,
  comFicha: z.object({ k: z.number(), n: z.number() }),
  semFicha: z.number(),
  statusMeta: statusMetaSchema,
  iniciativas: z.array(
    z.object({
      cardId: z.string(),
      nome: z.string(),
      situacao: z.enum(['em andamento', 'concluída']),
      ficha: z
        .object({
          resultadoEsperado: z.string(),
          declaradoAntesDoInicio: z.boolean(),
          unidade: z.string(),
          ganhoPrevisto: z.number(),
          ganhoMedido: z.number().nullable(),
          medida: z.string(),
          dataDeclaracao: iso,
        })
        .nullable(),
      atingimentoPct: z.number().nullable(),
    }),
  ),
})

/* ---------- Sustentação ---------- */
const classeS1 = z.object({
  alvoHoras: z.number(),
  /** Relógio em que o alvo e a estatística são medidos (Q-099-11): `corrido` (24 h por dia) ou `util` (calendário de expediente). */
  unidade: z.enum(['corrido', 'util']),
  /** Unidade em que o PROC escreve o prazo (K-314, Q-099-11): só exibição; alvo e estatística continuam em horas. null = vigência anterior ao K-314. */
  exibirEm: z.enum(['min', 'h', 'dia']).nullable(),
  n: z.number(),
  estatistica: estatisticaSchema(percentisComMediaSchema),
  /** mediana / alvo (1 = no alvo). null com amostra insuficiente. */
  razaoMediana: z.number().nullable(),
  razaoP85: z.number().nullable(),
  /** K-592 L10 (ADR 0039): com 1 a 19 chamados (`n`), `razaoMediana` e `razaoP85` seguem null e saem aqui. Ausentes com 20 ou mais e com 0. */
  razaoMedianaAmostraPequena: amostraPequenaSchema(z.number()).optional(),
  razaoP85AmostraPequena: amostraPequenaSchema(z.number()).optional(),
  statusMeta: statusMetaSchema,
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
})
export const resultadoS1 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  excecoesForaDaApuracao: z.number(),
  /**
   * Pedido 105 (E7.238, decisão B do dono): o S1 mede só os chamados da escala P1 a P5 da matriz. Aqui, os chamados fechados na janela que ficaram fora da conta:
   * de outras escalas (DSPD-*, SSSC-*, prazos próprios) e sem prioridade (sem prazo). Só contagem, nunca estatística. Aditivo.
   */
  foraDaMatriz: z
    .object({ outrasEscalas: z.number().int().min(0), semPrazo: z.number().int().min(0) })
    .optional(),
  /** Horas do dia útil do calendário usado no cálculo (Decisão 13: 8,8 na Sustentação). Aditivo: a web converte horas em dias úteis por este número, nunca por constante. */
  horasPorDiaUtil: z.number(),
  /** Tempos em horas, no relógio de `unidade` de cada célula. */
  prioridades: z.array(
    z.object({ prioridade, primeiroAtendimento: classeS1, restauracao: classeS1 }),
  ),
  /** Pedido 099 (D4, Q-099-5b = A): nota do primeiro atendimento na base real (os textos vivem em `origem.ts`). */
  notas: z.array(notaS1IdSchema).optional(),
})

const celulaS2 = z.object({
  taxa: taxaSchema,
  statusMeta: statusMetaSchema,
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
})
const prioridadesS2 = z.array(
  z.object({ prioridade, primeiroAtendimento: celulaS2, restauracao: celulaS2 }),
)
export const resultadoS2 = z.object({
  ...comum,
  prioridades: prioridadesS2,
  /** K-708 (D-9): fechados do período (mesmos filtros) deixados fora da base por não terem agente; o S4 e o S6 os contam. Opcional: compatível. */
  foraSemAtribuicao: z.number().optional(),
  /** K-708: dos chamados da base do S2, quantos não têm o primeiro atendimento registrado (fora do n do primeiro atendimento). Opcional: compatível. */
  semPrimeiroAtendimento: z.number().optional(),
  /** Pedido 069, L9-a: notas da publicação sem dado (os textos vivem em `origem.ts`). */
  notas: z.array(notaSustentacaoIdSchema).optional(),
})

export const resultadoS3 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      total: z.number(),
      porPrioridade: z.array(
        z.object({
          prioridade,
          n: z.number(),
          pct: z.number().nullable(),
          /** K-592 L3c (ADR 0039): de 1 a 19 chamados no mês, o percentual no envelope com `n`; o `pct` segue null. */
          pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
        }),
      ),
      /** Pedido 121 (P-L6-3): chamados do mês sem P1 a P5; `n` + soma das prioridades = `total`. `pct` null com menos de 20 no mês (ADR 0039). Opcional: compatível. */
      semPrioridade: z
        .object({
          n: z.number(),
          pct: z.number().nullable(),
          pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
        })
        .optional(),
      /** P1 + P2 em %, null com menos de 20 chamados no mês. */
      p1p2Pct: z.number().nullable(),
      /** K-592 L3c: de 1 a 19 chamados no mês, o P1 + P2 em % com `n`; `p1p2Pct` segue null. */
      p1p2PctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
      /** `null` enquanto `prioridade_ajustada_manualmente` não vem da fonte (L9-a, ADR 0026): nunca zero falso. */
      ajustesManuais: z.number().nullable(),
    }),
  ),
  /** Pedido 105 (D2, A2): o S3 real também traz a nota `s7-nao-igual-vazio` (texto neutro do ajuste, comum ao S7). */
  notas: z.array(z.enum([...NOTA_SUSTENTACAO_IDS, 's7-nao-igual-vazio'])).optional(),
  /**
   * Janela inteira do período filtrado (chamados abertos entre `periodo.inicio` e `periodo.fim`), não a soma de
   * meses: o volume e a proporção de P1+P2 já calculados pela biblioteca (a tela não soma nem divide).
   * `p1p2` é k de n; o percentual só com n >= 20 (acréscimo compatível, plano da Sustentação no Operacional).
   */
  janela: z.object({ total: z.number(), p1p2: taxaSchema }),
})

export const resultadoS4 = z.object({
  ...comum,
  /** Sempre por prioridade (nunca agregado) e, dentro dela, por nível de resolução. */
  prioridades: z.array(
    z.object({
      prioridade,
      /** Chamados fechados da prioridade no período. */
      n: z.number(),
      niveis: z.array(
        z.object({
          nivel: z.enum(NIVEIS_RESOLUCAO),
          n: z.number(),
          /** % da prioridade; null com menos de 20 chamados na prioridade. */
          pct: z.number().nullable(),
          /** K-592 L3c (ADR 0039): de 1 a 19 chamados na prioridade, o percentual no envelope com `n`; o `pct` segue null. */
          pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
          /** Tempo na etapa de atendimento do nível (horas úteis); null para Fornecedor. Mínimo de 20 na célula prioridade x nível. */
          tempoEtapa: estatisticaSchema(percentisSchema).nullable(),
        }),
      ),
      /**
       * K-706 (pedido 118, P-S3-1 = 1a): chamados fechados da prioridade cuja etapa de atendimento não vira nível
       * (N1, N2, N3 ou Fornecedor); N1 + N2 + N3 + Fornecedor + `semNivel.n` = `n`. Acréscimo compatível: os níveis
       * publicados não mudam. Mesmo mínimo de 20 do percentual dos níveis.
       */
      semNivel: z
        .object({
          n: z.number(),
          pct: z.number().nullable(),
          pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
        })
        .optional(),
    }),
  ),
})

/** K-592 L3c (ADR 0039): `pct` segue null abaixo de 20; de 1 a 19 o percentual vem em `pctAmostraPequena` (n = base do percentual). */
const linhaMotivo = <T extends readonly [string, ...string[]]>(valores: T) =>
  z.object({
    motivo: z.enum(valores),
    n: z.number(),
    pct: z.number().nullable(),
    pctAmostraPequena: amostraPequenaSchema(z.number()).optional(),
  })
const distMotivo = <T extends readonly [string, ...string[]]>(valores: T) =>
  z.object({
    ...comum,
    motivos: z.array(linhaMotivo(valores)),
    evolucao: z.array(
      z.object({
        mes,
        emAndamento: z.boolean(),
        n: z.number(),
        motivos: z.array(linhaMotivo(valores)),
      }),
    ),
  })
/**
 * Pedido 105 (D2, P1 e P3 do dono): a faixa `Outro` (motivo preenchido sem par no domínio) entra em `motivos`, separada de `naoInformado` (campo
 * vazio). `foraDoFluxo` = chamados do período e dos filtros fora dos cinco fluxos do PROC, que não entram na métrica (0 quando a base não separa fluxo).
 */
const foraDoFluxo = z.number()
export const resultadoS5 = distMotivo(MOTIVOS_ESCALACAO_PUBLICADOS).extend({
  /** Escalados (N2, N3 ou fornecedor) sem motivo de escalação: "Não informado", nunca inferido. */
  naoInformado: z.number(),
  foraDoFluxo,
  notas: z.array(notaMotivosIdSchema).optional(),
})
export const resultadoS6 = distMotivo(MOTIVOS_ENCERRAMENTO_PUBLICADOS).extend({
  /** Chamados fechados sem motivo de encerramento ("Não informado"). */
  naoInformado: z.number(),
  taxaContorno: taxaSchema,
  foraDoFluxo,
})

const blocoS7 = z.object({
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      total: z.number(),
      ocorrencias: z.number(),
      pct: taxaSchema,
    }),
  ),
  totais: z.object({ total: z.number(), ocorrencias: z.number() }),
})
export const resultadoS7 = z.object({
  ...comum,
  /** S7: chamados distintos de todas as naturezas (decisão 15b), abertos ou encerrados no período, fora dos fluxos do PROC; não é a base de incidentes abertos. */
  foraDoFluxo,
  notas: z.array(notaMotivosIdSchema).optional(),
  ajusteDePrioridade: blocoS7.extend({ justificados: z.object({ k: z.number(), n: z.number() }) }),
  reclassificacaoDeTipo: blocoS7,
})

/* ---------- Espera invisível ---------- */
const medianas = z.object({
  cliente: z.number(),
  time: z.number(),
  indicePct: z.number(),
  acimaDe50: z.boolean(),
  /** K-705 L2 (critério `118:EI_SUST-tres-partes`): medianas por chamado das outras duas partes; só na SUST, abertas aos demais níveis. */
  filaInicial: z.number().optional(),
  espera: z.number().optional(),
})
const segmentoEI = z.object({
  /** id do tipo (FL1: demanda; FL3: projeto) ou da prioridade em minúsculas (SUST); null = nível sem segmentação (FL2). */
  chave: z.string().nullable(),
  rotulo: z.string().nullable(),
  /** Itens do segmento na janela de percentis. */
  n: z.number(),
  /** As duas visões ou nenhuma: se qualquer uma tiver < 20 itens do segmento, status = insuficiente. */
  estatistica: estatisticaSchema(medianas),
  serie: z.array(
    z.object({
      mes,
      n: z.number(),
      cliente: z.number().nullable(),
      time: z.number().nullable(),
      indicePct: z.number().nullable(),
      /** K-705 L2: fila inicial e espera fora do time do mês (só SUST); nulos abaixo de 20, como `cliente` e `time`. */
      filaInicial: z.number().nullable().optional(),
      espera: z.number().nullable().optional(),
      /** Decisão 11a (ADR 0039): com `n` de 1 a 19 as medianas do mês saem aqui, com `n`; os campos sem sufixo seguem `null`. */
      medianasAmostraPequena: amostraPequenaSchema(
        z.object({
          cliente: z.number(),
          time: z.number(),
          indicePct: z.number(),
          filaInicial: z.number().optional(),
          espera: z.number().optional(),
        }),
      ).optional(),
    }),
  ),
})
/** Tempo (horas úteis, soma) e chamados que passaram por um grupo de etapas da EI_SUST; contagem, não estatística. */
const parteEsperaSust = z.object({ chamados: z.number(), horasUteis: z.number() })
/**
 * Pedido 105 (E7.243): o que a EI_SUST deixou de fora ou classificou por suposição, na janela de percentis, para o cartão nunca mostrar
 * zero em silêncio. `filaInicial` conta como espera invisível (P-EI-3); `naoDecididas` ficam como tempo do time; `finais` ficam fora das
 * duas visões (P-EI-2); `semEtapas` são chamados fechados sem tempo por etapa, fora da estatística.
 * K-705 L2 (critério `118:EI_SUST-tres-partes`): `time` e `espera` completam as três partes (contagem e soma, nunca estatística) e
 * `semTempoDoTime` conta os chamados com tempo do time igual a 0 (explica o 0,01 h do achado N21).
 */
const composicaoEsperaSust = z.object({
  chamados: z.number(),
  semEtapas: z.number(),
  filaInicial: parteEsperaSust,
  time: parteEsperaSust.optional(),
  espera: parteEsperaSust.optional(),
  semTempoDoTime: z.number().optional(),
  finais: parteEsperaSust,
  naoDecididas: parteEsperaSust.extend({
    etapas: z.array(z.object({ etapa: z.string(), chamados: z.number(), horasUteis: z.number() })),
  }),
})
export const resultadoEI = z.object({
  ...comum,
  nivel: z.enum(['FL1', 'FL2', 'FL3', 'SUST']),
  fonte: z.enum(['BusinessMap', 'Acelerato']),
  granularidade: z.enum(['demanda', 'frente', 'projeto', 'chamado']),
  unidade: z.enum(['dias-uteis', 'horas-uteis']),
  janelaPercentis: janelaSchema,
  /** Eixo da segmentação: FL1 por tipo, FL3 'todos' (segmento único, Q-5), SUST por prioridade, FL2 sem segmentação (a frente não tem tipo). */
  segmentoPor: z.enum(['tipo', 'prioridade', 'todos']).nullable(),
  /** Nunca agregados: uma estatística e uma série por segmento (briefing 4.2). A UI mostra um por vez. */
  segmentos: z.array(segmentoEI),
  /** Só na SUST (Acelerato); ausente nos níveis do BusinessMap. */
  composicao: composicaoEsperaSust.optional(),
})

/* ---------- Visão geral ---------- */
export const alertaCodigo = z.enum([
  'O2_ACIMA_P95',
  'O1_WIP_ACIMA_LIMITE',
  'O12_VENCIDOS_INTERNOS',
  'O10_BACKLOG_180',
  'T2_ABAIXO_85',
  'T4_RAZAO_FORA',
  'T9_ESCOPO',
  'E2_ABAIXO_60',
  'E3_SEM_RESULTADO',
  'S2_ABAIXO_90',
  'S1_MEDIANA_ACIMA_ALVO',
])
const indicadorVG = z.object({
  /** A Visão geral nunca traz a PV1 (pesquisa é outra fonte e não gera alerta): fora do enum. */
  metrica: z.enum(METRICA_IDS).exclude(['PV1']),
  /** Código do indicador (métrica, ou métrica_subcorte como S2_P1). */
  codigo: z.string(),
  /** Valor principal; null quando insuficiente. */
  valor: z.number().nullable(),
  /** Segundo número (ex.: denominador "k de n"). */
  de: z.number().nullable(),
  base: z.object({ n: z.number(), unidade: z.string() }),
  status: z.enum(['dentro', 'fora', 'insuficiente', 'sem-meta']),
  /**
   * `unidade` (118 E6.653, D2 da UX): a base.unidade do próprio indicador, a unidade de `n`, para o texto "Amostra insuficiente (n de mínimo {unidade})".
   * Opcional: ausente, o texto usa o neutro "itens".
   */
  amostra: z
    .object({ n: z.number(), minimo: z.number(), unidade: z.string().optional() })
    .nullable(),
  /** L6 (ADR 0039): veredito com amostra pequena (O1, E2, S2_P1), com o `n`; `status` segue `insuficiente`. */
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
  /** K-686: O1 sem limite de WIP no recorte; `valor` fica nulo e o painel diz que não há limite, sem número. Ausente = há limite. */
  semLimite: z.literal(true).optional(),
  /** K-734: indicador só informativo (o número e de quando é): sem meta, sem alerta e fora do status do nível. Ausente = indicador com meta ou com regra própria. */
  informativo: z.literal(true).optional(),
  /** E6.722: só no E5 informativo. Frentes adicionadas depois do início nos projetos em andamento (T9), mostradas sempre ao lado da previsão (T1.7). Ausente = indicador sem previsão (ou back antigo). */
  adicionadasAposInicio: z.number().int().min(0).optional(),
  /** K-734: de quando é o número do indicador informativo (a janela do cálculo; retrato de hoje = início e fim iguais). */
  periodo: intervaloSchema.optional(),
})
const nivelVG = z.object({
  nivel: z.enum(['operacional', 'tatico', 'estrategico', 'sustentacao']),
  fonte: z.enum(['BusinessMap', 'Acelerato']),
  /**
   * K-493: o status do nível é calculado só sobre `indicadores` deste nível. O que ficou fora por falta de dado real
   * (`semDadoReal`, como o S1 sem escala projetada) não entra no cálculo: o nível pode sair `dentro` sem esse indicador.
   */
  status: z.enum(['atencao', 'dentro', 'insuficiente', 'sem-meta']),
  indicadores: z.array(indicadorVG),
})
export const resultadoVisaoGeral = z.object({
  dataCorte: iso,
  recortes: z.object({
    fluxo: intervaloSchema,
    estrategico: intervaloSchema,
    sustentacao: intervaloSchema,
  }),
  alertas: z.array(
    z.object({
      nivel: z.enum(['operacional', 'tatico', 'estrategico', 'sustentacao']),
      metrica: z.string(),
      ancora: z.string(),
      codigo: alertaCodigo,
      valor: z.number(),
      de: z.number().nullable(),
      /**
       * 118 E6.653 (D2 da UX): a base.unidade da métrica de origem, só quando `valor` e `de` contam essa mesma unidade (O1, O2, O10, O12, E3).
       * Ausente quando contam classes, prioridades ou projetos (T2, T4, T9, E2, S1, S2): o front usa o neutro "itens".
       */
      unidade: z.string().optional(),
      /** Pedido 113, 5a (K-663): `true` quando alguma classe contada em `valor`/`de` tem de 1 a 19 itens. Ausente = nenhuma. */
      amostraPequena: z.literal(true).optional(),
    }),
  ),
  niveis: z.array(nivelVG),
  /** 110 E2.321 (P-110-52): partes sem dado real na API real (nível ou espera invisível), com o motivo; ausente no mock. Nunca traz número.
   * K-493: o que está aqui não entra no `status` do nível (calculado só sobre `indicadores`); o S1 sem escala aparece com `parte: 'S1'`. */
  semDadoReal: z
    .array(
      z.object({
        parte: z.enum([
          'operacional',
          'tatico',
          'estrategico',
          'sustentacao',
          'S1',
          'FL1',
          'FL2',
          'FL3',
          'SUST',
        ]),
        motivo: z.string().min(1),
      }),
    )
    .optional(),
  esperaInvisivel: z.array(
    z.object({
      nivel: z.enum(['FL1', 'FL2', 'FL3', 'SUST']),
      fonte: z.enum(['BusinessMap', 'Acelerato']),
      unidade: z.enum(['dias-uteis', 'horas-uteis']),
      /** Um por tipo (FL1, FL3) ou prioridade (SUST); FL2 tem um segmento sem chave. */
      segmentos: z.array(
        z.object({
          chave: z.string().nullable(),
          rotulo: z.string().nullable(),
          estatistica: estatisticaSchema(medianas),
        }),
      ),
    }),
  ),
})

/* ---------- Métricas complementares (dados mockados; ver docs/architecture/features/metricas-complementares.md) ---------- */
const tamanho = z.enum([...TAMANHOS_REGUA, 'Sem tamanho'])

/** O5: eficiência de fluxo por tipo. Percentuais 0 a 100. Horas úteis. */
export const resultadoO5 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  tipos: z.array(
    z.object({
      tipo,
      n: z.number(),
      estatistica: estatisticaSchema(
        z.object({
          /** Mediana das razões por item. */
          medianaPct: z.number(),
          /** Razão agregada (soma de horas em execução ÷ soma do ciclo). */
          agregadaPct: z.number(),
          horasExecucao: z.number(),
          horasFila: z.number(),
          horasBloqueio: z.number(),
        }),
      ),
    }),
  ),
})

/** O6: previsibilidade (P85 ÷ P50 do cycle time) por prioridade nativa do BusinessMap. */
export const resultadoO6 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  semPrioridade,
  /** Alvo exibido: razão abaixo deste valor. */
  alvoMax: z.number(),
  classes: z.array(
    z.object({
      classe,
      n: z.number(),
      estatistica: estatisticaSchema(
        z.object({ p50: z.number(), p85: z.number(), razao: z.number() }),
      ),
      statusMeta: statusMetaSchema,
      statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
    }),
  ),
})

/** O8: tamanho das demandas (tempo em execução, dias úteis), nunca média isolada. */
export const resultadoO8 = z
  .object({
    ...comum,
    janelaPercentis: janelaSchema,
    tipos: z.array(
      z.object({
        tipo,
        n: z.number(),
        estatistica: estatisticaSchema(
          z.object({
            mediana: z.number(),
            media: z.number(),
            p85: z.number(),
            /** % dos itens da janela acima do P85 da janela anterior; null sem referência publicável. */
            acimaP85AnteriorPct: z.number().nullable(),
          }),
        ),
        /**
         * null = divisão por tamanho sem dado real (pedido 099, A4, Q-099-4): nenhum card tem `tamanho_declarado`; nunca lista vazia nem tudo em "Sem tamanho". O motivo vai em `motivoPorTamanho`.
         * Com dado (105, E7.102): as seis faixas da régua (PP, P, M, G, GG, XG) sempre, nessa ordem; faixa sem entregas vem com `n` 0 e `mediana` nula ("sem entregas neste tamanho"; nunca 0);
         * faixa com `n` de 1 a 19 também vem com `mediana` nula (insuficiente). "Sem tamanho" vem por último, só com `n` maior que 0.
         */
        porTamanho: z
          .array(
            z.object({
              tamanho,
              n: z.number(),
              mediana: z.number().nullable(),
              /** Decisão 11a (ADR 0039, L3a): com `n` de 1 a 19 a mediana sai aqui, com `n`; `mediana` segue `null`. */
              medianaAmostraPequena: amostraPequenaSchema(z.number()).optional(),
            }),
          )
          .nullable(),
      }),
    ),
    /** Motivo de `porTamanho` nulo; null quando a divisão por tamanho é publicada. */
    motivoPorTamanho: z.string().min(1).nullable(),
  })
  // Pedido 105 (L24 (a) do K-359): o motivo é obrigatório só quando NENHUM tipo publica `porTamanho`; com algum tipo publicando, os demais podem ter `porTamanho` nulo e motivo nulo.
  .superRefine((r, ctx) => {
    if (
      r.motivoPorTamanho === null &&
      r.tipos.length > 0 &&
      r.tipos.every((t) => t.porTamanho === null)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['motivoPorTamanho'],
        message: 'porTamanho nulo em todos os tipos exige motivoPorTamanho',
      })
    }
  })

/** O11: composição do backlog (retrato no fim de cada mês). */
export const resultadoO11 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      definicao: z.number(),
      prontos: z.number(),
      porTipo: z.array(z.object({ tipo, definicao: z.number(), prontos: z.number() })),
    }),
  ),
  /** Prontos no último retrato ÷ vazão semanal mediana; null sem vazão publicável. */
  semanasDeBacklogPronto: z.number().nullable(),
  /** Decisão 11a (ADR 0039, L3a): com 1 a 19 itens na vazão da janela (`n`) o valor sai aqui; `semanasDeBacklogPronto` segue `null`. */
  semanasDeBacklogProntoAmostraPequena: amostraPequenaSchema(z.number()).optional(),
})

/** O13: vazão de defeitos em produção. Sem alvo de volume. */
export const resultadoO13 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      defeitos: z.number(),
      vazaoTotal: z.number(),
      pct: taxaSchema,
    }),
  ),
})

const codigosCausaBug = CAUSAS_RAIZ_BUG.map((c) => c.codigo) as [
  (typeof CAUSAS_RAIZ_BUG)[number]['codigo'],
  ...(typeof CAUSAS_RAIZ_BUG)[number]['codigo'][],
]
const rotulosCausaBug = CAUSAS_RAIZ_BUG.map((c) => c.rotulo) as [
  (typeof CAUSAS_RAIZ_BUG)[number]['rotulo'],
  ...(typeof CAUSAS_RAIZ_BUG)[number]['rotulo'][],
]

const linhaCausaBug = z.object({
  causa: z.enum(codigosCausaBug),
  rotulo: z.enum(rotulosCausaBug),
  n: z.number().int().min(0),
  pct: z.number(),
})

/**
 * O27 (Operacional, fonte BusinessMap): causa raiz dos bugs fechados (concluídos ou descartados) na janela de 12 semanas. Uma coluna por tipo
 * (Bug interno e Defeito em produção), nunca uma soma dos dois. `n` = bugs fechados do tipo; `naoInformada` = sem causa ou com valor fora do
 * domínio (fica fora do denominador); `comCausa` = `n - naoInformada`. "Não é bug" e "Outros" são causa como as outras (D1): entram em `causas`
 * e em `comCausa`. `causas` = as 12 opções na ordem do campo (sem ordenar por tamanho, D4), com `n` e `pct` sobre `comCausa`; `null` abaixo de
 * 20 bugs com causa (D3), e então só os totais (`n`, `naoEBug`, `naoInformada`) são publicados. `porSistema` é `null` com o motivo até o campo
 * Sistema afetado existir no BusinessMap. Sem pessoa nem equipe como série; nenhum dado do Acelerato.
 */
export const resultadoO27 = z.object({
  ...comum,
  porTipo: z.array(
    z.object({
      tipo: z.enum(['Bug interno', 'Defeito em produção']),
      n: z.number().int().min(0),
      naoEBug: z.number().int().min(0),
      naoInformada: z.number().int().min(0),
      comCausa: z.number().int().min(0),
      causas: z.array(linhaCausaBug).nullable(),
      /** Pedido 113 (E18.45, ADR 0039, decisão 11a): de 1 a 19 bugs com causa, as mesmas linhas de `causas` (que segue `null`), com o `n`. Ausente com 0 ou com 20 ou mais. */
      causasAmostraPequena: amostraPequenaSchema(z.array(linhaCausaBug)).optional(),
    }),
  ),
  porSistema: z.null(),
  motivoPorSistema: z.string().min(1),
})

const linhaOrigem = z.object({
  nome: z.string(),
  entregues: z.number(),
  criados: z.number(),
  porTipo: z.array(z.object({ tipo, entregues: z.number() })),
})
const blocoOrigem = z.object({
  /** Vazio com menos de 20 demandas entregues com o campo preenchido (não publica o ranking). */
  itens: z.array(linhaOrigem),
  /** Demandas do período com o campo vazio: fora do ranking, contadas para o aviso de dado faltando. */
  semCampo: z.number().int().min(0),
  /** Decisão 11a (ADR 0039, L3a): com 1 a 19 demandas entregues com o campo (`n`) o ranking sai aqui; `itens` segue vazio. */
  itensAmostraPequena: amostraPequenaSchema(z.array(linhaOrigem)).optional(),
})
/**
 * O14: demandas agrupadas pela Origem da demanda (campo 49 do BusinessMap, as 6 opções com o rótulo do domínio; nunca por pessoa).
 * Pedido 110 (E2.398, decisão do dono): substitui `porArea` e `porSistema`. `semCampo` = demandas "sem origem informada" (nunca inferidas).
 */
export const resultadoO14 = z.object({
  ...comum,
  porOrigem: blocoOrigem,
})

/** O16: estoque e idade de bugs. */
export const resultadoO16 = z.object({
  ...comum,
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      entrada: z.number(),
      correcao: z.number(),
      estoqueFim: z.number(),
      /** Bugs com origem informada por entrega concluída no mês; null com menos de 20 entregas. */
      densidade: z.number().nullable(),
      /** Decisão 11a (ADR 0039, L3a): com 1 a 19 entregas no mês (`n`) a densidade sai aqui; `densidade` segue `null`. */
      densidadeAmostraPequena: amostraPequenaSchema(z.number()).optional(),
    }),
  ),
  abertosPorSeveridade: z.array(
    z.object({ severidade: z.enum([...SEVERIDADES, 'Sem severidade']), n: z.number() }),
  ),
  /** Os 10 mais antigos, só por id do card (sem pessoa). */
  maisAntigos: z.array(
    z.object({
      cardId: z.string(),
      tipo,
      severidade: z.enum([...SEVERIDADES, 'Sem severidade']),
      idadeDiasUteis: z.number(),
    }),
  ),
})

/**
 * O17 (Sustentação, fonte Acelerato): incidentes encerrados por causa raiz e por sistema.
 * Contagem, sem mínimo. Causa raiz: não é contada, é texto livre no Acelerato (ADR 0020; decisão do dono de 16/11, pedido 105, K-372).
 */
export const resultadoO17 = z.object({
  ...comum,
  /** false = a parte que depende de extensão (causa raiz) não é publicada, nunca 0%. */
  campoDisponivel: z.boolean(),
  /** null = causa raiz sem dado real (pedido 099, B' da Q-099-7): nunca lista vazia nem "Não informada" inflado; o motivo vai em `motivoCausaRaiz`. */
  porCausa: z
    .array(z.object({ causa: z.enum([...CAUSAS_RAIZ, 'Não informada']), n: z.number() }))
    .nullable(),
  /** Motivo de `porCausa` nulo; null quando a causa raiz é publicada. */
  motivoCausaRaiz: z.string().min(1).nullable(),
  /** Sistema nunca vazio (nem só espaços): incidente sem sistema não entra na lista (K-460; no O17 a natureza vem do prefixo da categoria, então não há campo à parte). */
  porSistema: z.array(z.object({ sistema: z.string().regex(/\S/), n: z.number() })),
  /** Incidentes encerrados sem sistema (categoria nula, vazia ou só espaços): só contagem, sem proporção; ausente quando não há. `soma(porSistema) + semSistema = base.n` (K-563, mesmo molde do S12). */
  semSistema: z.number().int().min(0).optional(),
})

const previsaoTermino = estatisticaSchema(
  z.object({
    periodos: percentisSchema,
    granularidade: z.enum(['dia', 'semana']),
    itens: z.number(),
    simulacoes: z.number(),
  }),
)
const previsaoItens = estatisticaSchema(
  z.object({
    itens: percentisSchema,
    granularidade: z.enum(['dia', 'semana']),
    periodos: z.number(),
    simulacoes: z.number(),
  }),
)
/** T6: previsão probabilística (Monte Carlo) por prioridade nativa do BusinessMap, só de stories. */
export const resultadoT6 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  semPrioridade,
  /** Entradas fixas desta resposta (itens a terminar; semanas disponíveis). */
  entradas: z.object({ itens: z.array(z.number()), semanas: z.array(z.number()) }),
  classes: z.array(
    z.object({
      classe,
      /** Itens entregues na janela (base da regra dos 20). */
      n: z.number(),
      termino: z.array(z.object({ itens: z.number(), previsao: previsaoTermino })),
      itens: z.array(z.object({ semanas: z.number(), previsao: previsaoItens })),
    }),
  ),
})

const sprintT8 = z.object({
  /** Id do card-template pai que representa a sprint no BusinessMap. */
  sprintId: z.string(),
  nome: z.string(),
  inicio: iso,
  fim: iso,
  emAndamento: z.boolean(),
  itens: z.number(),
  comprometidos: z.number(),
  entreguesDoComprometido: z.number(),
  carryOver: z.number(),
  /** Filhos ligados ao pai depois do início da sprint (entrada não planejada). */
  entradaNaoPlanejada: z.number(),
  entreguePct: taxaSchema,
  naoPlanejadoPct: taxaSchema,
})

/** T8: sprint (agregado; sem alvo de 100%). */
export const resultadoT8 = z.object({
  ...comum,
  sprints: z.array(sprintT8),
  agregado: z.object({ entreguePct: taxaSchema, naoPlanejadoPct: taxaSchema }),
  /** K-592 L4a: com 1 a 19 sprints no recorte (`n`, base real), as sprints e o agregado com o aviso; `sprints` segue vazia e `agregado` insuficiente. Ausentes com 20 ou mais. */
  sprintsAmostraPequena: amostraPequenaSchema(z.array(sprintT8)).optional(),
  agregadoAmostraPequena: amostraPequenaSchema(
    z.object({ entreguePct: taxaSchema, naoPlanejadoPct: taxaSchema }),
  ).optional(),
  /**
   * Pedido 105 (E7.499, D-T8 "A"): só com dado real. Sprints que ficam fora da conta, contadas à parte: `semDatas` = sem primeiro início ou sem primeira
   * conclusão de execução; `acimaDoTeto` = janela com mais de `tetoDiasUteis` dias úteis. Ausente = dado fictício (a sprint do mock tem sempre as duas datas).
   */
  foraDaConta: z
    .object({
      semDatas: z.number().int().min(0),
      acimaDoTeto: z.number().int().min(0),
      tetoDiasUteis: z.number().int().min(1),
    })
    .optional(),
  /**
   * Pedido 105 (E7.499): sprints que entram na conta no recorte (datas válidas, dentro do teto, com itens do filtro). Abaixo do mínimo da biblioteca (20) nenhuma
   * estatística é publicada: `sprints` vai vazia e `agregado` insuficiente. Ausente = dado fictício.
   */
  sprintsNoRecorte: z.number().int().min(0).optional(),
})

/**
 * T15: tamanho das sprints (pedido 105, E7.504). Duração em dias úteis (P50, P85, P95 e a média juntos, nunca a média sozinha), das sprints do recorte do filtro de equipe (com mais de um time ou nenhum, as sprints se
 * somam). Abaixo de 20 sprints no recorte a estatística vem `insuficiente` (só a contagem). `foraDaConta` é o mesmo do T8: sem as duas datas e acima do teto.
 */
export const resultadoT15 = z.object({
  ...comum,
  /** Sprints que entram na conta no recorte (a mesma janela do T8). */
  sprintsNoRecorte: z.number().int().min(0),
  estatistica: estatisticaSchema(percentisComMediaSchema),
  foraDaConta: z.object({
    semDatas: z.number().int().min(0),
    acimaDoTeto: z.number().int().min(0),
    tetoDiasUteis: z.number().int().min(1),
  }),
})

/** E4: projetos iniciados × concluídos por trimestre. */
export const resultadoE4 = z.object({
  ...comum,
  /** false = o campo de origem ainda não vem de fonte: nada é publicado, nunca 0%. Verdadeiro na base real (a natureza sai das fatias do T3 das filhas). */
  campoDisponivel: z.boolean(),
  trimestres: z.array(
    z.object({
      trimestre: z.string(),
      emAndamento: z.boolean(),
      iniciados: z.number(),
      concluidos: z.number(),
      emAbertoAcumulado: z.number(),
      /** Fração proporcional às entregas filhas concluídas (Q-13 C): um projeto pode contar 0,75 Evoluir e 0,25 Manter. */
      iniciadosPorNatureza: z.array(
        z.object({ natureza: z.enum(NATUREZAS_PROJETO), n: z.number() }),
      ),
      /** Projetos iniciados sem nenhuma entrega filha concluída (Q-13b): ficam fora de Evoluir e Manter e são contados à parte. Opcional (acréscimo compatível, FA-004); a biblioteca sempre o emite. */
      iniciadosSemEntregaConcluida: z.number().optional(),
    }),
  ),
})

/** E5: previsão de término de projetos pela vazão de frentes (Monte Carlo). */
export const resultadoE5 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  vazaoSemanal: z.object({
    n: z.number(),
    mediana: z.number().nullable(),
    /** K-592 L3b: mediana com 1 a 19 frentes concluídas (`n`); `mediana` segue null. Ausente com 20 ou mais. */
    medianaAmostraPequena: amostraPequenaSchema(z.number()).optional(),
  }),
  /** K-741 (P-118-D, 4a): previsão do portfólio (frentes restantes de todos os projetos em andamento, quando terminam). Opcional (acréscimo compatível); a biblioteca sempre o emite. */
  portfolio: z
    .object({
      projetosEmAndamento: z.number(),
      frentesRestantes: z.number(),
      /** Mostradas sempre ao lado da previsão (T9). */
      frentesAdicionadasAposInicio: z.number(),
      /** null = nenhuma frente restante. */
      previsao: previsaoTermino.nullable(),
    })
    .optional(),
  /** Obsoleto desde `criterio-2026-11-27-e5-portfolio` (K-741): a biblioteca emite sempre vazio; não há data por projeto. Fica no molde aditivo até o `/api/v2`. */
  projetos: z.array(
    z.object({
      projetoId: z.string(),
      projeto: z.string(),
      frentesRestantes: z.number(),
      /** Mostradas sempre ao lado da previsão (T9). */
      frentesAdicionadasAposInicio: z.number(),
      previsao: previsaoTermino,
    }),
  ),
})

/** S8: taxa de reabertura de incidentes (reabertura = campo `reincidente` com o ticket anterior). */
export const resultadoS8 = z.object({
  ...comum,
  /** false = o campo de origem ainda não vem de fonte (sem extensão): nada é publicado, nunca 0%. */
  campoDisponivel: z.boolean(),
  /** Cobertura do campo `reincidente`: n incidentes com o campo informado de N (nunca ausente = "não"). */
  cobertura: z.object({ n: z.number(), total: z.number() }),
  /** Incidentes do período sem resposta no campo (fora do denominador): total menos n; 0 sem extensão. Opcional (pedido 105, E7.237). */
  semResposta: z.number().int().min(0).optional(),
  metaMaxPct: z.number(),
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      /** Incidentes abertos no mês (K-940). Campo novo, aditivo em `/api/v1` (ADR 0007). */
      abertos: z.number(),
      /** OBSOLETO (sem a marca de descontinuado da linguagem, que quebra o lint do web até o front migrar): mesmo valor de `abertos`, mantido porque o front em 0.23.0 valida a resposta com o schema que exige este nome. Sai no `/api/v2` (remoção futura registrada no quadro). */
      encerrados: z.number(),
      /** Incidentes do mês com o campo `reincidente` informado: é o denominador da taxa do mês. */
      informados: z.number(),
      reabertos: z.number(),
      taxa: taxaSchema,
    }),
  ),
  total: taxaSchema,
  statusMeta: statusMetaSchema,
  statusMetaAmostraPequena: statusMetaAmostraPequenaSchema.optional(),
})

/** S9: tempo em pendência (horas úteis) por motivo e cumprimento da previsão de retorno. */
export const resultadoS9 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  porMotivo: z.array(
    z.object({
      motivo: z.string(),
      n: z.number(),
      estatistica: estatisticaSchema(percentisSchema),
    }),
  ),
  cumprimentoPrevisao: taxaSchema,
})

/** S10: fila de atribuição (horas úteis em "Aguardando atribuição"), por prioridade. */
export const resultadoS10 = z.object({
  ...comum,
  janelaPercentis: janelaSchema,
  prioridades: z.array(
    z.object({
      prioridade,
      n: z.number(),
      estatistica: estatisticaSchema(percentisSchema),
      histograma: z.array(faixaHistogramaSchema).nullable(),
      /** Decisão 11a (ADR 0039): com `n` de 1 a 19 as faixas saem aqui, com `n`; `histograma` segue `null`. */
      histogramaAmostraPequena: amostraPequenaSchema(z.array(faixaHistogramaSchema)).optional(),
      aceitosEm15min: taxaSchema,
    }),
  ),
})

/**
 * S11: avaliação de Problema em P1, P2 e encerrados por contorno. Pedido 105 (D6a, Decisão 18b do dono no pedido 099): no fluxo do PROC conta o
 * campo nativo "Avaliação de Problema"; nos fluxos antigo e intermediário, a passagem pela etapa "Causa Raiz" (vale o fluxo do chamado).
 */
export const resultadoS11 = z.object({
  ...comum,
  /** Pedido 105 (D6a): sempre true; a avaliação vem da base real. A parte sem fonte (a conversão) sai nula com o motivo, nunca 0%. */
  campoDisponivel: z.boolean(),
  escopo: taxaSchema,
  /** Os grupos se sobrepõem (um P1 pode ter contorno); o escopo conta cada chamado uma vez. */
  porGrupo: z.array(z.object({ grupo: z.enum(['P1', 'P2', 'Contorno']), taxa: taxaSchema })),
  /** Chamados do escopo sem fluxo ou com fluxo múltiplo: ficam fora do cálculo e são contados (P-S11-1 aberta ao dono). 0 quando a base não separa fluxo. */
  semFluxo: z.number().int().min(0),
  /**
   * Conversão em Registro de Problema pela decisão registrada no chamado (pedido 105, E7.101): "Aberto" no campo "Avaliação de Problema" ÷ avaliações
   * registradas, só nos fluxos do PROC; abaixo de 20 avaliações vem `insuficiente`, nunca um percentual. A anulabilidade fica por compatibilidade.
   */
  conversao: taxaSchema.nullable(),
  /** Motivo de `conversao` nula; null quando a conversão é publicada (inclusive `insuficiente`). */
  motivoConversao: z.string().min(1).nullable(),
  /** Avaliações dos fluxos antigo e intermediário (regra pela etapa, sem valor "Aberto"): ficam fora da conversão e são contadas aqui. */
  foraDaConversao: z.number().int().min(0).optional(),
})

/** S12: volume por sistema, reincidência por sistema e exceção de SLA. */
export const resultadoS12 = z.object({
  ...comum,
  /** false = o campo de origem ainda não vem de fonte (sem extensão): nada é publicado, nunca 0%. */
  campoDisponivel: z.boolean(),
  /** Cobertura do campo `reincidente` na janela de 12 semanas: n chamados com o campo informado de N (ausente nunca é "não"). */
  cobertura: z.object({ n: z.number(), total: z.number() }),
  parametros: z.object({ janelaSemanas: z.number() }),
  meses: z.array(
    z.object({
      mes,
      emAndamento: z.boolean(),
      total: z.number(),
      /** Sistema nunca vazio (nem só espaços): o chamado sem sistema vai em `semSistema` (K-460). */
      porSistema: z.array(z.object({ sistema: z.string().regex(/\S/), n: z.number() })),
      /** Chamados do mês sem sistema (categoria nula, vazia ou só espaços): só contagem, sem proporção; ausente quando não há. `soma(porSistema) + semSistema = total`. */
      semSistema: z.number().int().min(0).optional(),
    }),
  ),
  /** Janela de percentis (12 semanas): chamados e reincidentes (campo `reincidente` preenchido) por sistema. */
  reincidencia: z.array(
    z.object({
      sistema: z.string().regex(/\S/),
      chamados: z.number(),
      /** Chamados do sistema com o campo `reincidente` informado: denominador da proporção. */
      informados: z.number(),
      reincidentes: z.number(),
      proporcao: taxaSchema,
    }),
  ),
  /** Chamados da janela sem sistema, fora de `reincidencia` (K-460): só contagem, sem proporção; ausente quando não há. Com `reincidencia`, fecha com `cobertura`. */
  semSistemaJanela: z
    .object({
      chamados: z.number().int().min(0),
      informados: z.number().int().min(0),
      reincidentes: z.number().int().min(0),
    })
    .optional(),
  /** Pedido 099 (D9): null = o registro posterior de exceção de SLA não tem fonte (nunca 0%); vem com a nota `excecao-sla-s12-sem-fonte`. */
  excecaoSla: taxaSchema.nullable(),
  /** Notas da publicação sem dado (os textos vivem em `origem.ts`). */
  notas: z.array(notaS12IdSchema).optional(),
})

/* ---------- Pesquisa de percepção (PV1) ---------- */
/** Faixa da escala de 5 pontos (rótulos em `FAIXAS_ESCALA`). */
const faixaEscala = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])

/**
 * Bloco da pesquisa (consolidado, área ou ponto da tendência). O mínimo está no schema: com `n` abaixo dele
 * só existe `base-insuficiente` (sem faixas), então o payload não consegue carregar número que a regra proíbe.
 * Percentual só com n >= 20 (`taxaSchema`); de 5 a 19 vai só "k de n".
 */
function blocoPesquisa<M extends number>(minimo: M) {
  return z.discriminatedUnion('status', [
    z.strictObject({
      status: z.literal('base-insuficiente'),
      n: z
        .number()
        .int()
        .min(0)
        .max(minimo - 1),
      minimo: z.literal(minimo),
    }),
    z
      .strictObject({
        status: z.literal('publicado'),
        n: z.number().int().min(minimo),
        perguntas: z.array(
          z.strictObject({
            codigo: z.string(),
            faixas: z.array(z.strictObject({ faixa: faixaEscala, contagem: taxaSchema })),
          }),
        ),
      })
      .refine((b) => b.perguntas.every((p) => p.faixas.every((f) => f.contagem.n === b.n)), {
        message: 'taxa.n diferente do n do bloco',
      }),
  ])
}
const blocoConsolidado = blocoPesquisa(MINIMOS_PESQUISA.consolidado)
const blocoArea = blocoPesquisa(MINIMOS_PESQUISA.area)
/** Bloco do consolidado (mínimo 5). */
export const blocoPesquisaConsolidado = blocoConsolidado

const areaPublicada = z.strictObject({
  rotulo: z.string(),
  /** true = o grupo "Outras áreas" (áreas pequenas somadas). */
  outras: z.boolean(),
  bloco: blocoArea.options[1],
})

export const resultadoPV1 = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('sem-pesquisa'), fonte: z.literal('pesquisa') }),
  z
    .strictObject({
      status: z.literal('ok'),
      fonte: z.literal('pesquisa'),
      /** Trimestre vigente mais recente até a dataReferencia (`2026-T3`). */
      trimestre: trimestreSchema,
      /** Ordinal entre os trimestres carregados (1 = primeiro ciclo). */
      ciclo: z.number().int().min(1),
      questionario: z.strictObject({
        versaoId: z.string(),
        vigenteDesde: iso,
        perguntas: z.array(
          z.strictObject({ codigo: z.string(), ordem: z.number().int(), texto: z.string() }),
        ),
      }),
      /** Sem meta (decisão 26): "k de n convidados", percentual só com n >= 20. */
      participacao: z.strictObject({
        respondentes: z.number().int(),
        convidados: z.number().int(),
        taxa: taxaSchema,
      }),
      consolidado: blocoConsolidado,
      porArea: z.discriminatedUnion('status', [
        z.strictObject({
          status: z.literal('nao-publicado'),
          motivo: z.enum(['primeiro-ciclo', 'base-insuficiente']),
        }),
        z.strictObject({ status: z.literal('publicado'), areas: z.array(areaPublicada) }),
      ]),
      /** Até 4 trimestres vigentes, do mais antigo ao mais recente; cada ponto com o próprio mínimo. */
      tendencia: z
        .array(
          z.strictObject({
            trimestre: trimestreSchema,
            versaoId: z.string(),
            bloco: z.discriminatedUnion('status', [
              z.strictObject({
                status: z.literal('base-insuficiente'),
                n: z
                  .number()
                  .int()
                  .min(0)
                  .max(MINIMOS_PESQUISA.consolidado - 1),
                minimo: z.literal(MINIMOS_PESQUISA.consolidado),
              }),
              z.strictObject({
                status: z.literal('publicado'),
                n: z.number().int().min(MINIMOS_PESQUISA.consolidado),
                /** "Concordam" = faixas 4 e 5 somadas, por pergunta (U3, provisório). */
                concordam: z.array(z.strictObject({ codigo: z.string(), contagem: taxaSchema })),
              }),
            ]),
          }),
        )
        .max(4),
      /** Texto escrito pela coordenação para o ciclo vigente; exibido como texto puro. */
      oQueMudou: z
        .strictObject({ trimestre: trimestreSchema, texto: z.string().max(500) })
        .nullable(),
      criterios: criteriosSchema,
      base: baseAmostralSchema,
    })
    .refine(
      (r) => {
        if (r.porArea.status !== 'publicado') return true
        const a = r.porArea.areas
        // O primeiro "Outras" tem de ser o último item: isso também impede duas vezes.
        const iOutras = a.findIndex((x) => x.outras)
        if (iOutras !== -1 && iOutras !== a.length - 1) return false
        const nomes = a.filter((x) => !x.outras).map((x) => x.rotulo)
        const ordenados = [...nomes].sort((x, y) => x.localeCompare(y, 'pt-BR'))
        return nomes.every((n, i) => n === ordenados[i])
      },
      { message: 'áreas em ordem alfabética, com "Outras áreas" por último e uma só vez' },
    )
    .refine(
      (r) => {
        // A10: consolidado menos as áreas publicadas nunca pode revelar um grupo de 1 ou 2 respondentes.
        if (r.porArea.status !== 'publicado' || r.consolidado.status !== 'publicado') return true
        const resto = r.consolidado.n - r.porArea.areas.reduce((t, x) => t + x.bloco.n, 0)
        return resto < 1 || resto >= MINIMOS_PESQUISA.area
      },
      {
        message:
          'consolidado menos as áreas publicadas não pode dar 1 ou 2 (supressão complementar)',
      },
    ),
])

export const marcacoes = marcacaoCriterioSchema

/* ---------- Tendência mensal do Resumo do Operacional (ADR 0019) ---------- */
const mesCivil = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) // AAAA-MM
/** Pedido 077, L1a: a janela de 12 semanas do mês começa antes do histórico carregado (sem `.strict()`: A5). */
const janelaIncompletaTendencia = z.object({ historicoDesde: iso }).optional()
/** Pedido 077, L8a: o mês começa antes do histórico; o número fica no item, marcado, e só a tela o esconde (P-077-5). */
const contagemParcialTendencia = z.object({ historicoDesde: iso }).optional()
const SEM_ESTATISTICA = 'mês com janela incompleta não traz estatística'
/**
 * Um ponto por mês-calendário fechado, no máximo 6. Cada ponto é a métrica de origem calculada na data de
 * referência `fimDoMes` com a janela móvel de 12 semanas (nenhuma fórmula nova); as contagens são do mês.
 */
export const resultadoTendenciaFluxo = z.object({
  ...comum,
  meses: z.array(
    z
      .object({
        mes: mesCivil,
        fimDoMes: iso,
        janelaPercentis: janelaSchema,
        /** Igual a `O3.classes` no fim do mês: uma estatística por tipo, nunca entre tipos (sem pontos nem série). */
        p85PorTipo: z.array(
          z.object({
            tipo,
            n: z.number(),
            estatistica: estatisticaSchema(z.object({ p50: z.number(), p85: z.number() })),
          }),
        ),
        /** Itens de demanda concluídos no mês-calendário (data de conclusão), sempre publicado. */
        concluidos: z.number(),
        janelaIncompleta: janelaIncompletaTendencia,
        contagemParcial: contagemParcialTendencia,
      })
      .refine((m) => !m.janelaIncompleta || m.p85PorTipo.length === 0, {
        message: SEM_ESTATISTICA,
      }),
  ),
})

export const resultadoTendenciaSust = z.object({
  ...comum,
  meses: z.array(
    z
      .object({
        mes: mesCivil,
        fimDoMes: iso,
        janela: janelaSchema,
        /** Igual a `S2.prioridades` no fim do mês (12 semanas); prioridade com menos de 20 chamados vem insuficiente. */
        prioridades: prioridadesS2,
        /** Chamados abertos no mês-calendário (data de abertura, a base do S3), sempre publicado. */
        volume: z.number(),
        janelaIncompleta: janelaIncompletaTendencia,
        contagemParcial: contagemParcialTendencia,
      })
      .refine((m) => !m.janelaIncompleta || m.prioridades.length === 0, {
        message: SEM_ESTATISTICA,
      }),
  ),
  /** Pedido 077, L6a: ressalva do S2 na tendência de SLA (os textos vivem em `origem.ts`). */
  notas: z.array(notaSustentacaoIdSchema).optional(),
})
