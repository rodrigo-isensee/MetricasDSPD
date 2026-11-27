import { useEffect, useRef, useState } from 'react'
import { Icone } from '@/components/ui/Icone'
import type { ChipFiltro } from './useFiltros'

/** Chips dos filtros ativos (só os fora do padrão). Cada um tem botão de remover acessível. */
export function ChipsFiltros({
  chips,
  onRemover,
}: {
  chips: readonly ChipFiltro[]
  onRemover: (chave: string, valorId?: string) => void
}) {
  const lista = useRef<HTMLUListElement>(null)
  /** Chave do chip que deve receber o foco depois da remoção (null = cair no filtro). */
  const alvo = useRef<{ chave: string | null } | null>(null)
  const [aviso, setAviso] = useState('')
  const chaveDe = (c: ChipFiltro) => `${c.chave}:${c.valorId ?? ''}`

  useEffect(() => {
    const pedido = alvo.current
    if (!pedido) return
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
    // Sem chip restante: foco no primeiro controle de filtro que aceite foco (o oculto não aceita).
    const barra = document.querySelector('[data-testid="barra-filtros"]')
    const controles = barra?.querySelectorAll<HTMLElement>(
      '[role="group"] button, [data-testid="abrir-filtros"]',
    )
    for (const el of controles ?? []) {
      el.focus()
      if (document.activeElement === el) return
    }
  }, [chips])

  function remover(c: ChipFiltro) {
    const i = chips.findIndex((x) => chaveDe(x) === chaveDe(c))
    const vizinho = chips[i + 1] ?? chips[i - 1]
    setAviso(`Filtro removido: ${c.rotulo}: ${c.valor}`)
    alvo.current = { chave: vizinho ? chaveDe(vizinho) : null }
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
