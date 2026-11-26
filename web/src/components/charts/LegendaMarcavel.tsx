import { useId, useState } from 'react'
import { Amostra, type ItemLegenda } from './Legenda'

export interface ItemMarcavel extends ItemLegenda {
  chave: string
}

interface Props {
  itens: readonly ItemMarcavel[]
  /** Chaves escondidas. */
  escondidas: ReadonlySet<string>
  onAlternar: (chave: string) => void
  onMostrarTodas: () => void
}

/**
 * Legenda que também é o controle: uma caixa de seleção por faixa (cor + padrão + nome). Pelo menos uma
 * fica sempre marcada (a última fica `aria-disabled`, focável, com a dica ligada). Só apresentação.
 */
export function LegendaMarcavel({ itens, escondidas, onAlternar, onMostrarTodas }: Props) {
  const idDica = useId()
  const [anuncio, setAnuncio] = useState('')
  const total = itens.length
  const visiveis = itens.filter((i) => !escondidas.has(i.chave)).length
  const ultima = visiveis === 1
  const anunciar = (v: number) => setAnuncio(`Mostrando ${v} de ${total} etapas.`)
  return (
    <div className="mt-2 flex flex-col gap-1" data-testid="legenda-marcavel">
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-1 text-sm text-texto-2">Etapas no gráfico</legend>
        <div className="mb-1 flex flex-wrap items-center gap-x-3 text-sm text-texto-2">
          <span data-testid="etapas-status">
            {visiveis} de {total} etapas visíveis
          </span>
          <button
            type="button"
            className="min-h-6 rounded border border-borda px-2 text-sm disabled:opacity-60"
            disabled={visiveis === total}
            onClick={() => {
              onMostrarTodas()
              anunciar(total)
            }}
          >
            Mostrar todas
          </button>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm text-texto-2">
          {itens.map((i) => {
            const marcada = !escondidas.has(i.chave)
            const trava = marcada && ultima
            return (
              <li key={i.chave}>
                <label className="inline-flex min-h-6 cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={marcada}
                    aria-disabled={trava ? 'true' : undefined}
                    aria-describedby={trava ? idDica : undefined}
                    onChange={() => {
                      if (trava) return
                      onAlternar(i.chave)
                      anunciar(marcada ? visiveis - 1 : visiveis + 1)
                    }}
                  />
                  <Amostra item={i} />
                  {i.rotulo}
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
      {ultima && (
        <p id={idDica} className="m-0 text-sm text-texto-2">
          Pelo menos uma etapa precisa ficar no gráfico.
        </p>
      )}
      <div aria-live="polite" role="status" className="sr-only">
        {anuncio}
      </div>
    </div>
  )
}
