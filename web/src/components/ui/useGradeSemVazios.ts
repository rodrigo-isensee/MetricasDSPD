import { useLayoutEffect, type RefObject } from 'react'

/** Meia coluna: pela largura real do cartão na grade (`span 6`); sem layout (jsdom), pelas classes responsivas. */
function ehMeiaColuna(f: Element): boolean {
  const fim = getComputedStyle(f).gridColumnEnd
  if (fim && fim !== 'auto') return fim === 'span 6'
  return f.classList.contains('lg:col-span-6') || f.classList.contains('xl:col-span-6')
}

/**
 * Grade de cartões sem vaga em branco (K-625). Simula o fluxo da linha: duas meias colunas seguidas dividem a
 * linha; um cartão largo (`data-largo`) ocupa a linha só. A meia coluna que ficaria sozinha na linha (ao lado de
 * um largo, a última de uma corrida ímpar ou a única da seção) também ocupa a largura toda (`data-par-largo`,
 * estilo em `tokens.css`). Sem masonry, sem reordenar.
 *
 * Roda em `useLayoutEffect`, em `MutationObserver` (microtarefa, antes da pintura) e ao redimensionar: quando o
 * cartão vira largo, expande, troca de modo ou a janela cruza um ponto de quebra, o par muda sem piscar.
 */
export function useGradeSemVazios(grade: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = grade.current
    if (!el) return
    const ajustar = () => {
      const filhos = Array.from(el.children)
      for (const f of filhos) f.removeAttribute('data-par-largo')
      let pendente: Element | null = null
      const sozinho = () => {
        if (pendente) pendente.setAttribute('data-par-largo', '')
        pendente = null
      }
      for (const f of filhos) {
        if (!f.hasAttribute('data-largo') && ehMeiaColuna(f)) {
          if (pendente) pendente = null
          else pendente = f
          continue
        }
        sozinho()
      }
      sozinho()
    }
    ajustar()
    const filhos = new MutationObserver(ajustar)
    filhos.observe(el, { childList: true })
    const largos = new MutationObserver(ajustar)
    largos.observe(el, { subtree: true, attributes: true, attributeFilter: ['data-largo'] })
    window.addEventListener('resize', ajustar)
    return () => {
      filhos.disconnect()
      largos.disconnect()
      window.removeEventListener('resize', ajustar)
    }
  }, [grade])
}
