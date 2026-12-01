/**
 * Leva o foco ao título da seção `id`, do mesmo jeito para quem pede (o "Ir para") e para quem reage ao hash (o
 * shell). Dois caminhos com escolhas diferentes mandavam o mesmo link a dois destinos (A5/A2 do review da F11).
 * "Mais métricas" é um <details>: o título dele é a summary, recolhido ou aberto. Devolve false se a seção não existe.
 */
export function focarSecao(id: string): boolean {
  const secao = document.getElementById(id)
  if (!secao) return false
  secao.scrollIntoView({ block: 'start' })
  // Âncora de métrica oculta, que não deixa marca no painel (K-539 A3): ela não recebe foco; a faixa do topo explica e traz o Mostrar todas.
  if (secao.hasAttribute('data-ancora-oculta')) {
    const mostrar = document.querySelector<HTMLElement>(
      '[data-testid="faixa-ocultas"] [data-mostrar-todas]',
    )
    if (mostrar) {
      // A faixa fica acima da âncora e fora da tela: rola até ela para o foco não sumir (WCAG 2.4.7).
      document.querySelector('[data-testid="faixa-ocultas"]')?.scrollIntoView({ block: 'start' })
      mostrar.focus({ preventScroll: true })
      return true
    }
  }
  const titulo =
    secao.querySelector<HTMLElement>(':scope > summary') ??
    secao.querySelector<HTMLElement>('[data-cartao-titulo]') ??
    secao
  titulo.focus({ preventScroll: true })
  return true
}
