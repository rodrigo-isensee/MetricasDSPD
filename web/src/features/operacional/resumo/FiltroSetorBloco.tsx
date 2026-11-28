import type { FiltrosFluxo, FiltrosSustentacao } from '@metricas-dspd/contratos'
import { Botao, Icone } from '@/components/ui'
import { useOpcoesFiltro } from '@/data'
import { ChipsFiltros } from '@/features/filtros/ChipsFiltros'
import { FiltroMulti } from '@/features/filtros/FiltroMulti'
import type { UseFiltros } from '@/features/filtros'

const ROTULO = 'Setor'

/**
 * Filtro Setor de UM bloco do Resumo (097 L11, CA-39, CA-43; K-664 F2, P-116-4 = b): só os setores da fonte do
 * bloco (BusinessMap no Fluxo, Acelerato na Sustentação), valor inicial "Todos", estado na URL (`setor` no fluxo,
 * `sust_setor` na Sustentação). Cada filtro muda só o seu bloco. Com dois ou mais setores o resultado é um
 * conjunto só (aviso consolidado); nunca há números, séries nem linhas por setor.
 */
export function FiltroSetorBloco({
  uso,
  bloco = 'fluxo',
}: {
  uso: UseFiltros<FiltrosFluxo> | UseFiltros<FiltrosSustentacao>
  bloco?: 'fluxo' | 'sustentacao'
}) {
  const dominio = bloco === 'fluxo' ? 'businessmap' : 'acelerato'
  const opcoes = useOpcoesFiltro(dominio)
  const setores = opcoes.data?.dominio === dominio ? (opcoes.data.setores ?? []) : []
  const selecionados = (uso.filtros as FiltrosFluxo).setor ?? []
  const nomeBloco = bloco === 'fluxo' ? 'Fluxo' : 'Sustentação'
  // Só os chips de setor: os outros filtros guardados na URL não pertencem ao Resumo.
  const chips = uso.chips.filter((c) => c.chave === 'setor')
  const definir = uso.definir as (p: { setor: string[] }, o?: { replace?: boolean }) => void

  let controle
  if (opcoes.isError)
    controle = (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
        <Botao disabled data-testid={`setor-${bloco}-indisponivel`}>
          {ROTULO}: indisponível
        </Botao>
        <span>Não foi possível carregar as opções de {ROTULO}.</span>
        <Botao onClick={() => void opcoes.refetch()}>Tentar de novo</Botao>
      </div>
    )
  else if (opcoes.isPending)
    controle = (
      <div role="status">
        <Botao disabled data-testid={`setor-${bloco}-carregando`}>
          {ROTULO}: carregando…
        </Botao>
      </div>
    )
  else if (setores.length === 0)
    controle = (
      <div role="status" className="flex flex-wrap items-center gap-2 text-sm">
        <Botao disabled data-testid={`setor-${bloco}-vazio`}>
          {ROTULO}: sem opções
        </Botao>
        <span className="text-texto-2">
          Ainda não há setores na base. O filtro aparece quando houver dados.
        </span>
      </div>
    )
  else
    controle = (
      <div className="flex flex-wrap items-center gap-2">
        <FiltroMulti
          id={`setor-${bloco}`}
          rotulo={ROTULO}
          genero="m"
          opcoes={setores}
          selecionados={selecionados}
          onChange={(ids, replace) => definir({ setor: ids }, { replace })}
        />
        {selecionados.length > 0 && (
          <Botao
            variante="fantasma"
            onClick={() => definir({ setor: [] })}
            aria-label={`Limpar setores selecionados em ${nomeBloco}`}
            data-testid={`limpar-setor-${bloco}`}
          >
            Limpar setores
          </Botao>
        )}
      </div>
    )

  return (
    <div className="flex min-h-10 flex-col gap-2" data-testid={`filtro-setor-bloco-${bloco}`}>
      {controle}
      {selecionados.length >= 2 && (
        <p
          className="flex items-center gap-2 text-sm text-texto-2"
          data-testid={`aviso-consolidado-setor-${bloco}`}
        >
          <Icone nome="info" className="size-4" />
          Resultado consolidado de {selecionados.length} setores. O sistema não compara setores.
        </p>
      )}
      <ChipsFiltros chips={chips} onRemover={uso.remover} />
    </div>
  )
}
