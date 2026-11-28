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
  /** A página seguinte falhou: as linhas já carregadas ficam e `carregarMais` repete a página. */
  erroMais: boolean
  carregarMais: () => void
  recarregar: () => void
}

/**
 * Lista de cards por trás do O10 ou do O12 (K-620). Sob demanda: quem chama só monta o hook com o painel aberto, e a
 * consulta nasce ligada (sem parâmetro de habilitar). A chave leva os filtros do cartão (mudou o filtro, a lista é
 * refeita). Sem lógica de cálculo: a ordem e o total são do servidor.
 */
export function useListaCards<L extends keyof ListasCards>(
  id: L,
  filtros: FiltrosFluxo,
): ListaCardsQuery<L> {
  const fonte = useFonte()
  const q = useInfiniteQuery({
    queryKey: ['lista-cards', id, filtros],
    initialPageParam: 1,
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
  // Erro da lista inteira só sem dados; com dados, a falha é da página seguinte (`erroMais`) e as linhas ficam.
  const estado =
    q.data !== undefined
      ? 'ok'
      : q.isError
        ? q.error instanceof SemDadoRealErro
          ? 'sem-dado-real'
          : 'erro'
        : 'carregando'
  return {
    estado,
    erro: q.data === undefined ? q.error : null,
    itens,
    total: paginas[paginas.length - 1]?.itensMeta.total ?? 0,
    dataReferencia: paginas[0]?.dataReferencia,
    temMais: q.hasNextPage,
    carregandoMais: q.isFetchingNextPage,
    erroMais: q.isFetchNextPageError && !q.isFetchingNextPage,
    carregarMais: () => void q.fetchNextPage(),
    recarregar: () => void q.refetch(),
  }
}
