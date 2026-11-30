import type { ResultadoVisaoGeral } from '@metricas-dspd/contratos'
import { contagemDaAmostra } from '@/components/ui/BadgeBase'
import { fmtInteiro, fmtPct, plural } from '@/lib/formatar'

export type Alerta = ResultadoVisaoGeral['alertas'][number]
export type Indicador = ResultadoVisaoGeral['niveis'][number]['indicadores'][number]
export type NivelId = Alerta['nivel']
export type SegmentoEI = ResultadoVisaoGeral['esperaInvisivel'][number]['segmentos'][number]

export const ROTA_DO_NIVEL: Record<NivelId, string> = {
  // O padrão de `/operacional` agora é o Resumo: os links da Visão geral levam a uma visão de detalhe (nunca ao Resumo).
  operacional: '/operacional?cadencia=diaria',
  tatico: '/tatico',
  estrategico: '/estrategico',
  sustentacao: '/operacional?cadencia=sustentacao',
}

export const NOME_DO_NIVEL: Record<NivelId, string> = {
  operacional: 'Operacional',
  tatico: 'Tático',
  estrategico: 'Estratégico',
  sustentacao: 'Sustentação',
}

/** Texto do link de cada cartão de nível (um só lugar: o cartão com dado e o sem dado real usam o mesmo). */
export const ROTULO_LINK_NIVEL: Record<NivelId, string> = {
  operacional: `Abrir ${NOME_DO_NIVEL.operacional}`,
  tatico: `Abrir ${NOME_DO_NIVEL.tatico}`,
  estrategico: `Abrir ${NOME_DO_NIVEL.estrategico}`,
  sustentacao: 'Abrir Operacional · Sustentação',
}

const kde = (v: number, d: number | null) =>
  d === null ? fmtInteiro(v) : `${fmtInteiro(v)} de ${fmtInteiro(d)}`

/** Texto de cada alerta (o DTO traz só o código e os números; o texto é do painel). */
export function textoAlerta(a: Alerta): string {
  switch (a.codigo) {
    case 'O2_ACIMA_P95':
      return `${kde(a.valor, a.de)} itens acima do P95 de idade`
    case 'O1_WIP_ACIMA_LIMITE':
      return `Trabalho em progresso dentro do limite em só ${kde(a.valor, a.de)} dias úteis (meta: 90% dos dias úteis)`
    case 'O12_VENCIDOS_INTERNOS':
      return `${fmtInteiro(a.valor)} itens vencidos por causa interna`
    case 'O10_BACKLOG_180':
      return `${fmtInteiro(a.valor)} itens do backlog com mais de 180 dias`
    case 'T2_ABAIXO_85':
      return `Aderência ao prazo combinado (SLE) abaixo de 85% em ${kde(a.valor, a.de)} prioridades`
    case 'T4_RAZAO_FORA':
      return `Razão chegada/vazão fora de 0,9 a 1,0 em ${kde(a.valor, a.de)} prioridades`
    case 'T9_ESCOPO':
      return `${kde(a.valor, a.de)} projetos com frentes adicionadas depois do início`
    case 'E2_ABAIXO_60':
      return `Evolução vinculada a objetivo em ${fmtPct(a.valor, 0)} (meta: 60% ou mais)`
    case 'E3_SEM_RESULTADO':
      return `${kde(a.valor, a.de)} iniciativas sem resultado declarado`
    case 'S2_ABAIXO_90':
      return `Aderência ao SLA abaixo de 90% em ${kde(a.valor, a.de)} prioridades`
    case 'S1_MEDIANA_ACIMA_ALVO':
      return `Mediana acima do alvo em ${kde(a.valor, a.de)} prioridades`
  }
}

/** Termo da fonte única citado na frase do alerta (dica ao lado, CA-11). */
export function termoAlerta(a: Alerta): string | undefined {
  return a.codigo === 'O2_ACIMA_P95' ? 'acima-p95' : undefined
}

/** Termo da fonte única citado na frase do indicador (dica ao lado, CA-11). */
export function termoIndicador(i: Indicador): string | undefined {
  return i.status !== 'insuficiente' && i.codigo === 'O2' ? 'acima-p95' : undefined
}

/**
 * Frase de um indicador do cartão de nível. Decisão 11a: com amostra pequena e valor do servidor, o número aparece junto
 * de "amostra pequena" e do n; sem valor, só o aviso e o n.
 */
export function textoIndicador(i: Indicador): string {
  // K-734: informativo sem número publicável (amostra pequena) diz só isso; nunca um 0 inventado.
  if (i.informativo === true && (i.status === 'insuficiente' || i.valor === null))
    return `${ROTULO_INFORMATIVO[i.codigo] ?? i.codigo}: Amostra insuficiente`
  // K-686: sem limite de WIP no recorte não há aderência a medir; nunca um 0% inventado.
  if (i.codigo === 'O1' && i.semLimite === true)
    return 'Sem limite de trabalho em progresso definido neste recorte (O1)'
  if (i.status !== 'insuficiente') return fraseIndicador(i)
  const n = i.amostra?.n ?? i.base.n
  const aviso = `amostra pequena: ${contagemDaAmostra(n, i.base.unidade)}`
  if (i.valor === null)
    return i.amostra
      ? `Amostra pequena: ${contagemDaAmostra(i.amostra.n, i.base.unidade)}`
      : 'Amostra pequena'
  return `${fraseIndicador(i)} · ${aviso}`
}

/** K-734: nome por extenso dos indicadores só informativos do Estratégico (o código fica como complemento). */
const ROTULO_INFORMATIVO: Record<string, string> = {
  E4: 'Entregas de projeto',
  E9: 'Projetos aguardando início',
  E5: 'Previsão do portfólio',
  E1: 'Tempo de projeto',
}

/**
 * E5 (P-118-D, CA-19): previsão do portfólio, nunca data por projeto. O campo adicionadasAposInicio é o discriminador:
 * sem ele o back é o antigo e `valor` ainda é a mediana da vazão, que não pode aparecer com o nome de previsão.
 */
function fraseE5(i: Indicador, v: number): string {
  if (i.adicionadasAposInicio === undefined) return 'Previsão do portfólio: veja o cartão (E5)'
  if ((i.de ?? 0) === 0) return 'Previsão do portfólio: nenhuma frente restante (E5)'
  const restantes = i.de ?? 0
  const semanas = Math.ceil(v)
  const adicionadas = i.adicionadasAposInicio
  const frentes = `${fmtInteiro(restantes)} ${plural(restantes, 'frente restante termina', 'frentes restantes terminam')}`
  const quantas =
    adicionadas === 0
      ? 'nenhuma adicionada'
      : `${fmtInteiro(adicionadas)} ${plural(adicionadas, 'adicionada', 'adicionadas')}`
  return `Previsão do portfólio: ${frentes} em até ${fmtInteiro(semanas)} ${plural(semanas, 'semana', 'semanas')} (P85) · ${quantas} depois do início (E5)`
}

function fraseIndicador(i: Indicador): string {
  const v = i.valor ?? 0
  switch (i.codigo) {
    case 'O2':
      return `${kde(v, i.de)} acima do P95 de idade (O2)`
    case 'O1':
      return `Trabalho em progresso dentro do limite em ${fmtPct(v, 0)} dos dias úteis (O1)`
    case 'BLOQUEADOS':
      return `${fmtInteiro(v)} bloqueados agora`
    case 'T2':
      return `${kde(v, i.de)} prioridades com aderência abaixo de 85% (T2)`
    case 'T4':
      return `${kde(v, i.de)} prioridades fora de 0,9 a 1,0 (T4)`
    case 'T9':
      return `${kde(v, i.de)} projetos com frentes adicionadas depois do início (T9)`
    case 'E3':
      return `${kde(v, i.de)} iniciativas sem resultado declarado (E3)`
    case 'E2':
      return `Evolução vinculada a objetivo: ${fmtPct(v, 0)} (E2)`
    case 'S2':
      return `${kde(v, i.de)} prioridades abaixo de 90% (S2)`
    case 'S1':
      return `${kde(v, i.de)} prioridades com mediana acima do alvo (S1)`
    case 'E4':
      return `Entregas de projeto: ${fmtInteiro(v)} projetos concluídos (E4)`
    case 'E9':
      return `Projetos aguardando início: ${fmtInteiro(v)} (E9)`
    case 'E5':
      return fraseE5(i, v)
    case 'E1':
      return `Tempo de projeto: mediana de ${fmtInteiro(v)} dias úteis (E1)`
    case 'S2_P1':
      return `P1: ${fmtPct(v, 0)} das restaurações no prazo (S2)`
    default:
      return `${fmtInteiro(v)} (${i.codigo})`
  }
}

export interface ResumoEI {
  /** Segmento nomeado de maior índice com amostra suficiente (Q1); null = nenhum. */
  escolhido: {
    rotulo: string | null
    /** Chave da aba do segmento no cartão de destino (`ei_<nível>`); null sem segmento nomeado. */
    chave: string | null
    est: Extract<SegmentoEI['estatistica'], { status: 'ok' }>
  } | null
  /** Sem segmento publicável: o de maior n, só para dizer o quanto falta (nunca número misturado). */
  maiorInsuficiente: { rotulo: string | null; chave: string | null; n: number } | null
}

/**
 * Q1 (spec rev. 3): cada nível mostra UM segmento nomeado, o de maior índice entre os com n >= 20
 * nas duas visões. Nunca mediana ou índice de tipos misturados. Empate: o primeiro da lista.
 */
export function resumirEspera(segmentos: readonly SegmentoEI[]): ResumoEI {
  let escolhido: ResumoEI['escolhido'] = null
  let maior: ResumoEI['maiorInsuficiente'] = null
  // Segmento único (FL3, "Todos os projetos"): não há o que nomear nem aba no cartão de destino (K-469); o resumo só cita segmento quando há mais de um.
  const nomear = segmentos.length > 1
  for (const s of segmentos) {
    const e = s.estatistica
    if (e.status === 'ok') {
      if (!escolhido || e.valor.indicePct > escolhido.est.valor.indicePct)
        escolhido = {
          rotulo: nomear ? s.rotulo : null,
          chave: nomear ? s.chave : null,
          est: e,
        }
    } else if (!maior || e.n > maior.n)
      maior = { rotulo: nomear ? s.rotulo : null, chave: nomear ? s.chave : null, n: e.n }
  }
  return { escolhido, maiorInsuficiente: escolhido ? null : maior }
}
