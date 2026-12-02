import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useFonteOpcional } from '@/data'
import type { ConsultaCapacidade, FonteCapacidade } from './types'

/**
 * Busca única da aba (`GET /api/v2/tatico/capacidade`). A chave é a consulta inteira: trocar mês ou equipe busca de novo e
 * mantém a resposta anterior na tela até a nova chegar. Nada fora da memória do cache (a resposta traz nome de pessoa).
 * `consulta` `undefined` (opções do filtro ainda não chegaram) adia a busca.
 */
export function useCapacidade(fonte: FonteCapacidade, consulta: ConsultaCapacidade | undefined) {
  const q = useQuery({
    queryKey: ['capacidade', consulta],
    // `enabled` impede a chamada sem consulta, então aqui ela nunca é `undefined`.
    queryFn: ({ signal }) => fonte.buscar(consulta as ConsultaCapacidade, signal),
    enabled: consulta !== undefined,
    placeholderData: keepPreviousData,
  })
  return {
    resposta: q.data,
    carregando: consulta === undefined || q.isPending,
    erro: q.error,
    atualizando: q.isFetching && q.isPlaceholderData,
    tentarDeNovo: () => void q.refetch(),
  }
}

/** Opções do fluxo (equipes e histórico): mesma chave de cache dos painéis de fluxo, uma busca só. */
export function useOpcoesDoFluxo() {
  const fonte = useFonteOpcional()
  const q = useQuery({
    queryKey: ['opcoes-filtro', 'businessmap'],
    // Cast seguro: `enabled: fonte !== null` impede a consulta sem fonte.
    queryFn: () => (fonte as NonNullable<typeof fonte>).opcoesFiltro('businessmap'),
    staleTime: Infinity,
    enabled: fonte !== null,
  })
  return {
    opcoes: q.data,
    carregando: q.isPending && fonte !== null,
    erro: q.error,
    tentarDeNovo: () => void q.refetch(),
    modoMock: fonte?.tipo === 'mock',
  }
}
