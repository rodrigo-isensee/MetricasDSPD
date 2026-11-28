import { useInfiniteQuery } from '@tanstack/react-query'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { useFonte } from './FonteMetricasProvider'
import { SemDadoRealErro } from './http/SemDadoRealErro'
import type { ListasCards } from './FonteMetricas'

/** Itens por página da lista de cards (máximo da API): "Carregar mais 200" pede a página seguinte. */
export const PAGINA_LISTA_CARDS = 200

type ItemDe<L extends keyof ListasCards> = ListasCards[L]['itens'][number]

export interface ListaCardsQuery<L extends keyof ListasCards> {
  estado: 'carregando' | 'erro' | 'sem-dado-real' | 'ok'
  erro: Error | null
  /** Itens carregados até aqui, na ordem do servidor. */
  itens: ItemDe<L>[]
  /** Total do servidor (`itensMeta.total`) e data de posição da primeira página. */
  total: number
  dataReferencia: string | undefined
  /** Há mais itens que os carregados. */
  temMais: boolean
  carregandoMais: boolean
  carregarMais: () => void
  recarregar: () => void
}

/**
 * Lista de cards por trás do O10 ou do O12 (K-620). Sob demanda: `habilitada` só fica true com o painel aberto, e a chave
 * leva os filtros do cartão (mudou o filtro, a lista é refeita). Sem lógica de cálculo: a ordem e o total são do servidor.
 */
export function useListaCards<L extends keyof ListasCards>(
  id: L,
  filtros: FiltrosFluxo,
  habilitada: boolean,
): ListaCardsQuery<L> {
  const fonte = useFonte()
  const q = useInfiniteQuery({
    queryKey: ['lista-cards', id, filtros],
    initialPageParam: 1,
    enabled: habilitada,
    queryFn: ({ pageParam, signal }) =>
      fonte.listaCards(id, filtros, { page: pageParam, pageSize: PAGINA_LISTA_CARDS, signal }),
    getNextPageParam: (ultima, todas) => {
      const carregados = todas.reduce((s, p) => s + p.itens.length, 0)
      return ultima.itens.length > 0 && carregados < ultima.itensMeta.total
        ? todas.length + 1
        : undefined
    },
  })
  const paginas = q.data?.pages ?? []
  const itens = paginas.flatMap((p) => p.itens as ItemDe<L>[])
  const estado = q.isError
    ? q.error instanceof SemDadoRealErro
      ? 'sem-dado-real'
      : 'erro'
    : q.data === undefined
      ? 'carregando'
      : 'ok'
  return {
    estado,
    erro: q.error,
    itens,
    total: paginas[paginas.length - 1]?.itensMeta.total ?? 0,
    dataReferencia: paginas[0]?.dataReferencia,
    temMais: q.hasNextPage,
    carregandoMais: q.isFetchNextPageError ? false : q.isFetchingNextPage,
    carregarMais: () => void q.fetchNextPage(),
    recarregar: () => void q.refetch(),
  }
}
