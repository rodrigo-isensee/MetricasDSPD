import { z } from 'zod'

/**
 * Limite da amostra pequena (ADR 0039; briefing 4.2): abaixo disto (e a partir de `PISO_AMOSTRA`) a estatística aparece, sempre
 * com o aviso "amostra pequena" e quantos itens entraram. De 20 em diante é `ok`, sem aviso. O nome é mantido (renomear quebra o front fixado).
 */
export const MINIMO_AMOSTRA = 20

/**
 * Piso absoluto da amostra pequena (decisões 4a e 11a do dono, pedido 113): a estatística aparece a partir de 1 item.
 * Com 0 item não há estatística (sem valores não há percentil; taxa com n = 0 é divisão por zero).
 */
export const PISO_AMOSTRA = 1

export type Dominio = 'businessmap' | 'acelerato'

/**
 * Fonte de uma métrica. `pesquisa` (pesquisa trimestral de percepção) é a terceira fonte e fica FORA de
 * `Dominio` de propósito: `Dominio` tipa amostra, percentil e calibração, e a pesquisa não tem tempo nem
 * percentil. Assim o compilador impede qualquer mistura com BusinessMap ou Acelerato.
 */
export type FonteMetrica = Dominio | 'pesquisa'

/**
 * Mínimos de publicação da pesquisa de percepção (decisões 24 e 30; só mudam com nova versão de critério, T2.6).
 * `porAreaDesdeCiclo`: o recorte por área só é publicado a partir deste ciclo (o 1o ciclo é só consolidado).
 * Abaixo de `MINIMO_AMOSTRA` (20) vale a regra do percentual: só "k de n".
 */
export const MINIMOS_PESQUISA = { consolidado: 5, area: 3, porAreaDesdeCiclo: 2 } as const

/** Rótulos fixos da escala de 5 pontos da pesquisa (faixa 1 a 5). Trocar a escala exige nova versão do questionário. */
export const FAIXAS_ESCALA = [
  'Discordo totalmente',
  'Discordo',
  'Neutro',
  'Concordo',
  'Concordo totalmente',
] as const

/** Granularidade dos cards do BusinessMap. Frente = feature ou pacote (mesmo nível). */
export const GRANULARIDADES = ['story', 'frente', 'projeto'] as const
export type Granularidade = (typeof GRANULARIDADES)[number]

export const TIPOS_CARD = [
  'Incidente',
  'Requisição',
  'Melhoria',
  'Iniciativa',
  'Bug interno',
  'Defeito em produção',
  'Dívida técnica',
  'Habilitador',
] as const
/** Rótulos fixos (categorias que juntam tipos do BusinessMap, mais Incidente e Iniciativa do mock). */
export type TipoFixo = (typeof TIPOS_CARD)[number]
/**
 * Rótulo do tipo do card (`dim_card.tipo`): um dos fixos de `TIPOS_CARD` ou o nome real do tipo do BusinessMap (Item de trabalho, História...).
 * Pedido 113 (E13.20, decisões do dono de 2026-11-24): "Trabalho de produto" deixou de existir; esses tipos aparecem com o nome real.
 */
export type TipoCard = string

/** Tipos oferecidos no filtro do fluxo (Iniciativa é tipo de projeto, só no FL3; spec UX 2.1). */
export const TIPOS_FILTRO = [
  'Incidente',
  'Requisição',
  'Melhoria',
  'Bug interno',
  'Defeito em produção',
  'Dívida técnica',
  'Habilitador',
] as const satisfies readonly TipoFixo[]

/** Categorias do tipo de card (H-17, `ref_tipo_card.categoria`, migração 0018). */
export const CATEGORIAS_TIPO_CARD = [
  'bug_interno',
  'defeito_producao',
  'requisicao',
  'divida_tecnica',
  'melhoria',
  'habilitador',
  'produto',
] as const
export type CategoriaTipoCard = (typeof CATEGORIAS_TIPO_CARD)[number]

/**
 * Tabela fechada única categoria -> rótulo de `dim_card.tipo` (ADR 0024, ADR 0043). A categoria `produto` (tipo sem categoria especial) não tem rótulo
 * fixo: o rótulo é o nome real do tipo no BusinessMap (`rotuloDoTipo`).
 */
export const TIPO_DA_CATEGORIA: Record<Exclude<CategoriaTipoCard, 'produto'>, TipoFixo> = {
  bug_interno: 'Bug interno',
  defeito_producao: 'Defeito em produção',
  requisicao: 'Requisição',
  divida_tecnica: 'Dívida técnica',
  melhoria: 'Melhoria',
  habilitador: 'Habilitador',
}

/** Rótulo de `dim_card.tipo`: o fixo da categoria especial; na categoria `produto`, o nome real do tipo do BusinessMap (nunca "Trabalho de produto"). */
export function rotuloDoTipo(categoria: CategoriaTipoCard, nome: string): TipoCard {
  return categoria === 'produto' ? nome : TIPO_DA_CATEGORIA[categoria]
}

/** Pedido 105 (E7.3, decisão do dono de 2026-11-15 12:36): só estas quatro; Intangível deixou de ser classe. */
export const CLASSES_SERVICO = ['Urgente', 'Prioritário', 'Prazo fixo', 'Padrão'] as const
export type ClasseServico = (typeof CLASSES_SERVICO)[number]

/**
 * Pedido 105 (E7.100, decisões do dono de 2026-11-16): T1, T2, T4, T6, O6 e O24 separam pela prioridade nativa do BusinessMap, não pela
 * classe de serviço. Nome próprio: não confundir com `PRIORIDADES` (P1 a P5) do Acelerato; as duas fontes nunca se misturam. Card sem
 * prioridade fica fora da separação e é contado à parte (`semPrioridade`), nunca vira Média por omissão.
 */
export const NIVEIS_PRIORIDADE_BM = ['Crítica', 'Alta', 'Média', 'Baixa'] as const
export type NivelPrioridadeBM = (typeof NIVEIS_PRIORIDADE_BM)[number]

export const PRIORIDADES = ['P1', 'P2', 'P3', 'P4', 'P5'] as const
export type Prioridade = (typeof PRIORIDADES)[number]

export const EQUIPES_SUSTENTACAO = ['SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG'] as const
export type EquipeSustentacao = (typeof EQUIPES_SUSTENTACAO)[number]

export const FASES_DETECCAO = [
  'Desenvolvimento',
  'Revisão de código',
  'Teste interno',
  'Homologação do negócio',
  'Produção',
] as const
export type FaseDeteccao = (typeof FASES_DETECCAO)[number]

/**
 * Pedido 113, K-623b (decisões do dono de 2026-11-26 22:01 e de 2026-11-27 09:27 a 09:29): a etapa em que o bug foi achado é a coluna do
 * BusinessMap em que estava o card da demanda quando o bug foi aberto, agrupada nas etapas que os quadros separam. Camada abaixo da fase:
 * cada etapa pertence a uma fase só (`FASE_DA_ETAPA`) e as colunas de espera (aguardando e pronto) são etapas próprias (decisão 2.3).
 * Na ordem do processo. Etapa nova é mudança de contrato, com versão (ADR 0034); sem coluna nos quadros, a etapa sai do enum no review do L1.
 */
export const ETAPAS_DETECCAO = [
  'Desenvolvimento',
  'Desenvolvimento pronto',
  'Construção com IA',
  'Construção pronta',
  'Aguardando revisão',
  'Revisão de código',
  'Revisão pronta',
  'Aguardando teste',
  'Teste interno',
  'Teste pronto',
  'Teste da equipe da Unifique',
  'Aguardando deploy em homologação',
  'Deploy em homologação',
  'Deploy em homologação pronto',
  'Homologação do negócio',
  'Homologação pronta',
  'Aguardando GMUD',
  'Preparação da mudança (RDM e GMUD)',
  'Pré-release e beta',
  'Aguardando publicação',
  'Publicação',
  'Em produção',
] as const
export type EtapaDeteccao = (typeof ETAPAS_DETECCAO)[number]

/** A fase de cada etapa (refinamento da tabela de fases: nenhuma coluna troca de fase). */
export const FASE_DA_ETAPA: Record<EtapaDeteccao, FaseDeteccao> = {
  Desenvolvimento: 'Desenvolvimento',
  'Desenvolvimento pronto': 'Desenvolvimento',
  'Construção com IA': 'Desenvolvimento',
  'Construção pronta': 'Desenvolvimento',
  'Aguardando revisão': 'Revisão de código',
  'Revisão de código': 'Revisão de código',
  'Revisão pronta': 'Revisão de código',
  'Aguardando teste': 'Teste interno',
  'Teste interno': 'Teste interno',
  'Teste pronto': 'Teste interno',
  'Teste da equipe da Unifique': 'Teste interno',
  'Aguardando deploy em homologação': 'Homologação do negócio',
  'Deploy em homologação': 'Homologação do negócio',
  'Deploy em homologação pronto': 'Homologação do negócio',
  'Homologação do negócio': 'Homologação do negócio',
  'Homologação pronta': 'Homologação do negócio',
  'Aguardando GMUD': 'Produção',
  'Preparação da mudança (RDM e GMUD)': 'Produção',
  'Pré-release e beta': 'Produção',
  'Aguardando publicação': 'Produção',
  Publicação: 'Produção',
  'Em produção': 'Produção',
}

/** Atividade (o card está sendo trabalhado) ou espera (fila de entrada ou saída de uma atividade); o front distingue sem lista própria. */
export const TIPO_DA_ETAPA: Record<EtapaDeteccao, 'atividade' | 'espera'> = {
  Desenvolvimento: 'atividade',
  'Desenvolvimento pronto': 'espera',
  'Construção com IA': 'atividade',
  'Construção pronta': 'espera',
  'Aguardando revisão': 'espera',
  'Revisão de código': 'atividade',
  'Revisão pronta': 'espera',
  'Aguardando teste': 'espera',
  'Teste interno': 'atividade',
  'Teste pronto': 'espera',
  'Teste da equipe da Unifique': 'atividade',
  'Aguardando deploy em homologação': 'espera',
  'Deploy em homologação': 'atividade',
  'Deploy em homologação pronto': 'espera',
  'Homologação do negócio': 'atividade',
  'Homologação pronta': 'espera',
  'Aguardando GMUD': 'espera',
  'Preparação da mudança (RDM e GMUD)': 'atividade',
  'Pré-release e beta': 'atividade',
  'Aguardando publicação': 'espera',
  Publicação: 'atividade',
  'Em produção': 'atividade',
}

/** Pedido 105 (E7.102): as seis faixas de tamanho da régua de cada time, da menor para a maior; a ordem é a do O8 (decisão do dono, 16/11). */
export const TAMANHOS_REGUA = ['PP', 'P', 'M', 'G', 'GG', 'XG'] as const
export type TamanhoRegua = (typeof TAMANHOS_REGUA)[number]

/** Motivos habilitados no BusinessMap (decisão B do dono, 2026-11-16): no lugar dos 7 do briefing. Ids 5 e 8 (code review) ficam fora. */
export const MOTIVOS_BLOQUEIO = [
  'Aguardando ação interna do time',
  'Aguardando outro setor/equipe',
  'Bug identificado',
  'Parada por repriorização de atividade',
  'Aguardando publicação GMUD',
  'Dependências das Áreas - Unifique',
  'Dependências outro time Dev',
  'Dependência Externa',
  'Dependência do próprio time',
  'Não conformidade',
  'Aguardando fornecedor',
] as const
export type MotivoBloqueio = (typeof MOTIVOS_BLOQUEIO)[number]

/** Motivos de fornecedor (T10, decisão A do dono, 2026-11-16): lista única, nunca o texto repetido. */
export const MOTIVOS_FORNECEDOR = [
  'Aguardando fornecedor',
  'Dependência Externa',
] as const satisfies readonly MotivoBloqueio[]

/** Motivo sem mapa (id sem entrada ou nulo, P-075-3); texto exato da UX 075 §1. */
export const MOTIVO_NAO_CLASSIFICADO = 'não classificado' as const
export const MOTIVOS_BLOQUEIO_PUBLICADOS = [...MOTIVOS_BLOQUEIO, MOTIVO_NAO_CLASSIFICADO] as const
export type MotivoBloqueioPublicado = (typeof MOTIVOS_BLOQUEIO_PUBLICADOS)[number]

export const ORIGENS_DEMANDA = [
  'Erro em entrega anterior',
  'Configuração incorreta',
  'Falta de treinamento do usuário',
  'Informação não repassada',
  'Processo manual que deveria estar automatizado',
] as const
export type OrigemDemanda = (typeof ORIGENS_DEMANDA)[number]

/**
 * Pedido 110 (E2.398, decisão do dono): o O14 agrupa pela Origem da demanda (campo 49 do BusinessMap, dropdown com 6 opções, value_id 126 a 131).
 * `codigo` é o valor gravado em `dim_card.origem_demanda`; `rotulo` é o texto do domínio (`businessmap-dominio.json`) que o painel mostra.
 * Diferente de `ORIGENS_DEMANDA` (as 5 falhas do T5), aqui entram as 6 opções, "Demanda nova" inclusive.
 */
export const ORIGENS_DEMANDA_CAMPO49 = [
  { codigo: 'Erro em entrega anterior', rotulo: '1. Erro em entrega anterior' },
  { codigo: 'Configuração incorreta', rotulo: '2. Configuração incorreta' },
  { codigo: 'Falta de treinamento do usuário', rotulo: '3. Falta de treinamento do usuário' },
  { codigo: 'Informação não repassada', rotulo: '4. Informação não repassada' },
  {
    codigo: 'Processo manual que deveria estar automatizado',
    rotulo: '5. Processo manual que deveria estar automatizado',
  },
  { codigo: 'Demanda nova', rotulo: '6. Demanda nova' },
] as const
export type OrigemDemandaCampo49 = (typeof ORIGENS_DEMANDA_CAMPO49)[number]['codigo']

export const RESPONSABILIDADES_ATRASO = ['Interno', 'Solicitante', 'Terceiro'] as const
export type ResponsabilidadeAtraso = (typeof RESPONSABILIDADES_ATRASO)[number]

export const MOTIVOS_ESCALACAO = [
  'Sem conhecimento técnico no N1',
  'Sem solução ou contorno conhecido',
  'Risco de estouro de SLA',
  'Múltiplos sistemas ou dependências',
  'Necessidade de atuação especializada',
] as const
export type MotivoEscalacao = (typeof MOTIVOS_ESCALACAO)[number]

export const MOTIVOS_ENCERRAMENTO = [
  'Resolução definitiva',
  'Contorno aplicado',
  'Reclassificado, não é incidente',
  'Encerrado sem retorno',
  'Duplicado',
] as const
export type MotivoEncerramento = (typeof MOTIVOS_ENCERRAMENTO)[number]

/**
 * Pedido 105 (D2, P3 = A do dono): faixa própria do motivo preenchido que não tem par no domínio fechado (S5 e S6). Separada de
 * "Não informado" (campo vazio): vazio nunca vira Outro, e Outro nunca é inferido de vazio.
 */
export const MOTIVO_OUTRO = 'Outro'
export const MOTIVOS_ESCALACAO_PUBLICADOS = [...MOTIVOS_ESCALACAO, MOTIVO_OUTRO] as const
export const MOTIVOS_ENCERRAMENTO_PUBLICADOS = [...MOTIVOS_ENCERRAMENTO, MOTIVO_OUTRO] as const

/** Causa raiz de bug (O17). Valores PROVISÓRIOS do mock: lista fechada final é decisão do usuário (pendente). */
export const CAUSAS_RAIZ = [
  'Requisito',
  'Código',
  'Configuração',
  'Dados',
  'Ambiente',
  'Integração',
  'Teste insuficiente',
] as const
export type CausaRaiz = (typeof CAUSAS_RAIZ)[number]

/**
 * Causa raiz do bug do BusinessMap (O27; campo 48 "Causa Raiz", dropdown, coluna `dim_card.causa_raiz`). São os 12 códigos e rótulos
 * de `docs/architecture/fontes/businessmap-dominio.json`, na ordem do campo no BusinessMap (a ordem neutra do cartão, sem ranking).
 * Não é `CAUSAS_RAIZ`, que é o domínio provisório do O17 do Acelerato: os dois nunca se misturam. "Não é bug" e "Outros" contam como
 * causa; só a opção entra na base, a descrição de "Outros" nunca.
 */
export const CAUSAS_RAIZ_BUG = [
  { codigo: 'requisito_mal_definido', rotulo: 'Requisitos mal definidos' },
  { codigo: 'requisito_alterado', rotulo: 'Requisito alterado' },
  { codigo: 'erro_logica_codificacao', rotulo: 'Erro de lógica / codificação' },
  { codigo: 'falha_integracao', rotulo: 'Falha de integração' },
  { codigo: 'dados_massa_teste', rotulo: 'Dados / massa de teste' },
  { codigo: 'configuracao_ambiente', rotulo: 'Configuração de ambiente' },
  { codigo: 'efeito_colateral', rotulo: 'Efeito colateral' },
  { codigo: 'dependencia_externa', rotulo: 'Dependência externa' },
  { codigo: 'teste_insuficiente', rotulo: 'Teste insuficiente' },
  { codigo: 'layout_interface', rotulo: 'Layout / Interface' },
  { codigo: 'nao_e_bug', rotulo: 'Não é bug' },
  { codigo: 'outros', rotulo: 'Outros' },
] as const
export type CausaRaizBugCodigo = (typeof CAUSAS_RAIZ_BUG)[number]['codigo']
export type CausaRaizBugRotulo = (typeof CAUSAS_RAIZ_BUG)[number]['rotulo']
/** Código da causa "Não é bug" (conta na distribuição, D1 do dono de 16/11). */
export const CAUSA_RAIZ_BUG_NAO_E_BUG: CausaRaizBugCodigo = 'nao_e_bug'

/**
 * Pedido 105 (E7.496, T3 = A do dono, 2026-11-17): as quatro fatias do T3, pelo tipo do card (opção 1 da proposta). Produto = os tipos sem categoria especial
 * (Item de trabalho, História... com o nome real, desde o pedido 113); Habilitador = Enabler; Correção em produção = Defeito em produção; Saúde técnica e de processo =
 * Dívida técnica + Melhoria. Bug interno fica fora (retrabalho dentro de uma entrega). Lista única do T3, do E4 (derivação) e do E7 (K-603 = b, 2026-11-27).
 */
export const FATIAS_T3 = [
  'Produto',
  'Habilitador',
  'Correção em produção',
  'Saúde técnica e de processo',
] as const
export type FatiaT3 = (typeof FATIAS_T3)[number]

export const NATUREZAS_PROJETO = ['Manter', 'Evoluir'] as const
export type NaturezaProjeto = (typeof NATUREZAS_PROJETO)[number]

export const SEVERIDADES = ['Crítica', 'Alta', 'Média', 'Baixa'] as const
export type Severidade = (typeof SEVERIDADES)[number]

export const NIVEIS_RESOLUCAO = ['N1', 'N2', 'N3', 'Fornecedor'] as const
export type NivelResolucao = (typeof NIVEIS_RESOLUCAO)[number]

/** Identificadores de métrica do núcleo (mais o bloco "Bloqueados agora" e a Visão geral). */
export const METRICA_IDS = [
  'O1',
  'O2',
  'BLOQUEADOS',
  'O3',
  'O4',
  'O7',
  'O9',
  'O10',
  'O12',
  'O15',
  'O18',
  'O5',
  'O6',
  'O8',
  'O11',
  'O13',
  'O14',
  'O16',
  'O17',
  'O19',
  'O20',
  'O21',
  'O22',
  'O24',
  'O25',
  'O26',
  'O27',
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T7',
  'T9',
  'T6',
  'T8',
  'T10',
  'T11',
  'T12',
  'T13',
  'T14',
  'T15',
  'E1',
  'E2',
  'E3',
  'E4',
  'E5',
  'E6',
  'E7',
  'E8',
  'E9',
  'S1',
  'S2',
  'S3',
  'S4',
  'S5',
  'S6',
  'S7',
  'S8',
  'S9',
  'S10',
  'S11',
  'S12',
  'PV1',
  'EI_FL1',
  'EI_FL2',
  'EI_FL3',
  'EI_SUST',
  'VISAO_GERAL',
  'TENDENCIA_FLUXO',
  'TENDENCIA_SUST',
] as const
export type MetricaId = (typeof METRICA_IDS)[number]

/** Intervalo de datas civis (AAAA-MM-DD, fuso America/Sao_Paulo), inclusivo nas duas pontas. */
export const intervaloSchema = z.object({ inicio: z.string(), fim: z.string() })
export type Intervalo = z.infer<typeof intervaloSchema>

/**
 * Janela que acompanha um cálculo (`base.janela`, `estatistica.janela`, `previsao.janela`...): o intervalo e, quando o
 * cálculo vem de uma janela móvel, a especificação que a gerou (`unidade`/`quantidade`; a biblioteca sempre a emite).
 * Opcionais: acréscimo compatível, o consumidor que só usa o intervalo não muda (FA-004).
 */
export const janelaCalculoSchema = intervaloSchema.extend({
  unidade: z.enum(['semanas', 'meses']).optional(),
  quantidade: z.number().optional(),
})
export type JanelaCalculo = z.infer<typeof janelaCalculoSchema>

/** Janela móvel de percentis: intervalo + a especificação que a gerou. */
export const janelaSchema = intervaloSchema.extend({
  unidade: z.enum(['semanas', 'meses']),
  quantidade: z.number(),
})
export type Janela = z.infer<typeof janelaSchema>

/**
 * Parâmetro ÚNICO da janela móvel de percentis (briefing: 12 semanas). A biblioteca de cálculo
 * (`JANELA_POR_GRANULARIDADE`) e todo texto de janela da interface partem desta constante: nunca
 * se escreve "12 semanas" à mão.
 */
export const JANELA_PERCENTIS_PADRAO: Pick<Janela, 'unidade' | 'quantidade'> = {
  unidade: 'semanas',
  quantidade: 12,
}

export const periodoSchema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.enum(['4s', '12s', '6m', '12m']) }),
  z.object({ tipo: z.literal('custom'), de: z.string(), ate: z.string() }),
])
export type Periodo = z.infer<typeof periodoSchema>

export const marcacaoCriterioSchema = z.object({
  id: z.string(),
  data: z.string(),
  descricao: z.string(),
})
export type MarcacaoCriterio = z.infer<typeof marcacaoCriterioSchema>

export const statusMetaSchema = z.enum(['dentro', 'fora', 'sem-referencia'])
/** `sem-referencia`: não há como avaliar (amostra insuficiente ou meta não numérica). */
export type StatusMeta = z.infer<typeof statusMetaSchema>

/**
 * Irmão opcional `statusMetaAmostraPequena` (ADR 0039, L6; resposta 11a): com n de `PISO_AMOSTRA` a 19 o `statusMeta` continua
 * `sem-referencia` e o veredito que a regra de 20 em diante daria vem aqui, com o `n`; a interface o mostra sempre com o aviso.
 * Ausente com n >= 20, com n = 0 e onde o veredito não depende do tamanho da amostra.
 */
export const statusMetaAmostraPequenaSchema = amostraPequenaSchema(z.enum(['dentro', 'fora']))

/** Com n abaixo de `PISO_AMOSTRA` (0 item) não há estatística: `valor`/`pct` nesse caso é recusado (A1 do review do L1). */
export const SEM_VALOR_ABAIXO_DO_PISO = 'valor ou pct só com n a partir de PISO_AMOSTRA'

export const percentisSchema = z.object({ p50: z.number(), p85: z.number(), p95: z.number() })
export type Percentis = z.infer<typeof percentisSchema>

export const percentisComMediaSchema = percentisSchema.extend({ media: z.number() })
export type PercentisComMedia = z.infer<typeof percentisComMediaSchema>

/**
 * Estatística de distribuição (D8 da spec de UX; ADR 0039). `ok` (n >= 20) carrega `valor`. `insuficiente` (n <= 19) leva `valor`
 * OPCIONAL: presente = amostra pequena (n de `PISO_AMOSTRA` a 19), que a interface mostra sempre com o aviso e `n`; ausente =
 * "não calculado" (abaixo do piso), e a interface mostra "amostra insuficiente" como antes. Com n >= 20 o `insuficiente` é recusado.
 */
export function estatisticaSchema<T extends z.ZodType>(valor: T) {
  return z.discriminatedUnion('status', [
    z.object({
      status: z.literal('ok'),
      n: z.number().int().min(MINIMO_AMOSTRA),
      valor,
      janela: janelaCalculoSchema,
    }),
    z
      .object({
        status: z.literal('insuficiente'),
        n: z
          .number()
          .int()
          .max(MINIMO_AMOSTRA - 1),
        minimo: z.literal(MINIMO_AMOSTRA),
        valor: z.exactOptional(valor),
        janela: janelaCalculoSchema,
      })
      .refine((o) => o.valor === undefined || o.n >= PISO_AMOSTRA, SEM_VALOR_ABAIXO_DO_PISO),
  ])
}
export type Estatistica<T> =
  | { status: 'ok'; n: number; valor: T; janela: JanelaCalculo }
  | {
      status: 'insuficiente'
      n: number
      minimo: typeof MINIMO_AMOSTRA
      valor?: T
      janela: JanelaCalculo
    }

/**
 * Forma única do irmão `<campo>AmostraPequena` dos campos de corte próprio (`null` ou `0` hoje, que seguem como estão):
 * `n` de `PISO_AMOSTRA` a 19 e o `valor` calculado. Ausente = não calculado.
 */
export function amostraPequenaSchema<T extends z.ZodType>(valor: T) {
  return z.object({
    n: z
      .number()
      .int()
      .min(PISO_AMOSTRA)
      .max(MINIMO_AMOSTRA - 1),
    valor,
  })
}
export type AmostraPequena<T> = { n: number; valor: T }

/**
 * Taxa k de n. Abaixo de 20 itens "k de n" permanece e o `pct` é opcional: presente = amostra pequena (mostrar com o aviso e `n`).
 */
export const taxaSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    k: z.number(),
    n: z.number().int().min(MINIMO_AMOSTRA),
    pct: z.number(),
  }),
  z
    .object({
      status: z.literal('insuficiente'),
      k: z.number(),
      n: z
        .number()
        .int()
        .max(MINIMO_AMOSTRA - 1),
      minimo: z.literal(MINIMO_AMOSTRA),
      pct: z.exactOptional(z.number()),
    })
    .refine((o) => o.pct === undefined || o.n >= PISO_AMOSTRA, SEM_VALOR_ABAIXO_DO_PISO),
])
export type Taxa =
  | { status: 'ok'; k: number; n: number; pct: number }
  | { status: 'insuficiente'; k: number; n: number; minimo: typeof MINIMO_AMOSTRA; pct?: number }

/** Base amostral declarada em todo resultado ("Base: 87 itens · 12 semanas"). */
export const baseAmostralSchema = z.object({
  n: z.number(),
  unidade: z.string(),
  janela: janelaCalculoSchema.nullable(),
  /** Segunda base do cartão, quando há (ex.: itens concluídos usados como referência). */
  complemento: z.object({ n: z.number(), unidade: z.string() }).optional(),
})
export type BaseAmostral = z.infer<typeof baseAmostralSchema>

/** Mudanças de critério (T2.6): da série exibida e da janela de percentis. */
export const criteriosSchema = z.object({
  serie: z.array(marcacaoCriterioSchema),
  janela: z.array(marcacaoCriterioSchema),
})
export type CriteriosResultado = z.infer<typeof criteriosSchema>

export const faixaHistogramaSchema = z.object({
  rotulo: z.string(),
  min: z.number(),
  /** null = faixa aberta ("+20"). */
  max: z.number().nullable(),
  contagem: z.number(),
  /** Empilhamento (ex.: por tipo no O10). Ausente nos histogramas simples. */
  empilhado: z.array(z.object({ classe: z.string(), contagem: z.number() })).optional(),
})
export type FaixaHistograma = z.infer<typeof faixaHistogramaSchema>

export const versaoCriterioSchema = z.object({
  id: z.string(),
  data: z.string(),
  descricao: z.string(),
  afeta: z.array(z.enum(METRICA_IDS)),
})
export type VersaoCriterio = z.infer<typeof versaoCriterioSchema>
