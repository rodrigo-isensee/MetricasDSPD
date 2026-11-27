import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProvedorMemoriaFiltros, useMemoriaAtual } from '@/features/filtros/memoria'
import { filtrosAtivos, useFiltrosApontamento } from './filtros'
import { useTrocaModo } from './useTrocaModo'

function montar(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ProvedorMemoriaFiltros>
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    </ProvedorMemoriaFiltros>
  )
  return renderHook(
    () => {
      const uso = useFiltrosApontamento(['a'])
      const ativos = filtrosAtivos(uso.consulta, undefined)
      return { uso, t: useTrocaModo(uso, ativos), local: useLocation(), memoria: useMemoriaAtual() }
    },
    { wrapper },
  )
}

describe('Desfazer da troca de modo (K-600 L5b2)', () => {
  it('volta à busca de antes e devolve a equipe à memória do fluxo (CA-110-E8-20)', () => {
    const { result } = montar('/x?modo=equipe')
    act(() => result.current.uso.definirLista('equipe', ['a']))
    expect(result.current.memoria.equipe).toBe('a')
    act(() => result.current.t.trocar('projeto'))
    expect(result.current.local.search).toBe('?modo=projeto')
    expect(result.current.memoria.equipe).toBeUndefined()
    act(() => result.current.t.desfazer())
    expect(result.current.local.search).toBe('?modo=equipe&equipe=a')
    expect(result.current.memoria.equipe).toBe('a')
    expect(result.current.t.troca).toBeNull()
  })

  it('o Desfazer de uma troca sem equipe não inventa equipe na memória', () => {
    const { result } = montar('/x?modo=projeto')
    act(() => result.current.t.trocar('equipe'))
    act(() => result.current.t.desfazer())
    expect(result.current.local.search).toBe('?modo=projeto')
    expect(result.current.memoria.equipe).toBeUndefined()
  })
})
