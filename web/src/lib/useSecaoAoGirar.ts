import { useEffect } from 'react'

/** Folga (px) somada ao scroll-padding-top para o título parado no topo contar como "o do topo". */
const FOLGA_TOPO = 8

/** O scroll-padding-top real do elemento de rolagem (html): é onde o h2 para ao chegar pelo índice. */
function scrollPaddingTop(): number {
  const valor = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  return Number.isFinite(valor) ? valor : 0
}

/** O último h2 da página cujo topo já passou da borda de cima: o título da seção que está no topo. */
function h2DoTopo(): HTMLElement | null {
  let achado: HTMLElement | null = null
  const limiar = scrollPaddingTop() + FOLGA_TOPO
  for (const h2 of document.querySelectorAll<HTMLElement>('main h2')) {
    if (h2.getBoundingClientRect().top > limiar) break
    achado = h2
  }
  return achado
}

/**
 * F12e (F12-CA-8): ao girar o aparelho a largura muda, o texto reflui e a rolagem fica noutro ponto; sem isto a
 * pessoa perde a seção em que estava. Guarda o h2 do topo enquanto ela rola e, depois de `orientationchange` ou
 * de um `resize` com largura nova, leva esse h2 de volta ao topo (o scroll-padding-top da página cuida do
 * cabeçalho). `resize` só de altura (barra de endereço do celular) é ignorado, para não puxar a rolagem.
 */
export function useSecaoAoGirar(): void {
  useEffect(() => {
    let guardado = h2DoTopo()
    let largura = window.innerWidth
    let girando = false
    const medir = () => {
      if (!girando) guardado = h2DoTopo()
    }
    const restaurar = () => {
      girando = true
      requestAnimationFrame(() => {
        if (guardado?.isConnected) guardado.scrollIntoView({ block: 'start' })
        girando = false
      })
    }
    const aoRedimensionar = () => {
      if (window.innerWidth === largura) return
      largura = window.innerWidth
      restaurar()
    }
    window.addEventListener('scroll', medir, { passive: true })
    window.addEventListener('orientationchange', restaurar)
    window.addEventListener('resize', aoRedimensionar)
    return () => {
      window.removeEventListener('scroll', medir)
      window.removeEventListener('orientationchange', restaurar)
      window.removeEventListener('resize', aoRedimensionar)
    }
  }, [])
}
