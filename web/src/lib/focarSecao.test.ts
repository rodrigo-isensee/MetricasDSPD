import { afterEach, describe, expect, it, vi } from 'vitest'
import { focarSecao } from './focarSecao'

describe('focarSecao', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('sem a seção no DOM não faz nada e devolve false', () => {
    expect(focarSecao('nao-existe')).toBe(false)
  })

  it('foca o título do cartão da seção, com preventScroll, e rola até ela', () => {
    document.body.innerHTML =
      '<section id="s"><h2 id="t" tabindex="-1" data-cartao-titulo>T</h2></section>'
    const rolar = vi.fn()
    Element.prototype.scrollIntoView = rolar
    expect(focarSecao('s')).toBe(true)
    expect(document.getElementById('t')).toHaveFocus()
    expect(rolar).toHaveBeenCalledWith({ block: 'start' })
  })

  it('num <details> aberto ou recolhido o foco vai à summary, não à primeira subseção', () => {
    document.body.innerHTML =
      '<details id="d" open><summary tabindex="0">S</summary><h2 tabindex="-1" data-cartao-titulo>Sub</h2></details>'
    Element.prototype.scrollIntoView = () => {}
    focarSecao('d')
    expect(document.querySelector('summary')).toHaveFocus()
  })

  it('sem título, o foco vai à própria seção', () => {
    document.body.innerHTML = '<section id="s" tabindex="-1"></section>'
    Element.prototype.scrollIntoView = () => {}
    focarSecao('s')
    expect(document.getElementById('s')).toHaveFocus()
  })
})
