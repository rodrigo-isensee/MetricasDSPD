import { useCallback, useMemo, useState } from 'react'

/** Só apresentação (P-3): sessionStorage, por chave de etapa; nunca localStorage, servidor nem URL. */
function ler(armazem: string): Set<string> {
  try {
    const bruto = window.sessionStorage.getItem(armazem)
    const v: unknown = bruto ? JSON.parse(bruto) : []
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

function gravar(armazem: string, s: ReadonlySet<string>) {
  try {
    window.sessionStorage.setItem(armazem, JSON.stringify([...s]))
  } catch {
    /* sem armazenamento: a escolha vale só nesta tela */
  }
}

/**
 * Etapas escondidas, lembradas só na aba. Chaves desconhecidas são ignoradas (outra equipe/agrupamento);
 * etapa nova nasce visível; nunca esconde todas (ao menos uma fica visível).
 */
export function useEtapasVisiveis(armazem: string, chaves: readonly string[]) {
  const [guardadas, setGuardadas] = useState<ReadonlySet<string>>(() => ler(armazem))
  const escondidas = useMemo(() => {
    const s = new Set(chaves.filter((c) => guardadas.has(c)))
    return s.size >= chaves.length ? new Set<string>() : s
  }, [chaves, guardadas])
  const alternar = useCallback(
    (chave: string) => {
      const prox = new Set(escondidas)
      if (prox.has(chave)) prox.delete(chave)
      else if (prox.size < chaves.length - 1) prox.add(chave)
      setGuardadas(prox)
      gravar(armazem, prox)
    },
    [armazem, chaves.length, escondidas],
  )
  const mostrarTodas = useCallback(() => {
    setGuardadas(new Set())
    gravar(armazem, new Set())
  }, [armazem])
  return { escondidas, alternar, mostrarTodas }
}
