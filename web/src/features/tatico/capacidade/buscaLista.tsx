import { useId, useState } from 'react'
import { normalizarBusca, palavrasDaBusca } from '@/components/ui/buscaTexto'

/** Limiar do pacote P7: o campo só aparece acima de 5 linhas (P2 do dono). */
export const LIMITE_SEM_BUSCA = 5

/**
 * Busca local de uma lista (P7): o termo é estado do componente, sem URL, e casa com o texto exibido da linha,
 * sem acento nem caixa. Até 5 linhas não há campo e nada é filtrado.
 */
export function useBuscaLista<T>(itens: T[], texto: (item: T) => string) {
  const idTabela = useId()
  const [termo, setTermo] = useState('')
  const comBusca = itens.length > LIMITE_SEM_BUSCA
  const palavras = comBusca ? palavrasDaBusca(termo) : []
  const filtrados = itens.filter((i) => {
    const t = normalizarBusca(texto(i))
    return palavras.every((w) => t.includes(w))
  })
  return { idTabela, termo, setTermo, comBusca, filtrados, buscando: palavras.length > 0 }
}

/** Linha do `tbody` quando a busca não acha nada (CA-3), igual à do `TabelaDados`. */
export function LinhaSemAcerto({
  colSpan,
  termo,
  total,
}: {
  colSpan: number
  termo: string
  total: number
}) {
  return (
    <tr data-testid="busca-sem-acerto">
      <td colSpan={colSpan} className="px-3 py-2 text-texto-2">
        <span className="block max-w-full truncate font-medium text-texto">
          Nenhuma linha encontrada para '{termo.trim()}'.
        </span>
        <span className="block">
          Revise o texto ou use Limpar busca para ver as {total} linhas.
        </span>
      </td>
    </tr>
  )
}
