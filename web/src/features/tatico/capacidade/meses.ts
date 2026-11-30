import type { ConsultaCapacidade } from './types'

/** Teto da lista: 12 meses (a rota recusa período acima de 366 dias). */
export const MAXIMO_MESES = 12

const MES = /^(\d{4})-(0[1-9]|1[0-2])$/

/**
 * Meses `AAAA-MM` do filtro, do mais novo ao mais antigo: começa no mês de `historico.fim` (o mês corrente), volta no máximo
 * 12 meses e não passa do mês de `historico.inicio`. Só calendário, nenhuma métrica.
 */
export function mesesDoHistorico(historico: { inicio: string; fim: string }): string[] {
  const inicio = historico.inicio.slice(0, 7)
  const fim = historico.fim.slice(0, 7)
  if (!MES.test(inicio) || !MES.test(fim) || fim < inicio) return []
  let ano = Number(fim.slice(0, 4))
  let mes = Number(fim.slice(5, 7))
  const lista: string[] = []
  while (lista.length < MAXIMO_MESES) {
    const atual = `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}`
    if (atual < inicio) break
    lista.push(atual)
    mes -= 1
    if (mes === 0) {
      mes = 12
      ano -= 1
    }
  }
  return lista
}

/** Equipe do filtro: a pedida, se está na lista; senão `todas` (regra única da rota e da página). */
export function equipeDoFiltro(
  pedida: string | null,
  equipes: readonly { equipe: string }[],
): string {
  return pedida !== null && equipes.some((e) => e.equipe === pedida) ? pedida : 'todas'
}

/** Último dia civil do mês `AAAA-MM`. */
function ultimoDia(mes: string): string {
  const ano = Number(mes.slice(0, 4))
  const m = Number(mes.slice(5, 7))
  const dia = new Date(Date.UTC(ano, m, 0)).getUTCDate()
  return `${mes}-${String(dia).padStart(2, '0')}`
}

/** Consulta da tela: `de` = dia 1; `ate` = último dia, ou o fim do histórico no mês corrente; `equipe` só quando não é `todas`. */
export function consultaDoMes(
  mes: string,
  equipe: string,
  historicoFim: string,
): ConsultaCapacidade {
  const corrente = historicoFim.slice(0, 7) === mes
  const consulta: ConsultaCapacidade = {
    mes,
    de: `${mes}-01`,
    ate: corrente ? historicoFim : ultimoDia(mes),
  }
  if (equipe !== 'todas') consulta.equipe = equipe
  return consulta
}
