import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

/**
 * Regra única de "tem cartão sem dado real" (K-685): o cabeçalho do painel e a faixa "Pede atenção" leem o mesmo
 * conjunto de códigos, que une o mapa de origem do contrato (`estaticos`) e o que os cartões montados mostram agora
 * (estado "Sem dado real" da API ou parte sem dado, como o O12).
 */
interface Registro {
  codigos: ReadonlySet<string>
  /** Soma (+1) ou tira (-1) uma marca do código: cada parte que marca o mesmo código conta separado. */
  ajustar: (codigo: string, delta: 1 | -1) => void
}

const SEM_REGISTRO: Registro = { codigos: new Set(), ajustar: () => undefined }
const RegistroCtx = createContext<Registro>(SEM_REGISTRO)

export function ProvedorSemDadoReal({
  estaticos,
  children,
}: {
  estaticos: ReadonlySet<string>
  children: ReactNode
}) {
  const [marcas, setMarcas] = useState<ReadonlyMap<string, number>>(new Map())
  const ajustar = useCallback((codigo: string, delta: 1 | -1) => {
    const id = codigo.toUpperCase()
    setMarcas((atual) => {
      const n = (atual.get(id) ?? 0) + delta
      const novo = new Map(atual)
      if (n > 0) novo.set(id, n)
      else novo.delete(id)
      return novo
    })
  }, [])
  const valor = useMemo(
    () => ({ codigos: new Set([...estaticos, ...marcas.keys()]), ajustar }),
    [estaticos, marcas, ajustar],
  )
  return <RegistroCtx.Provider value={valor}>{children}</RegistroCtx.Provider>
}

/** Códigos dos cartões do painel sem dado real (mapa do contrato e cartões montados). Sem provedor, vazio. */
export const useCartoesSemDadoReal = (): ReadonlySet<string> => useContext(RegistroCtx).codigos

/** O cartão avisa que está (ou deixou de estar) sem dado real; sai do conjunto ao desmontar. */
export function useMarcarSemDadoReal(codigo: string, sim: boolean): void {
  const { ajustar } = useContext(RegistroCtx)
  useEffect(() => {
    if (!sim) return undefined
    ajustar(codigo, 1)
    return () => ajustar(codigo, -1)
  }, [ajustar, codigo, sim])
}
