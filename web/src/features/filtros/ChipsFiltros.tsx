import { useEffect, useRef, useState } from 'react'
import { Icone } from '@/components/ui/Icone'
import type { ChipFiltro } from './useFiltros'

const chaveDe = (c: ChipFiltro) => `${c.chave}:${c.valorId ?? ''}`

/** Chips dos filtros ativos (só os fora do padrão). Cada um tem botão de remover acessível. */
export function ChipsFiltros({
  chips,
  onRemover,
  recuarFoco,
}: {
  chips: readonly ChipFiltro[]
  onRemover: (chave: string, valorId?: string) => void
  /**
   * Chamado quando o último chip sai e o foco ficou sem lugar: quem hospeda os chips sabe qual controle
   * recebe o foco (K-719). Sem ele, o foco não é movido.
   */
  recuarFoco?: () => void
}) {
  const lista = useRef<HTMLUListElement>(null)
  /**
   * Pedido de foco da remoção em curso: `removida` é o chip clicado; `chave` é o que recebe o foco depois
   * (null = cair no filtro).
   */
  const alvo = useRef<{ removida: string; chave: string | null } | null>(null)
  const [aviso, setAviso] = useState('')
  // O recuo vem de quem hospeda e muda a cada render dele: a ref evita rodar o efeito de foco por causa disso.
  const recuo = useRef(recuarFoco)
  useEffect(() => {
    recuo.current = recuarFoco
  }, [recuarFoco])

  useEffect(() => {
    const pedido = alvo.current
    if (!pedido) return
    // A remoção sobe pela URL, de forma assíncrona. Chips recalculados antes dela (as opções dos filtros
    // chegam e trocam os rótulos) ainda trazem o chip clicado: o pedido espera, não é gasto à toa (122, K-680).
    if (chips.some((c) => chaveDe(c) === pedido.removida)) return
    alvo.current = null
    const raiz = lista.current
    const atual = document.activeElement
    if (atual && atual !== document.body && atual.isConnected) return
    const botao = pedido.chave
      ? raiz?.querySelector<HTMLElement>(`[data-chip="${CSS.escape(pedido.chave)}"] button`)
      : null
    if (botao) {
      botao.focus()
      return
    }
    // Sem chip restante: o dono dos chips escolhe o controle que recebe o foco.
    recuo.current?.()
  }, [chips])

  function remover(c: ChipFiltro) {
    const i = chips.findIndex((x) => chaveDe(x) === chaveDe(c))
    const vizinho = chips[i + 1] ?? chips[i - 1]
    setAviso(`Filtro removido: ${c.rotulo}: ${c.valor}`)
    alvo.current = { removida: chaveDe(c), chave: vizinho ? chaveDe(vizinho) : null }
    onRemover(c.chave, c.valorId ?? undefined)
  }

  const regiao = (
    <p role="status" aria-live="polite" className="sr-only">
      {aviso}
    </p>
  )
  if (chips.length === 0) return regiao
  return (
    <>
      {regiao}
      <ul
        ref={lista}
        className="m-0 flex list-none flex-wrap gap-2 p-0"
        aria-label="Filtros ativos"
      >
        {chips.map((c) => (
          <li
            key={chaveDe(c)}
            data-chip={chaveDe(c)}
            className="inline-flex items-center gap-1 rounded-full border border-borda-controle bg-acento-fundo py-0.5 pl-3 pr-1 text-sm"
            data-testid={`chip-filtro-${c.chave}`}
          >
            {c.rotulo}: {c.valor}
            <button
              type="button"
              className="alvo inline-flex items-center justify-center rounded-full hover:bg-superficie-2"
              aria-label={`Remover filtro ${c.rotulo}: ${c.valor}`}
              onClick={() => remover(c)}
            >
              <Icone nome="x" className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
