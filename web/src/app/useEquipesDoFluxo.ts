import { useQuery } from '@tanstack/react-query'
import { useFonteOpcional } from '@/data'

/**
 * Ids de equipe do fluxo (BusinessMap), de onde a continuidade com o Apontamento tira o que pode ser levado (110, E8 A1).
 * Mesma chave de cache das opções dos painéis de fluxo (uma busca só). `undefined` enquanto não carregou ou sem fonte.
 */
export function useEquipesDoFluxo(): readonly string[] | undefined {
  const fonte = useFonteOpcional()
  const q = useQuery({
    queryKey: ['opcoes-filtro', 'businessmap'],
    // Cast seguro: `enabled: fonte !== null` impede a consulta sem fonte, então aqui `fonte` nunca é `null`.
    queryFn: () => (fonte as NonNullable<typeof fonte>).opcoesFiltro('businessmap'),
    staleTime: Infinity,
    enabled: fonte !== null,
  })
  return q.data?.equipes.map((e) => e.id)
}
