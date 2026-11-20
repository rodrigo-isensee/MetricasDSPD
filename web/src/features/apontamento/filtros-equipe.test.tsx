import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProvedorMemoriaFiltros, useMemoriaAtual } from '@/features/filtros/memoria'
import { useFiltrosApontamento } from './filtros'

/**
 * Equipe nos filtros da aba, no nível do hook (110, E8, CA-110-E8-19 e 20): ramos que as telas só alcançam
 * em combinações raras (várias equipes na URL, chip de um valor, equipe que já saiu da URL).
 */
function montar(url: string, doFluxo?: readonly string[]) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ProvedorMemoriaFiltros>
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    </ProvedorMemoriaFiltros>
  )
  return renderHook(() => ({ uso: useFiltrosApontamento(doFluxo), local: useLocation() }), {
    wrapper,
  })
}

describe('equipe nos filtros do Apontamento', () => {
  it('equipe fora das opções sai da URL e a que existe fica, com o aviso', () => {
    const { result } = montar('/x?equipe=fluig,dados', ['fluig'])
    act(() => result.current.uso.ignorarEquipesForaDe(['fluig']))
    expect(new URLSearchParams(result.current.local.search).get('equipe')).toBe('fluig')
    expect(result.current.uso.invalidos).toContain('Equipe')
  })

  it('remover um valor de equipe tira só ele da URL', () => {
    const { result } = montar('/x?equipe=fluig,erp-protheus', ['fluig', 'erp-protheus'])
    act(() => result.current.uso.remover('equipe', 'fluig'))
    expect(new URLSearchParams(result.current.local.search).get('equipe')).toBe('erp-protheus')
  })

  it('remover um valor de equipe que não está na URL não quebra nem cria equipe', () => {
    const { result } = montar('/x', ['fluig'])
    act(() => result.current.uso.remover('equipe', 'fluig'))
    expect(new URLSearchParams(result.current.local.search).has('equipe')).toBe(false)
  })

  it('sem a lista do fluxo (carregando ou com erro) nenhuma equipe é levada à memória', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ProvedorMemoriaFiltros>
        <MemoryRouter initialEntries={['/x']}>{children}</MemoryRouter>
      </ProvedorMemoriaFiltros>
    )
    const { result } = renderHook(
      () => ({
        uso: useFiltrosApontamento(undefined),
        local: useLocation(),
        memoria: useMemoriaAtual(),
      }),
      { wrapper },
    )
    act(() => result.current.uso.definirLista('equipe', ['fluig']))
    expect(new URLSearchParams(result.current.local.search).get('equipe')).toBe('fluig')
    expect(result.current.memoria.equipe).toBeUndefined()
  })
})
