import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMediaQuery } from './useMediaQuery'

type Ouvinte = () => void

/** `matchMedia` falso: guarda o ouvinte de `change` e deixa o teste mudar o resultado. */
function instalarMatchMedia(inicial: boolean) {
  const estado = { matches: inicial }
  const ouvintes = new Set<Ouvinte>()
  const mq = {
    get matches() {
      return estado.matches
    },
    addEventListener: vi.fn((_: string, f: Ouvinte) => ouvintes.add(f)),
    removeEventListener: vi.fn((_: string, f: Ouvinte) => ouvintes.delete(f)),
  }
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mq),
  )
  return {
    mq,
    ouvintes,
    mudar(valor: boolean) {
      estado.matches = valor
      ouvintes.forEach((f) => f())
    },
  }
}

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('devolve o resultado atual da consulta e acompanha a mudança da tela', () => {
    const tela = instalarMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(max-width: 600px)'))
    expect(result.current).toBe(false)
    expect(tela.mq.addEventListener).toHaveBeenCalledWith('change', expect.any(Function))

    act(() => tela.mudar(true))
    expect(result.current).toBe(true)
  })

  it('remove o ouvinte ao desmontar', () => {
    const tela = instalarMatchMedia(true)
    const { unmount } = renderHook(() => useMediaQuery('(max-width: 600px)'))
    expect(tela.ouvintes.size).toBe(1)
    unmount()
    expect(tela.mq.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    expect(tela.ouvintes.size).toBe(0)
  })

  it('sem matchMedia (ambiente sem tela), vale false e a limpeza não faz nada', () => {
    vi.stubGlobal('matchMedia', undefined)
    const { result, unmount } = renderHook(() => useMediaQuery('(max-width: 600px)'))
    expect(result.current).toBe(false)
    expect(() => unmount()).not.toThrow()
  })

  it('na renderização no servidor (sem tela), vale false mesmo que a consulta case no navegador', () => {
    instalarMatchMedia(true)
    function Sonda() {
      return <span>{String(useMediaQuery('(max-width: 600px)'))}</span>
    }
    expect(renderToString(<Sonda />)).toContain('false')
  })
})
