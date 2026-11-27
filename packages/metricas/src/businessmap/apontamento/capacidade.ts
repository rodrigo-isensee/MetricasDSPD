import type { PessoaRef, RespostaApontamento } from '@metricas-dspd/contratos'
import {
  diaDeIso,
  diasUteisNoIntervalo,
  isoDeDia,
  mesDeDia,
  primeiroDiaDoMes,
  ultimoDiaDoMes,
  type Calendario,
} from '../../core/calendario'
import { PARAMETROS_CAPACIDADE_APONTAMENTO } from '../../core/criterios'
import { ordenarNeutro } from '../../core/ordenar'
import { agrupar, doTime, numeroDe, pctComPiso, SEGUNDOS_POR_HORA, somaSegundos } from './comum'
import type { LinhaApontamento } from './tipos'

type Capacidade = RespostaApontamento['capacidade']

/** Utilização = realizado ÷ capacidade, sem teto (pode passar de 100%), com o piso de 20 apontamentos (o3). */
export const utilizacao = (
  realizadoSegundos: number,
  capacidadeSegundos: number,
  apontamentos: number,
) => pctComPiso(realizadoSegundos, capacidadeSegundos, apontamentos)

export const horasPorDiaSegundos = (cal: Calendario): number =>
  Math.round(cal.horasPorDia * SEGUNDOS_POR_HORA)

/**
 * Capacidade dos dias úteis de [inicioDia, fimDia] (46c): 31.680 s por dia útil a partir da data da versão de critério
 * da capacidade, a jornada do calendário antes dela. Devolve a contagem e os segundos juntos.
 */
export function capacidadeDosDiasUteis(
  inicioDia: number,
  fimDia: number,
  cal: Calendario,
): { dias: number; segundos: number } {
  const corte = diaDeIso(PARAMETROS_CAPACIDADE_APONTAMENTO.vigenteDesde)
  const antes = diasUteisNoIntervalo(inicioDia, Math.min(fimDia, corte - 1), cal).length
  const depois = diasUteisNoIntervalo(Math.max(inicioDia, corte), fimDia, cal).length
  return {
    dias: antes + depois,
    segundos:
      antes * horasPorDiaSegundos(cal) + depois * PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos,
  }
}

/** Jornada em segundos que a capacidade usa no dia (a da versão vigente nele). */
export const jornadaDaCapacidadeNoDia = (iso: string, cal: Calendario): number =>
  iso >= PARAMETROS_CAPACIDADE_APONTAMENTO.vigenteDesde
    ? PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos
    : horasPorDiaSegundos(cal)

/** Intervalo da pessoa do time (sem `outra-area`): do primeiro ao último apontamento do recorte (regra da especificação, Q-A4). */
function intervalos(
  linhas: readonly LinhaApontamento[],
): Map<PessoaRef, { inicio: string; fim: string; ls: LinhaApontamento[] }> {
  const out = new Map<PessoaRef, { inicio: string; fim: string; ls: LinhaApontamento[] }>()
  for (const [ref, ls] of agrupar(doTime(linhas), (l) => l.pessoaRef)) {
    // datas ISO: a ordem de texto é a cronológica
    const inicio = ls.reduce((m, l) => (l.data < m ? l.data : m), (ls[0] as LinhaApontamento).data)
    const fim = ls.reduce((m, l) => (l.data > m ? l.data : m), (ls[0] as LinhaApontamento).data)
    out.set(ref, { inicio, fim, ls })
  }
  return out
}

/**
 * Capacidade por pessoa: dias úteis do intervalo da pessoa (com feriados do calendário, C-10) x jornada da versão de critério da capacidade (46c).
 * Pessoa cujo intervalo não tem dia útil (só apontou em fim de semana ou feriado) fica de fora: a utilização dela não
 * é definida. Ordem por `pessoaRef`; o chamador aplica a ordem neutra (o1).
 */
export function capacidadePessoa(
  linhas: readonly LinhaApontamento[],
  cal: Calendario,
): Capacidade['porPessoa'] {
  const itens: Capacidade['porPessoa'] = []
  for (const [pessoaRef, { inicio, fim, ls }] of intervalos(linhas)) {
    const { dias: diasUteis, segundos: capacidadeSegundos } = capacidadeDosDiasUteis(
      diaDeIso(inicio),
      diaDeIso(fim),
      cal,
    )
    if (diasUteis === 0) continue
    const realizadoSegundos = somaSegundos(ls)
    itens.push({
      pessoaRef,
      inicio,
      fim,
      diasUteis,
      capacidadeSegundos,
      realizadoSegundos,
      apontamentos: ls.length,
      utilizacao: utilizacao(realizadoSegundos, capacidadeSegundos, ls.length),
    })
  }
  return ordenarNeutro(itens, (i) => [numeroDe(i.pessoaRef)])
}

/**
 * Capacidade mensal (C-8, Q-A9): soma, por pessoa, dos dias úteis do mês dentro do intervalo dela. O período corta na
 * última coleta bem-sucedida (C-7), e esse mês sai com `parcialAte`. Mês sem dia útil de pessoa ativa fica de fora.
 */
export function capacidadeMensal(
  linhas: readonly LinhaApontamento[],
  cal: Calendario,
  periodo: { de: string; ate: string },
  ultimaColetaOk: string | null,
): Capacidade['mensal'] {
  const cortado = ultimaColetaOk !== null && ultimaColetaOk <= periodo.ate
  const limite = cortado ? ultimaColetaOk : periodo.ate
  const dLimite = diaDeIso(limite)
  const dDe = diaDeIso(periodo.de)
  const ativos = [...intervalos(linhas).values()].map((v) => ({
    ini: diaDeIso(v.inicio),
    fim: diaDeIso(v.fim),
  }))
  const daPessoa = doTime(linhas)
  const meses: Capacidade['mensal'] = []
  for (
    let mes = mesDeDia(dDe);
    primeiroDiaDoMes(mes) <= dLimite;
    mes = mesDeDia(ultimoDiaDoMes(mes) + 1)
  ) {
    const a = Math.max(dDe, primeiroDiaDoMes(mes))
    const b = Math.min(dLimite, ultimoDiaDoMes(mes))
    let dias = 0
    let capacidadeSegundos = 0
    for (const p of ativos) {
      const c = capacidadeDosDiasUteis(Math.max(a, p.ini), Math.min(b, p.fim), cal)
      dias += c.dias
      capacidadeSegundos += c.segundos
    }
    if (dias === 0) continue
    const doMes = daPessoa.filter((l) => l.data.slice(0, 7) === mes)
    meses.push({
      mes,
      capacidadeSegundos,
      realizadoSegundos: somaSegundos(doMes),
      apontamentos: doMes.length,
      utilizacao: utilizacao(somaSegundos(doMes), capacidadeSegundos, doMes.length),
      parcialAte:
        cortado && b === dLimite && dLimite < ultimoDiaDoMes(mes) ? isoDeDia(dLimite) : null,
    })
  }
  return meses
}

export function calcularCapacidade(
  linhas: readonly LinhaApontamento[],
  cal: Calendario,
  periodo: { de: string; ate: string },
  ultimaColetaOk: string | null,
): Capacidade {
  return {
    // a jornada da versão vigente no último dia do período
    horasPorDiaSegundos: jornadaDaCapacidadeNoDia(periodo.ate, cal),
    mensal: capacidadeMensal(linhas, cal, periodo, ultimaColetaOk),
    porPessoa: capacidadePessoa(linhas, cal),
    leituraRelativa: true,
  }
}
