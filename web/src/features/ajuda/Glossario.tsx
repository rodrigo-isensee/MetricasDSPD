import { useId, useState } from 'react'
import { normalizarBusca } from '@/components/ui/buscaTexto'
import { TERMOS, type Termo } from '@/content/termos'

const GRUPOS: readonly { grupo: Termo['grupo']; titulo: string }[] = [
  { grupo: 'numeros', titulo: 'Como lemos os números' },
  { grupo: 'fluxo', titulo: 'Termos do fluxo' },
]

/** Glossário da Ajuda: termos por tema (h3 índigo), texto de 14 px em `--texto-2` e campo "Buscar termo". */
export function Glossario() {
  const idCampo = useId()
  const [busca, setBusca] = useState('')
  const termo = normalizarBusca(busca)
  const visiveis = (grupo: Termo['grupo']) =>
    TERMOS.filter(
      (t) =>
        t.grupo === grupo &&
        (termo === '' || normalizarBusca(`${t.rotulo} ${t.curto}`).includes(termo)),
    )
  const total = GRUPOS.reduce((n, g) => n + visiveis(g.grupo).length, 0)
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={idCampo} className="text-sm font-medium">
          Buscar termo
        </label>
        <input
          id={idCampo}
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          autoComplete="off"
          className="alvo w-full rounded-md border border-borda-controle bg-superficie px-2 sm:w-72"
        />
        <p role="status" className="m-0 text-sm text-texto-2">
          {termo === ''
            ? ''
            : `${total} ${total === 1 ? 'termo encontrado' : 'termos encontrados'}.`}
        </p>
      </div>
      {total === 0 && (
        <p className="text-sm" data-testid="glossario-vazio">
          Nenhum termo encontrado para &quot;{busca.trim()}&quot;. Confira a grafia ou busque por
          uma palavra do nome.
        </p>
      )}
      {GRUPOS.map(({ grupo, titulo }) => {
        const itens = visiveis(grupo)
        if (itens.length === 0) return null
        return (
          <div key={grupo} className="flex flex-col gap-2">
            <h3 className="m-0 text-base font-semibold text-[color:var(--marca)]">{titulo}</h3>
            <dl className="m-0 grid gap-3 text-sm">
              {itens.map((t) => (
                <div key={t.id} id={`termo-${t.id}`} tabIndex={-1} className="outline-none">
                  <dt className="font-semibold">{t.rotulo}</dt>
                  <dd className="m-0 text-sm text-texto-2">{t.curto}</dd>
                </div>
              ))}
            </dl>
          </div>
        )
      })}
    </>
  )
}
