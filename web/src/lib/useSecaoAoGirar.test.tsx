import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSecaoAoGirar } from './useSecaoAoGirar'

function Pagina() {
  useSecaoAoGirar()
  return (
    <main>
      <h2 id="a">Tempo</h2>
      <h2 id="b">Fluxo</h2>
    </main>
  )
}

function posicionar(topos: Record<string, number>) {
  for (const [id, top] of Object.entries(topos)) {
    const el = document.getElementById(id)!
    el.getBoundingClientRect = () => ({ top, bottom: top + 20 }) as DOMRect
    el.scrollIntoView = vi.fn()
  }
}

describe('useSecaoAoGirar (F12-CA-8)', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 0
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('depois de orientationchange traz o h2 que estava no topo de volta ao topo', () => {
    render(<Pagina />)
    posicionar({ a: -300, b: 2 })
    act(() => {
      window.dispatchEvent(new Event('scroll'))
      window.dispatchEvent(new Event('orientationchange'))
    })
    expect(document.getElementById('b')!.scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    expect(document.getElementById('a')!.scrollIntoView).not.toHaveBeenCalled()
  })

  it('resize com largura nova restaura; resize só de altura não mexe na rolagem', () => {
    render(<Pagina />)
    posicionar({ a: 0, b: 500 })
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(document.getElementById('a')!.scrollIntoView).not.toHaveBeenCalled()
    const larg = window.innerWidth
    vi.stubGlobal('innerWidth', larg + 300)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(document.getElementById('a')!.scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('h2 parado na folga do scroll-padding-top (chegada pelo indice) e o guardado, nao o anterior', () => {
    document.documentElement.style.scrollPaddingTop = '64px'
    try {
      render(<Pagina />)
      posicionar({ a: -600, b: 64 })
      act(() => {
        window.dispatchEvent(new Event('scroll'))
        window.dispatchEvent(new Event('orientationchange'))
      })
      expect(document.getElementById('b')!.scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
      expect(document.getElementById('a')!.scrollIntoView).not.toHaveBeenCalled()
    } finally {
      document.documentElement.style.removeProperty('scroll-padding-top')
    }
  })
})
