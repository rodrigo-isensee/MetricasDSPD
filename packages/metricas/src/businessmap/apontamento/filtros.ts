import type { FlagQualidade } from '@metricas-dspd/contratos'
import { agrupar, doTime, somaSegundos } from './comum'
import type { FiltrosApontamento, LinhaApontamento } from './tipos'

const chaveDia = (pessoaRef: string, data: string): string => `${pessoaRef}|${data}`

/**
 * Pessoa e dia cuja soma passa do limite (P-5 da segurança, M-3 do plano): a anomalia é marcada e mantida, nunca
 * descartada. Calculada sobre TODAS as linhas do dia da pessoa, antes de qualquer filtro; linha sem pessoa (eliminada a
 * pedido) não entra, porque não há como somar o dia de alguém, e `outra-area` também não, porque soma várias pessoas.
 */
export function diasAtipicos(
  linhas: readonly LinhaApontamento[],
  limiteSegundos: number,
): ReadonlySet<string> {
  const doDia = agrupar(doTime(linhas), (l) => chaveDia(l.pessoaRef, l.data))
  return new Set([...doDia].filter(([, ls]) => somaSegundos(ls) > limiteSegundos).map(([k]) => k))
}

export const ehAtipico = (l: LinhaApontamento, atipicos: ReadonlySet<string>): boolean =>
  l.pessoaRef !== null && atipicos.has(chaveDia(l.pessoaRef, l.data))

/** Flags do apontamento: as da classificação mais `sem-iniciativa` (C-9) e `valor-atipico` (projeção); sem repetição. */
export function flagsEfetivas(
  l: LinhaApontamento,
  atipicos: ReadonlySet<string>,
): readonly FlagQualidade[] {
  const f = new Set(l.flags)
  if (l.semIniciativa) f.add('sem-iniciativa')
  if (ehAtipico(l, atipicos)) f.add('valor-atipico')
  return [...f]
}

/**
 * Flags que tiram o apontamento do "completo" (K-742, P-118-A = 1a e P-K742-1 = a): problema de texto e valor atípico. `sem-iniciativa` não
 * entra aqui porque a linha sem iniciativa nem faz parte da base do completo. Um conjunto só, lido pela qualidade e pelo filtro.
 */
export const FLAGS_DO_COMPLETO: readonly FlagQualidade[] = [
  'sem-comentario',
  'generico',
  'sem-vinculo',
  'valor-atipico',
]

/** O predicado único do completo: card com iniciativa e nenhuma flag de `FLAGS_DO_COMPLETO` (qualidade e filtro `qualidade=completo`). */
export const ehCompleto = (l: LinhaApontamento, atipicos: ReadonlySet<string>): boolean =>
  !l.semIniciativa && !flagsEfetivas(l, atipicos).some((f) => FLAGS_DO_COMPLETO.includes(f))

const passa = <T>(escolhidos: readonly T[] | undefined, valor: T): boolean =>
  escolhidos === undefined || escolhidos.length === 0 || escolhidos.includes(valor)

/**
 * Filtros da consulta (CA-4). `modo = 'diario'`: o mapa diário aplica só pessoa, equipe e setor (K-286, K-337). Lista vazia ou ausente = sem
 * filtro. Com filtro de pessoa, linha sem pessoa fica de fora. `anomalos = ocultar` tira os dias atípicos (escolha de
 * quem lê; o padrão é marcar e manter). `pessoasDoRecorte` presente restringe nos dois modos; vazio = nada (113 L4a).
 */
export function filtrar(
  linhas: readonly LinhaApontamento[],
  f: FiltrosApontamento,
  atipicos: ReadonlySet<string>,
  modo: 'recorte' | 'diario' = 'recorte',
): LinhaApontamento[] {
  const pessoas = f.pessoa ?? []
  const recorte = f.pessoasDoRecorte
  return linhas.filter((l) => {
    if (recorte !== undefined && (l.pessoaRef === null || !recorte.has(l.pessoaRef))) return false
    if (pessoas.length > 0 && (l.pessoaRef === null || !pessoas.includes(l.pessoaRef))) return false
    if (!passa(f.equipe, l.equipe.id)) return false
    if (!passa(f.setor, l.setor.id)) return false
    if (modo === 'diario') return true
    if (!passa(f.projeto, l.projeto.id)) return false
    if (!passa(f.tipo, l.tipo.id)) return false
    if (!passa(f.subtarefa, l.subtarefa.id)) return false
    if (!passa(f.subgrupo, l.subgrupo.id)) return false
    const flags = flagsEfetivas(l, atipicos)
    if (f.anomalos === 'ocultar' && flags.includes('valor-atipico')) return false
    const q = f.qualidade ?? []
    if (q.length === 0) return true
    return ehCompleto(l, atipicos) ? q.includes('completo') : flags.some((x) => q.includes(x))
  })
}
