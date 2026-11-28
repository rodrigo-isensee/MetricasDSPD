/**
 * Modelo do Acelerato (briefing 3.2 e 3.4). Nenhum tipo é compartilhado com o BusinessMap
 * além de primitivos e dos domínios fechados de `contracts/comum`.
 */
import type { NivelResolucao, Prioridade, VersaoCriterio } from '@metricas-dspd/contratos'
import { criarCalendario, type Turno } from '../core/calendario'

export type EtapaAcelerato =
  | 'Novo'
  | 'Em triagem'
  | 'Em diagnóstico'
  | 'Em atendimento N1'
  | 'Aguardando atribuição'
  | 'Em atendimento N2'
  | 'Em atendimento N3'
  | 'Pendente'
  | 'Aguardando validação'
  | 'Encerrado'
  | 'Arquivar'

export const MOTIVOS_PENDENCIA = [
  'Aguardando fornecedor',
  'Aguardando solicitante',
  'Aguardando área vinculada',
  'Aguardando janela de mudança',
] as const
export type MotivoPendencia = (typeof MOTIVOS_PENDENCIA)[number]

export interface Chamado {
  chamado_id: string
  organizacao: 'DSPD Sustentação'
  tipo_fila: 'DSPD - SSSC'
  equipe: string
  natureza: 'incidente' | 'requisicao' | null
  categoria_sistema: string
  excluido: boolean
  /**
   * K-708 (D-9, ADR 0023): `true` = chamado sem agente atribuído. Fica na base (S3, S4, S6 contam), mas o S2 e a tendência do S2 o deixam
   * fora do SLA e o S2 conta quantos ficaram de fora. Ausente = com agente (mock e base semeada).
   */
  sem_agente?: boolean
  status: 'Concluído' | 'Aberto'
  impacto: 'Alto' | 'Médio' | 'Baixo'
  urgencia: 'Alta' | 'Média' | 'Baixa'
  prioridade?: Prioridade
  /**
   * Pedido 105 (E7.238): `true` = prioridade escrita na escala P1 a P5 da matriz (`P<n> - ...`); `false` = outra escala (famílias DSPD-* e SSSC-*, com prazos
   * próprios, mapeadas para P pela D-12). Ausente = base sem a informação (mock e semeada): vale a escala P. Só o S1 lê.
   */
  escala_p?: boolean
  prioridade_ajustada_manualmente: boolean
  justificativa_ajuste: string | null
  /** Indicador derivado "justificativa preenchida", para quando o texto não está disponível (S7; o banco não guarda o texto). */
  justificativa_informada?: boolean
  aberto_em: number
  primeiro_atendimento_em: number | null
  restaurado_em: number | null
  data_finalizado: number | null
  status_sla_r: 'REALIZADO_NO_PRAZO' | 'REALIZADO_APOS_VENCIMENTO' | null
  /** Nome hipotético (P5): SLA do primeiro atendimento. */
  status_sla_pa: 'NO_PRAZO' | 'APOS_VENCIMENTO' | null
  /** Valor como a coleta o gravou (domínio do campo do Acelerato); o de-para para os motivos publicados é `motivos.ts` (D2, P2). */
  motivo_escalacao: string | null
  motivo_pendencia_atual: MotivoPendencia | null
  previsao_retorno: number | null
  /** Valor como a coleta o gravou; o de-para para os motivos publicados é `motivos.ts` (D2, P2). */
  motivo_encerramento: string | null
  /** Workflow único do chamado (D1, 1a); nulo = sem fluxo ou mais de um. Ausente na base semeada. */
  fluxo?: string | null
  /** Domínio real do campo "Avaliação de Problema" (D1, `cpe_avaliacao_problema`); preenchido = avaliado no fluxo do PROC (S11, Decisão 18b). */
  avaliacao_problema: 'Não aplicável e com justificativa' | 'Aberto' | null
  excecao_sla_registro_posterior: boolean
  incidente_critico_coordenado: boolean
  nivel_resolucao: NivelResolucao | null
}

export interface EtapaChamado {
  chamado_id: string
  etapa: EtapaAcelerato
  entrada: number
  saida: number | null
  motivo_pendencia: MotivoPendencia | null
}

/** Relógio em que o prazo é medido: `corrido` (24 h por dia, sem feriado) ou `util` (calendário de expediente). */
export type UnidadePrazo = 'corrido' | 'util'

/** Unidade em que o PROC escreve o prazo (K-314, Q-099-11): só exibição; o cálculo é sempre em horas. */
export type UnidadeExibicao = 'min' | 'h' | 'dia'

/**
 * Prazos da matriz de prioridade (PROC 30.000.010 v002), em horas, cada um com o relógio (Q-099-11) e a unidade de exibição (K-314). P1 = 15 min / 4 h.
 * Dia útil = 8,8 h (os prazos em dias úteis vêm já em horas). `exibir_*` nulo = vigência anterior ao K-314.
 */
export interface AlvoPrioridade {
  prioridade: Prioridade
  primeiro_atendimento_horas: number
  unidade_primeiro_atendimento: UnidadePrazo
  restauracao_horas: number
  unidade_restauracao: UnidadePrazo
  exibir_primeiro_atendimento: UnidadeExibicao | null
  exibir_restauracao: UnidadeExibicao | null
}

export interface ConfigAC {
  /**
   * Os cinco fluxos do PROC (D2, P1 = B do dono): S5, S6 e S7 só contam chamados deles. Ausente = a base não separa fluxo (mock e testes):
   * nenhum chamado fica de fora. Presente, chamado de outro fluxo, sem fluxo ou com fluxo múltiplo fica fora e vai para `foraDoFluxo`.
   */
  fluxos_proc?: readonly string[]
  /**
   * K-664 B3a: equipe (nome, como em `dim_chamado.equipe`) -> nome do setor, só de `dspd_ac`. Ausente = a base não tem mapa (mock e testes):
   * com `setor` no filtro o recorte é vazio; sem `setor` nada muda. Só recorte, nunca agrupamento.
   */
  setores_equipe?: readonly { equipe: string; setor: string }[]
  alvos: AlvoPrioridade[]
  criterios: VersaoCriterio[]
}

export interface BaseAC {
  chamados: Chamado[]
  etapas: EtapaChamado[]
  config: ConfigAC
}

/** Matriz Impacto x Urgência. */
export const MATRIZ_PRIORIDADE: Record<
  Chamado['impacto'],
  Record<Chamado['urgencia'], Prioridade>
> = {
  Alto: { Alta: 'P1', Média: 'P2', Baixa: 'P3' },
  Médio: { Alta: 'P2', Média: 'P3', Baixa: 'P4' },
  Baixo: { Alta: 'P3', Média: 'P4', Baixa: 'P5' },
}

/**
 * Expediente da Sustentação (Decisão 13 do dono, pedido 099, D3b): dia útil de 8 h 48 (528 min). A janela é a da Q-099-32, ainda com o dono
 * (recomendação A: 08:00-12:00 e 13:00-17:48). Se o dono escolher outra janela, trocar só `fimMin`/`inicioMin` aqui e `turnos` do calendário
 * `dspd-acelerato` em `docs/architecture/fontes/calendario.json` (o teste de paridade do servidor exige os dois iguais).
 */
export const TURNOS_SUSTENTACAO: readonly Turno[] = [
  { inicioMin: 8 * 60, fimMin: 12 * 60 },
  { inicioMin: 13 * 60, fimMin: 17 * 60 + 48 },
]
/** Calendário padrão da Sustentação (mock e padrão do servidor no domínio Acelerato quando a referência não tem calendário); o BusinessMap segue o `CALENDARIO_PADRAO`. */
export const CALENDARIO_SUSTENTACAO_PADRAO = criarCalendario({ turnos: TURNOS_SUSTENTACAO })

/** Dias úteis dos alvos do PROC em horas pelo dia útil de 8,8 h da Sustentação (Decisão 13). Unidades da Q-099-11: P1 (os dois prazos) e P2 (primeiro atendimento) em tempo corrido. */
export const ALVOS_PADRAO: AlvoPrioridade[] = [
  {
    prioridade: 'P1',
    primeiro_atendimento_horas: 0.25,
    unidade_primeiro_atendimento: 'corrido',
    restauracao_horas: 4,
    unidade_restauracao: 'corrido',
    exibir_primeiro_atendimento: 'min',
    exibir_restauracao: 'h',
  },
  {
    prioridade: 'P2',
    primeiro_atendimento_horas: 0.5,
    unidade_primeiro_atendimento: 'corrido',
    restauracao_horas: 8,
    unidade_restauracao: 'util',
    exibir_primeiro_atendimento: 'min',
    exibir_restauracao: 'h',
  },
  {
    prioridade: 'P3',
    primeiro_atendimento_horas: 2,
    unidade_primeiro_atendimento: 'util',
    restauracao_horas: 17.6,
    unidade_restauracao: 'util',
    exibir_primeiro_atendimento: 'h',
    exibir_restauracao: 'dia',
  },
  {
    prioridade: 'P4',
    primeiro_atendimento_horas: 4,
    unidade_primeiro_atendimento: 'util',
    restauracao_horas: 44,
    unidade_restauracao: 'util',
    exibir_primeiro_atendimento: 'h',
    exibir_restauracao: 'dia',
  },
  {
    prioridade: 'P5',
    primeiro_atendimento_horas: 8.8,
    unidade_primeiro_atendimento: 'util',
    restauracao_horas: 88,
    unidade_restauracao: 'util',
    exibir_primeiro_atendimento: 'dia',
    exibir_restauracao: 'dia',
  },
]

/** Predicado único de "justificado" (R6): campo preenchido e não vazio; texto só com espaços NÃO conta. Usado pela S7 e pelo seed/coletor. */
export const justificativaInformada = (texto: string | null): boolean =>
  texto !== null && texto.trim() !== ''
