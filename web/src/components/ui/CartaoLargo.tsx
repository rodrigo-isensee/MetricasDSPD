import { createContext, useContext, useLayoutEffect } from 'react'

/** Acima deste número de linhas (total, não as visíveis) a tabela rola por dentro e o cartão ocupa a largura toda (K-625). */
export const LINHAS_TABELA_LONGA = 10

/**
 * O cartão da grade escuta este contexto: cada tabela longa dentro dele se registra e o cartão conta quantas são
 * (duas tabelas longas, uma que encolhe: o cartão segue largo). `registrar` devolve a limpeza.
 */
export const ContextoCartaoLargo = createContext<(() => () => void) | null>(null)

/**
 * Registra uma tabela com `totalLinhas` linhas. Usa `useLayoutEffect`: a contagem chega ao cartão antes da pintura,
 * então o cartão nasce na largura certa, sem piscar nem refluir a grade (a decisão é pelo total, igual nos dois modos).
 */
export function useMarcarCartaoLargo(totalLinhas: number): void {
  const registrar = useContext(ContextoCartaoLargo)
  const longa = totalLinhas > LINHAS_TABELA_LONGA
  useLayoutEffect(() => {
    if (!registrar || !longa) return
    return registrar()
  }, [registrar, longa])
}
