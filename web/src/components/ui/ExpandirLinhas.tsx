import { useEffect, useRef, useState } from 'react'
import { Botao } from './Botao'
import { useContextoPainel } from './ContextoPainel'
import { Icone } from './Icone'
import { useModoTabela } from './ModoTabela'

/** Quantas linhas uma região de lista mostra antes do "Expandir" (pedido 110, E2.284). */
export const LIMITE_LINHAS = 5

/** Estado do corte de uma região: sem memória no navegador, por região (E2.284, 2.1). */
export function useCorteDeLinhas(total: number, limite: number = LIMITE_LINHAS) {
  const [expandido, setExpandido] = useState(false)
  const cortavel = total > limite
  return {
    cortavel,
    expandido: cortavel && expandido,
    /** Quantas linhas desenhar agora. */
    quantas: cortavel && !expandido ? limite : total,
    alternar: () => setExpandido((e) => !e),
  }
}

export interface RodapeExpandirProps {
  total: number
  limite?: number
  expandido: boolean
  aoAlternar: () => void
  /** Id da região cortável (`aria-controls`). */
  idRegiao: string
  /** Id do texto "Mostrando 5 de 24 projetos", para o `aria-describedby` da região. */
  idTexto: string
  /** Unidade no plural: "projetos", "cards"; sem ela, "itens". */
  unidade?: string
  /** Código do cartão; completa o testid e o anúncio. Cai no contexto do cartão. */
  codigo?: string
  titulo?: string
  /** Reserva do título quando a região está fora de cartão (a legenda da tabela). */
  legenda?: string
  /** Só quando o cartão tem duas ou mais regiões: `expandir-<codigo>-<regiao>`. */
  regiao?: string
}

/** Botão Expandir/Recolher + contagem visível, sempre depois da região cortada (E2.284, 2.1 e 3). */
export function RodapeExpandir({
  total,
  limite = LIMITE_LINHAS,
  expandido,
  aoAlternar,
  idRegiao,
  idTexto,
  unidade = 'itens',
  codigo,
  titulo,
  legenda,
  regiao,
}: RodapeExpandirProps) {
  const cartao = useModoTabela()
  const painel = useContextoPainel()
  const botao = useRef<HTMLButtonElement>(null)
  const recolheu = useRef(false)
  const cod = codigo ?? cartao.codigo ?? 'regiao'
  const tit = titulo ?? cartao.titulo ?? legenda ?? ''
  const nome = [cod, tit].filter(Boolean).join(' ')
  const mais = total - limite
  const visivel = expandido
    ? 'Recolher'
    : `Expandir (mais ${mais} ${mais === 1 ? 'item' : 'itens'})`
  const acessivel = expandido
    ? `Recolher, mostrar só os ${limite} primeiros: ${nome}`
    : `${visivel}: ${nome}`
  const aoClicar = () => {
    aoAlternar()
    painel.anunciar(
      expandido
        ? `${nome}: mostrando os ${limite} primeiros de ${total}.`
        : `${nome}: mostrando todos os ${total} itens.`,
    )
    recolheu.current = expandido
  }
  // Depois do render do recolhimento, o botão já está no layout novo (A2 da UX). jsdom não
  // implementa `scrollIntoView`; sem animação (prefers-reduced-motion).
  useEffect(() => {
    if (!recolheu.current || expandido) return
    recolheu.current = false
    const el: Partial<HTMLButtonElement> | null = botao.current
    el?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' })
  }, [expandido])
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
      <p
        id={idTexto}
        className="text-sm text-texto-2"
        data-testid={regiao ? `contagem-${cod}-${regiao}` : `contagem-${cod}`}
      >
        {expandido
          ? `Mostrando todos os ${total} ${unidade}`
          : `Mostrando ${limite} de ${total} ${unidade}`}
      </p>
      <Botao
        ref={botao}
        aria-expanded={expandido}
        aria-controls={idRegiao}
        aria-label={acessivel}
        onClick={aoClicar}
        data-testid={regiao ? `expandir-${cod}-${regiao}` : `expandir-${cod}`}
      >
        <Icone nome="chevron" className={expandido ? 'size-4 rotate-180' : 'size-4'} />
        {visivel}
      </Botao>
    </div>
  )
}
