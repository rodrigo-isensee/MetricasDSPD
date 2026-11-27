/**
 * Modelo analítico do BusinessMap (briefing 4.5) mais as extensões marcadas `// extensão`
 * (campos de 4.4 e necessidades do núcleo). Instantes em epoch ms; datas civis em AAAA-MM-DD.
 * `responsaveis` e `usuario` existem só por fidelidade ao 4.5: NENHUMA função da biblioteca
 * agrega, filtra ou devolve por pessoa.
 */
import type {
  ClasseServico,
  EtapaDeteccao,
  FaseDeteccao,
  Granularidade,
  NivelPrioridadeBM,
  MotivoBloqueioPublicado,
  OrigemDemanda,
  OrigemDemandaCampo49,
  ResponsabilidadeAtraso,
  TamanhoRegua,
  TipoCard,
  VersaoCriterio,
} from '@metricas-dspd/contratos'

export interface DimCard {
  card_id: string
  titulo: string // extensão (fictício; a UI mostra código e título)
  tipo: TipoCard
  /** Coluna legada (etiquetas); o painel não a lê mais desde o pedido 105 (E7.100): a separação é pela `prioridade`. */
  classe_servico: ClasseServico
  sistema: string
  area_solicitante: string
  fornecedor: string | null
  objetivo_estrategico: string | null
  card_pai: string | null
  criado_em: number
  comprometido_em: number | null
  iniciado_em: number | null
  /** Pedido 113, E18.51: primeira saída do backlog (marco `saiu_backlog_em` de `derivarMarcos`); null = nunca saiu ou sem referência. */
  saiu_backlog_em: number | null
  concluido_em: number | null
  arquivado_em: number | null
  motivo_descarte: string | null
  responsaveis: string[]
  tamanho_declarado: TamanhoRegua | null // 105 (E7.102): a faixa da régua do time do card, a partir do `size` nativo; nulo = sem tamanho
  // extensões 4.4 / necessidades do núcleo
  granularidade: Granularidade | null
  equipe: string
  quadro_id: string
  coluna_atual: string | null
  excluido_em: number | null
  eh_subtarefa: boolean
  data_acordada: number | null
  responsabilidade_atraso: ResponsabilidadeAtraso | null
  origem_demanda: OrigemDemanda | null
  /** Pedido 110 (E2.398): a opção do campo 49 inteira (as 6, "Demanda nova" inclusive) que o O14 agrupa; nula = sem origem informada ou valor fora do domínio, nunca inferida. */
  origem_campo49: OrigemDemandaCampo49 | null
  fase_deteccao: FaseDeteccao | null
  /** Pedido 113, K-623b: etapa da coluna do card da demanda na abertura do bug; ausente ou nula = sem etapa. Sempre da mesma fase de `fase_deteccao`. */
  etapa_deteccao?: EtapaDeteccao | null
  severidade: NivelPrioridadeBM | null
  /**
   * Pedido 105 (E7.100): prioridade nativa do BusinessMap (a mesma projeção da `severidade`, lida da coluna `dim_card.severidade`).
   * Nula = card sem prioridade: fica fora da separação por nível e é contado à parte, nunca Média por omissão. Estado atual do card.
   */
  prioridade: NivelPrioridadeBM | null
  origem_bug: string | null
  /** Causa raiz do bug (campo 48 do BusinessMap, código do domínio `CAUSAS_RAIZ_BUG`); `null` = não informada ou valor fora do domínio. Só o código, nunca a descrição de "Outros". */
  causa_raiz: string | null
  /** T1.7: frente criada depois do início da execução do projeto pai. */
  adicionado_apos_inicio_pai: boolean
}

export interface FatoTransicao {
  card_id: string
  coluna_origem: string | null
  coluna_destino: string
  tipo_coluna: 'fila' | 'execucao'
  usuario: string
  timestamp: number
  direcao: 'avanco' | 'retorno'
  /** Quadro em que a transição aconteceu (O21: o papel da coluna vale no quadro da volta, não no quadro atual do card). Ausente = quadro do card. */
  quadro_id?: string
}

export interface FatoBloqueio {
  card_id: string
  motivo: MotivoBloqueioPublicado
  coluna_em_que_bloqueou: string
  fornecedor: string | null
  inicio: number
  fim: number | null
  duracao_horas_uteis: number | null
}

/** Papel da coluna no fluxo (apoio ao cálculo dos marcos de 4.1). */
export type PapelColuna = 'backlog' | 'compromisso' | 'trabalho' | 'homologacao' | 'entrega'

export interface DimColuna {
  quadro_id: string
  coluna: string
  tipo_coluna: 'fila' | 'execucao'
  papel: PapelColuna
  ordem: number
  limite_wip: number | null
  /** Time do workflow da coluna (base real, tabela de times). Ausente na base semeada, onde o quadro é `quadro-<slug da equipe>`. */
  equipe?: string
}

export interface FichaResultado {
  card_id: string // iniciativa
  resultado_esperado: string
  declarado_antes_do_inicio: boolean
  unidade: string
  ganho_previsto: number
  ganho_medido: number | null
  medida: string
  data_declaracao: string
}

export interface AlocacaoAcordada {
  natureza: 'Sustentação' | 'Evolução' | 'Projetos' | 'Dívida técnica'
  pct: number
}

export interface SlePublicado {
  /** Nível da prioridade nativa do BusinessMap (E7.100). */
  classe: NivelPrioridadeBM
  dias_uteis: number | null // null = sem SLE publicado para a classe
  publicado_em: string
}

export interface ConfigBM {
  /** Limite de WIP do fluxo por equipe (nome da equipe). */
  limite_wip_fluxo: Record<string, number>
  /** Base real (H-12): o limite vem das colunas do quadro e 0 = sem limite (o WIP aparece sem aderência). Ausente = regra anterior. */
  limite_wip_por_coluna?: boolean
  /**
   * Decisões 12a e 20a (pedido 113): pessoas diferentes que lançaram horas em cards do time nas últimas 4 semanas, por nome de equipe. Só a contagem (nunca nomes).
   * Time sem limite no BusinessMap usa 2 itens por pessoa. Ausente ou time ausente = contagem desconhecida (sem limite definido para o time).
   */
  pessoas_por_time?: Record<string, number>
  /** K-737: piso de pessoas por time; `pessoas_por_time` já vem sem o time abaixo dele (que fica sem limite e com aviso, também o time ausente da contagem). */
  piso_pessoas_por_time?: number
  /** K-754: a view de horas veio vazia (coleta de horas parada). Time sem limite no BusinessMap fica sem informação: não conta como 0 pessoas e não recebe o aviso de piso. */
  horas_sem_fonte?: boolean
  /** Nulo = sem limite vigente na base (nunca 0). */
  limite_frentes: number | null
  sle: SlePublicado[]
  alocacao: AlocacaoAcordada[]
  objetivos: string[]
  criterios: VersaoCriterio[]
  equipes: { nome: string; sistemas: string[] }[]
  sistemas: string[]
  areas_internas: string[]
}

export interface BaseBM {
  cards: DimCard[]
  transicoes: FatoTransicao[]
  bloqueios: FatoBloqueio[]
  colunas: DimColuna[]
  fichas: FichaResultado[]
  config: ConfigBM
  /**
   * Setor de cada quadro (097, L10b): `nome` é o do dicionário versionado, já sem sobrenome. Ausente ou vazio = nenhum quadro tem
   * setor. O setor do card é o do quadro atual dele (C5: nenhum card mudou de quadro).
   */
  setores?: { quadro_id: string; nome: string }[]
}

/** Colunas padrão dos quadros. Fila começa com "Aguardando" ou "Pronto para" (4.2). */
export const COLUNAS_TIME = [
  { coluna: 'Aguardando priorização', tipo_coluna: 'fila', papel: 'backlog' },
  { coluna: 'Pronto para desenvolver', tipo_coluna: 'fila', papel: 'compromisso' },
  { coluna: 'Em desenvolvimento', tipo_coluna: 'execucao', papel: 'trabalho' },
  { coluna: 'Aguardando revisão', tipo_coluna: 'fila', papel: 'trabalho' },
  { coluna: 'Em revisão', tipo_coluna: 'execucao', papel: 'trabalho' },
  { coluna: 'Em teste', tipo_coluna: 'execucao', papel: 'trabalho' },
  { coluna: 'Aguardando homologação', tipo_coluna: 'fila', papel: 'trabalho' },
  { coluna: 'Em homologação', tipo_coluna: 'execucao', papel: 'homologacao' },
  { coluna: 'Entregue', tipo_coluna: 'execucao', papel: 'entrega' },
] as const satisfies readonly Omit<DimColuna, 'quadro_id' | 'ordem' | 'limite_wip'>[]

export const COLUNAS_COORDENACAO = [
  { coluna: 'Aguardando priorização', tipo_coluna: 'fila', papel: 'backlog' },
  { coluna: 'Pronto para iniciar', tipo_coluna: 'fila', papel: 'compromisso' },
  { coluna: 'Em execução', tipo_coluna: 'execucao', papel: 'trabalho' },
  { coluna: 'Entregue', tipo_coluna: 'execucao', papel: 'entrega' },
] as const satisfies readonly Omit<DimColuna, 'quadro_id' | 'ordem' | 'limite_wip'>[]

export const COLUNAS_GERENCIA = [
  { coluna: 'Pronto para iniciar', tipo_coluna: 'fila', papel: 'compromisso' },
  { coluna: 'Em execução', tipo_coluna: 'execucao', papel: 'trabalho' },
  { coluna: 'Entregue', tipo_coluna: 'execucao', papel: 'entrega' },
] as const satisfies readonly Omit<DimColuna, 'quadro_id' | 'ordem' | 'limite_wip'>[]
