import { createContext, useContext, useEffect, useId, useState } from 'react'

/** Texto da nota escrita sob a tabela (MOB-CA-26): o `title` não tem equivalente no toque nem no teclado. */
export const TEXTO_NOTA_INSUFICIENTE =
  'Amostra pequena: com tão poucos itens, esta estatística ainda não foi calculada. Use com cuidado.'

export interface Registro {
  /** Avisa a tabela que há uma célula com amostra insuficiente; devolve quem desfaz o aviso. */
  registrar: (id: string) => () => void
}

export const ContextoNota = createContext<Registro | null>(null)

/** Quem recebe os avisos das células de uma tabela e diz se a nota deve aparecer. */
export function useNotaDaTabela(): { registro: Registro; temNota: boolean } {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set())
  const [registro] = useState<Registro>(() => ({
    registrar: (id) => {
      setIds((atual) => new Set(atual).add(id))
      return () =>
        setIds((atual) => {
          const novo = new Set(atual)
          novo.delete(id)
          return novo
        })
    },
  }))
  return { registro, temNota: ids.size > 0 }
}

/** Dentro de uma `TabelaDados`, pede a nota sob a tabela. */
export function usePedirNota(): void {
  const registro = useContext(ContextoNota)
  const id = useId()
  useEffect(() => registro?.registrar(id), [registro, id])
}

export function NotaAmostraTabela({ id }: { id: string }) {
  return (
    <p id={id} className="mt-1 text-xs text-texto-2" data-testid="nota-amostra-insuficiente">
      <span className="mr-2 inline-block rounded-full border border-atencao bg-atencao-fundo px-2 py-0.5 font-semibold text-atencao">
        Menos de 20 itens
      </span>
      {TEXTO_NOTA_INSUFICIENTE}
    </p>
  )
}
