import {
  MOTIVO_ALVOS_NAO_CARREGADOS,
  MOTIVO_CALCULO_NAO_DEFINIDO,
  MOTIVO_ESCALA_NAO_PROJETADA,
  MOTIVO_FLUXOS_PROC_NAO_CARREGADOS,
  MOTIVO_FONTE_REAL_NAO_DEFINIDA,
  MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
  MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
  MOTIVO_O22_AGUARDANDO_CARGA,
  MOTIVO_O26_HISTORICO_RESPONSAVEIS,
  MOTIVO_O27_AGUARDANDO_CARGA,
  MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
  MOTIVO_S11_CONVERSAO_SEM_DADO_REAL,
  O12_INICIO_RESPONSABILIDADE,
  O26_DATA_DADO_REAL,
  O26_INICIO_HISTORICO_PASSAGENS,
} from '@metricas-dspd/contratos'

/** Frase genérica: usada quando o motivo do servidor não está no mapa (nunca se repete texto técnico na tela). */
export const FRASE_SEM_DADO_GENERICA = 'Ainda não foi definido de onde vêm os dados desta parte.'

/** Data sempre em dd/mm/aaaa: aceita ISO (aaaa-mm-dd, com ou sem hora); data inválida (mês fora de 1 a 12, dia fora do mês) ou outro formato volta como veio. */
export const dataEmDiaMesAno = (data: string): string => {
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(data)
  if (!iso) return data
  const [, ano, mes, dia] = iso
  const diasDoMes = new Date(Date.UTC(Number(ano), Number(mes), 0)).getUTCDate()
  if (Number(mes) < 1 || Number(mes) > 12 || Number(dia) < 1 || Number(dia) > diasDoMes) return data
  return `${dia}/${mes}/${ano}`
}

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
    'Ainda não foi calculada a prioridade (P1 a P5) de cada chamado; por isso esta parte ainda não mostra dados.',
  ],
  [MOTIVO_FLUXOS_PROC_NAO_CARREGADOS, 'Os fluxos de problema ainda não foram carregados.'],
  [MOTIVO_CALCULO_NAO_DEFINIDO, 'O cálculo desta métrica ainda não foi definido para o Acelerato.'],
  [
    MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
    'Aguardando a régua de tamanho aprovada: nenhum card tem tamanho pela régua do time.',
  ],
  [MOTIVO_O27_AGUARDANDO_CARGA, 'Aguardando a carga do campo Causa Raiz dos bugs do BusinessMap.'],
  [
    MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL,
    `Ainda não há cards vencidos com o campo "Responsabilidade do Atraso" preenchido. Esta parte começa a ser contada em ${dataEmDiaMesAno(O12_INICIO_RESPONSABILIDADE)}.`,
  ],
  [
    MOTIVO_O22_AGUARDANDO_CARGA,
    'O histórico de quando cada card foi mexido pela primeira vez ainda não foi carregado. Esta parte aparece assim que ele chegar.',
  ],
  [MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL, MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL],
  [
    MOTIVO_O26_HISTORICO_RESPONSAVEIS,
    // K-549 F3b: texto aprovado da F3a para o estado antes da virada; as datas vêm das constantes do contrato.
    `Ainda sem dado real: o histórico de atendimento começou em ${dataEmDiaMesAno(O26_INICIO_HISTORICO_PASSAGENS)} e precisa de 12 semanas para a janela ficar completa. A métrica passa a mostrar dado real em ${dataEmDiaMesAno(O26_DATA_DADO_REAL)}.`,
  ],
  [MOTIVO_S11_CONVERSAO_SEM_DADO_REAL, MOTIVO_S11_CONVERSAO_SEM_DADO_REAL],
])

/** Mapa lido pelo teste que confere a cobertura de todo MOTIVO_ do contrato (K-628). */
export const MOTIVOS_COM_FRASE: ReadonlySet<string> = new Set(FRASE_DO_MOTIVO.keys())

export const fraseDoMotivo = (motivo: string): string =>
  FRASE_DO_MOTIVO.get(motivo) ?? FRASE_SEM_DADO_GENERICA
