import {
  MOTIVO_ALVOS_NAO_CARREGADOS,
  MOTIVO_CALCULO_NAO_DEFINIDO,
  MOTIVO_ESCALA_NAO_PROJETADA,
  MOTIVO_FLUXOS_PROC_NAO_CARREGADOS,
  MOTIVO_FONTE_REAL_NAO_DEFINIDA,
  MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
  MOTIVO_O22_AGUARDANDO_CARGA,
  MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
  MOTIVO_O26_HISTORICO_RESPONSAVEIS,
  MOTIVO_O27_AGUARDANDO_CARGA,
  MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
  MOTIVO_S11_CONVERSAO_SEM_DADO_REAL,
} from '@metricas-dspd/contratos'

/** Frase genérica: usada quando o motivo do servidor não está no mapa (nunca se repete texto técnico na tela). */
export const FRASE_SEM_DADO_GENERICA = 'Ainda não foi definido de onde vêm os dados desta parte.'

/**
 * Único lugar do mapa motivo -> frase em linguagem simples, sem jargão e sem número, usado em todo lugar que
 * mostra o motivo de "sem dado real" (K-508, K-515). Os motivos do contrato que já são frase de usuário entram
 * com o próprio texto; os técnicos ganham a frase. É um Map (não um objeto): motivo como `constructor` ou
 * `__proto__` não pode achar função herdada do protótipo.
 */
const FRASE_DO_MOTIVO: ReadonlyMap<string, string> = new Map([
  [MOTIVO_FONTE_REAL_NAO_DEFINIDA, FRASE_SEM_DADO_GENERICA],
  [MOTIVO_ALVOS_NAO_CARREGADOS, 'Os prazos combinados por prioridade ainda não foram carregados.'],
  [
    MOTIVO_ESCALA_NAO_PROJETADA,
    'A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base.',
  ],
  [MOTIVO_FLUXOS_PROC_NAO_CARREGADOS, 'Os fluxos de problema ainda não foram carregados.'],
  [MOTIVO_CALCULO_NAO_DEFINIDO, 'O cálculo desta métrica ainda não foi definido para o Acelerato.'],
  [
    MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
    'Aguardando a régua de tamanho aprovada: nenhum card tem tamanho pela régua do time.',
  ],
  [MOTIVO_O27_AGUARDANDO_CARGA, 'Aguardando a carga do campo Causa Raiz dos bugs do BusinessMap.'],
  [MOTIVO_O22_AGUARDANDO_CARGA, 'Aguardando a carga do histórico do primeiro toque dos cards.'],
  [
    MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
    'Aguardando o preenchimento do campo "Responsabilidade do Atraso" nos cards vencidos; a contagem começa em 16/11/2026.',
  ],
  [MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL, MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL],
  [MOTIVO_O26_HISTORICO_RESPONSAVEIS, MOTIVO_O26_HISTORICO_RESPONSAVEIS],
  [MOTIVO_S11_CONVERSAO_SEM_DADO_REAL, MOTIVO_S11_CONVERSAO_SEM_DADO_REAL],
])

export const fraseDoMotivo = (motivo: string): string =>
  FRASE_DO_MOTIVO.get(motivo) ?? FRASE_SEM_DADO_GENERICA
