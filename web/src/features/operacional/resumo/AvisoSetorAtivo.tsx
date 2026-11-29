import type { FiltrosFluxo, FiltrosSustentacao } from '@metricas-dspd/contratos'
import { Botao, Icone } from '@/components/ui'
import { useOpcoesFiltro } from '@/data'
import type { UseFiltros } from '@/features/filtros'

/**
 * Aviso de setor ativo de UM bloco do Resumo (K-924; UX 121-k664-f2 A1 e A2): texto de status com o nome do setor
 * e a ação "Ver todos os setores" (tira o setor da URL do bloco). Componente único dos blocos Fluxo e Sustentação.
 * Sem setor, ou com todos os setores marcados (IF-006: não restringe), não mostra nada.
 */
export function AvisoSetorAtivo({
  uso,
  bloco,
}: {
  uso: UseFiltros<FiltrosFluxo> | UseFiltros<FiltrosSustentacao>
  bloco: 'fluxo' | 'sustentacao'
}) {
  const dominio = bloco === 'fluxo' ? 'businessmap' : 'acelerato'
  const opcoes = useOpcoesFiltro(dominio)
  const setores = opcoes.data?.dominio === dominio ? (opcoes.data.setores ?? []) : []
  const selecionados = (uso.filtros as FiltrosFluxo).setor ?? []
  const definir = uso.definir as (p: { setor: string[] }, o?: { replace?: boolean }) => void
  const nomes = selecionados.map((id) => setores.find((s) => s.id === id)?.nome ?? id)
  // Só restringe quando há setor e ele não é "todas as opções" (as opções precisam ter carregado).
  if (selecionados.length === 0 || setores.length === 0 || selecionados.length >= setores.length)
    return null
  const um = nomes.length === 1
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-texto-2"
      data-testid={`aviso-setor-ativo-${bloco}`}
    >
      <p className="m-0 flex items-center gap-2">
        <Icone nome="info" className="size-4" />
        <span>
          {um ? `Filtrado por setor: ${nomes[0]}.` : `Filtrado por ${nomes.length} setores.`} Os
          números abaixo valem só para {um ? 'ele' : 'eles'}.
        </span>
      </p>
      <Botao
        variante="fantasma"
        onClick={() => definir({ setor: [] })}
        data-testid={`ver-todos-setores-${bloco}`}
      >
        Ver todos os setores
      </Botao>
    </div>
  )
}
