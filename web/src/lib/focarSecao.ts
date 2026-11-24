/**
 * Leva o foco ao título da seção `id`, do mesmo jeito para quem pede (o "Ir para") e para quem reage ao hash (o
 * shell). Dois caminhos com escolhas diferentes mandavam o mesmo link a dois destinos (A5/A2 do review da F11).
 * "Mais métricas" é um <details>: o título dele é a summary, recolhido ou aberto. Devolve false se a seção não existe.
 */
export function focarSecao(id: string): boolean {
  const secao = document.getElementById(id)
  if (!secao) return false
  secao.scrollIntoView({ block: 'start' })
  const titulo =
    secao.querySelector<HTMLElement>(':scope > summary') ??
    secao.querySelector<HTMLElement>('[data-cartao-titulo]') ??
    secao
  titulo.focus({ preventScroll: true })
  return true
}
