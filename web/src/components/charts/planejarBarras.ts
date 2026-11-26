import { fmtInteiro } from '@/lib/formatar'
import { LIMITE_TODAS, cortarMaiores, ordenarPorVolume } from './agruparMaiores'
import type { AgruparBarras, CategoriaBarra } from './Barras'

export const NO_GRAFICO = {
  propria: 'Barra própria',
  outros: 'Dentro de Outros',
  tabela: 'Só na tabela',
} as const

export interface Plano {
  /** Todas as categorias, na ordem do gráfico (tabela equivalente). */
  todas: CategoriaBarra[]
  visiveis: CategoriaBarra[]
  demais: CategoriaBarra[]
  /** Barra final "Outros", quando a medida soma. */
  outros?: CategoriaBarra
  /** Categorias sem estatística publicada (o servidor não mandou valor): só na tabela (CA-13). */
  semEstatistica: CategoriaBarra[]
  volumeVisiveis: number
  volumeOutros: number
  somavel: boolean
  /** Categorias fixas no fim (ex.: "Não classificado"): fora do corte e de Outros, depois da barra Outros. */
  fixas: CategoriaBarra[]
  /** Volume das categorias sem estatística (fora do gráfico), para a frase fechar com o total do cartão. */
  volumeSemEstatistica: number
  /** Volume das categorias fixas no fim: entra no total da frase. */
  volumeFixas: number
}

/** Ordena, corta e soma "Outros" (CA-1 a CA-4, CA-11 a CA-13). Até 12 categorias, nada é cortado. */
export function planejar(
  categorias: readonly CategoriaBarra[],
  chaves: readonly string[],
  modo: 'agrupado' | 'empilhado' | 'percentual',
  agrupar: AgruparBarras,
): Plano {
  const volume = (c: CategoriaBarra) =>
    c.total ?? chaves.reduce((t, k) => t + (c.valores[k] ?? 0), 0)
  const nome = (c: CategoriaBarra) => c.rotulo
  const somavel = agrupar.somavel !== false
  const agrupa = categorias.length > LIMITE_TODAS
  const publicavel = (c: CategoriaBarra) => !agrupa || chaves.some((k) => c.valores[k] != null)
  const fixas = categorias.filter((c) => c.fixaNoFim)
  const moveis = categorias.filter((c) => !c.fixaNoFim)
  const ordenadas = ordenarPorVolume(moveis.filter(publicavel), volume, nome)
  const semEstatistica = ordenarPorVolume(
    moveis.filter((c) => !publicavel(c)),
    volume,
    nome,
  )
  const { visiveis, demais } = cortarMaiores(ordenadas)
  const volumeVisiveis = visiveis.reduce((t, c) => t + volume(c), 0)
  const volumeFixas = fixas.reduce((t, c) => t + volume(c), 0)
  const volumeSemEstatistica = semEstatistica.reduce((t, c) => t + volume(c), 0)
  const volumeOutros = demais.reduce((t, c) => t + volume(c), 0)
  let outros: CategoriaBarra | undefined
  if (demais.length > 0 && somavel) {
    const porContagem = modo === 'percentual' && demais.some((c) => c.contagens)
    outros = {
      rotulo: `Outros (${fmtInteiro(demais.length)} ${agrupar.substantivo})`,
      outros: demais.length,
      total: volumeOutros,
      valores: Object.fromEntries(
        chaves.map((k) => {
          if (porContagem) {
            const soma = demais.reduce((t, c) => t + (c.contagens?.[k] ?? 0), 0)
            return [k, volumeOutros > 0 ? (soma / volumeOutros) * 100 : null]
          }
          const vs = demais.map((c) => c.valores[k]).filter((v): v is number => v != null)
          return [k, vs.length > 0 ? vs.reduce((t, v) => t + v, 0) : null]
        }),
      ),
    }
  }
  return {
    todas: [...ordenadas, ...fixas, ...semEstatistica],
    visiveis,
    demais,
    ...(outros ? { outros } : {}),
    semEstatistica,
    volumeVisiveis,
    volumeOutros,
    somavel,
    fixas,
    volumeSemEstatistica,
    volumeFixas,
  }
}
