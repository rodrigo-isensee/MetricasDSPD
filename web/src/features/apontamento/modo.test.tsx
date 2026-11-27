import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProvedorMemoriaFiltros, useMemoriaAtual } from '@/features/filtros/memoria'
import { consultaParaQuery } from './api'
import { lerFiltros, useFiltrosApontamento } from './filtros'

const ler = (q: string) => lerFiltros(new URLSearchParams(q))

describe('modo na URL (K-600 L5a)', () => {
  it('modo válido vale e tira da consulta o filtro do outro modo, avisando pelo rótulo', () => {
    const p = ler('modo=projeto&equipe=a&setor=s&tipo=7')
    expect(p.consulta).toMatchObject({ modo: 'projeto', tipo: ['7'] })
    expect(p.consulta.equipe).toBeUndefined()
    expect(p.consulta.setor).toBeUndefined()
    expect(p.invalidos).toEqual(['Setor', 'Equipe'])
    const e = ler('modo=equipe&projeto=9&equipe=a')
    expect(e.consulta.modo).toBe('equipe')
    expect(e.consulta.projeto).toBeUndefined()
    expect(e.consulta.equipe).toEqual(['a'])
  })

  it('link antigo com projeto e equipe juntos, sem modo, abre em setor e equipe e avisa do projeto', () => {
    const l = ler('projeto=9&equipe=a')
    expect(l.consulta.modo).toBe('equipe')
    expect(l.consulta.projeto).toBeUndefined()
    expect(l.consulta.equipe).toEqual(['a'])
    expect(l.invalidos).toEqual(['Projeto'])
    expect(l.linkAntigo).toEqual(['9'])
  })

  it('link com modo explícito não é link antigo: o projeto do outro modo só é avisado pelo rótulo', () => {
    const l = ler('modo=equipe&projeto=9&equipe=a')
    expect(l.linkAntigo).toBeUndefined()
    expect(l.invalidos).toEqual(['Projeto'])
    expect(ler('modo=projeto&projeto=9').linkAntigo).toBeUndefined()
    expect(ler('projeto=9').linkAntigo).toBeUndefined()
  })

  it('sem modo e sem mistura infere o modo sem aviso; sem filtro vale Por projeto', () => {
    expect(ler('setor=s').consulta.modo).toBe('equipe')
    expect(ler('projeto=9').consulta).toMatchObject({ modo: 'projeto', projeto: ['9'] })
    const vazio = ler('')
    expect(vazio.consulta.modo).toBe('projeto')
    expect(vazio.invalidos).toEqual([])
  })

  it('modo desconhecido é descartado sem eco do valor', () => {
    const l = ler('modo=Maria&equipe=a')
    expect(l.consulta.modo).toBe('equipe')
    expect(l.invalidos).toEqual(['Recortar por'])
  })

  it('a consulta sempre sai com modo, mesmo sem filtro', () => {
    expect(new URLSearchParams(consultaParaQuery(ler('').consulta)).get('modo')).toBe('projeto')
    expect(new URLSearchParams(consultaParaQuery(ler('equipe=a').consulta)).get('modo')).toBe(
      'equipe',
    )
  })
})

function montar(url: string, equipesDoFluxo?: readonly string[]) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ProvedorMemoriaFiltros>
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    </ProvedorMemoriaFiltros>
  )
  return renderHook(
    () => ({
      uso: useFiltrosApontamento(equipesDoFluxo),
      local: useLocation(),
      memoria: useMemoriaAtual(),
    }),
    { wrapper },
  )
}
const busca = (r: { current: { local: { search: string } } }) =>
  new URLSearchParams(r.current.local.search)

describe('trocar de modo (K-600 L5a)', () => {
  it('limpa só os filtros do outro modo e mantém os comuns', () => {
    const { result } = montar('/x?modo=equipe&setor=s&equipe=a&tipo=7&de=2026-01-01&ate=2026-01-31')
    act(() => result.current.uso.definirModo('projeto'))
    const p = busca(result)
    expect(p.get('modo')).toBe('projeto')
    expect(p.has('setor') || p.has('equipe')).toBe(false)
    expect([p.get('tipo'), p.get('de'), p.get('ate')]).toEqual(['7', '2026-01-01', '2026-01-31'])
    act(() => result.current.uso.definirLista('projeto', ['9']))
    act(() => result.current.uso.definirModo('equipe'))
    expect(busca(result).get('modo')).toBe('equipe')
    expect(busca(result).has('projeto')).toBe(false)
    expect(busca(result).get('tipo')).toBe('7')
  })

  it('"Limpar filtros" mantém o modo, mesmo o inferido de link sem modo', () => {
    const { result } = montar('/x?equipe=a&tipo=7')
    act(() => result.current.uso.limpar())
    expect([...busca(result).entries()]).toEqual([['modo', 'equipe']])
  })

  it('ir para Por projeto apaga a equipe da memória do fluxo (CA-110-E8-20)', () => {
    const { result } = montar('/x?modo=equipe', ['a'])
    act(() => result.current.uso.definirLista('equipe', ['a']))
    expect(result.current.memoria.equipe).toBe('a')
    act(() => result.current.uso.definirModo('projeto'))
    expect(result.current.memoria.equipe).toBeUndefined()
  })

  it('ir para Por setor e equipe não mexe na memória da equipe', () => {
    const { result } = montar('/x?modo=projeto', ['a'])
    act(() => result.current.uso.definirLista('equipe', ['a']))
    act(() => result.current.uso.definirModo('equipe'))
    expect(result.current.memoria.equipe).toBe('a')
  })
})
