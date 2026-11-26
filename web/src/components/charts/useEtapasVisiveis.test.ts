import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useEtapasVisiveis } from './useEtapasVisiveis'

const ARMAZEM = 'etapas-teste'
const CHAVES = ['a', 'b', 'c']

afterEach(() => {
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

describe('useEtapasVisiveis: leitura do sessionStorage', () => {
  it('restaura as etapas escondidas guardadas na aba', () => {
    window.sessionStorage.setItem(ARMAZEM, JSON.stringify(['b']))
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect([...result.current.escondidas]).toEqual(['b'])
  })

  it('sem nada guardado, todas as etapas ficam visíveis', () => {
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect(result.current.escondidas.size).toBe(0)
  })

  it.each([
    ['JSON quebrado', '{nao-e-json'],
    ['valor que não é lista', JSON.stringify({ a: true })],
  ])('conteúdo inválido (%s) cai no conjunto vazio', (_nome, bruto) => {
    window.sessionStorage.setItem(ARMAZEM, bruto)
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect(result.current.escondidas.size).toBe(0)
  })

  it('itens que não são texto são descartados e os válidos permanecem', () => {
    window.sessionStorage.setItem(ARMAZEM, JSON.stringify([1, null, 'a', { x: 1 }]))
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect([...result.current.escondidas]).toEqual(['a'])
  })

  it('sessionStorage que lança erro na leitura não quebra a tela', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect(result.current.escondidas.size).toBe(0)
  })
})

describe('useEtapasVisiveis: gravação e alternância', () => {
  it('grava a escolha no sessionStorage ao alternar', () => {
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    act(() => result.current.alternar('a'))
    expect([...result.current.escondidas]).toEqual(['a'])
    expect(JSON.parse(window.sessionStorage.getItem(ARMAZEM) ?? '[]')).toEqual(['a'])
    act(() => result.current.alternar('a'))
    expect(result.current.escondidas.size).toBe(0)
  })

  it('sessionStorage que lança erro na gravação mantém a escolha só na tela', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio')
    })
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    act(() => result.current.alternar('b'))
    expect([...result.current.escondidas]).toEqual(['b'])
    act(() => result.current.mostrarTodas())
    expect(result.current.escondidas.size).toBe(0)
  })

  it('nunca esconde todas as etapas', () => {
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, ['a', 'b']))
    act(() => result.current.alternar('a'))
    act(() => result.current.alternar('b'))
    expect([...result.current.escondidas]).toEqual(['a'])
  })

  it('se o guardado cobre todas as chaves atuais, mostra todas', () => {
    window.sessionStorage.setItem(ARMAZEM, JSON.stringify(['a', 'b']))
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, ['a', 'b']))
    expect(result.current.escondidas.size).toBe(0)
  })

  it('ignora chaves guardadas que não existem mais', () => {
    window.sessionStorage.setItem(ARMAZEM, JSON.stringify(['zzz', 'c']))
    const { result } = renderHook(() => useEtapasVisiveis(ARMAZEM, CHAVES))
    expect([...result.current.escondidas]).toEqual(['c'])
  })
})
