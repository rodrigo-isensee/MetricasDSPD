import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import type { Dominio, OpcoesFiltro } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

afterEach(() => window.localStorage.clear())

const SETORES = [
  { id: 'ciencia-de-dados', nome: 'Ciência de Dados' },
  { id: 'plataformas', nome: 'Plataformas' },
]

class Fonte extends MockFonteMetricas {
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    const r = await super.opcoesFiltro(dominio)
    if (r.dominio !== 'businessmap') return r
    return { ...r, setores: SETORES }
  }
}

const bloco = (id: 'resumo-fluxo' | 'resumo-sustentacao') =>
  screen.findByTestId(id, undefined, { timeout: limiteEspera(8000) })
const busca = (r: { roteador: { state: { location: { search: string } } } }) =>
  new URLSearchParams(r.roteador.state.location.search)
const espera = { timeout: limiteEspera(8000) }

describe('Resumo: aviso de setor ativo (K-924)', () => {
  it('Fluxo: com setor mostra o status com o nome e "Ver todos os setores" tira o setor da URL', async () => {
    const r = renderizarApp('/operacional?setor=plataformas', new Fonte())
    const fluxo = await bloco('resumo-fluxo')
    const aviso = await within(fluxo).findByTestId('aviso-setor-ativo-fluxo', undefined, espera)
    expect(aviso).toHaveTextContent(
      'Filtrado por setor: Plataformas. Os números abaixo valem só para ele.',
    )
    await userEvent.click(within(aviso).getByRole('button', { name: 'Ver todos os setores' }))
    await waitFor(() => expect(busca(r).has('setor')).toBe(false))
    expect(within(fluxo).queryByTestId('aviso-setor-ativo-fluxo')).toBeNull()
  })

  it('Fluxo: sem setor não mostra o aviso', async () => {
    renderizarApp('/operacional', new Fonte())
    const fluxo = await bloco('resumo-fluxo')
    await within(fluxo).findByRole('button', { name: 'Setor: Todos' }, espera)
    expect(within(fluxo).queryByTestId('aviso-setor-ativo-fluxo')).toBeNull()
    expect(within(fluxo).queryByText('Ver todos os setores')).toBeNull()
  })

  it('Fluxo: setor único igual a todas as opções vale como todos (IF-006) e não mostra o aviso', async () => {
    const f = new Fonte()
    const original = f.opcoesFiltro.bind(f)
    f.opcoesFiltro = (async (d: Dominio) => {
      const r = await original(d)
      return r.dominio === 'businessmap'
        ? { ...r, setores: [{ id: 'plataformas', nome: 'Plataformas' }] }
        : r
    }) as typeof f.opcoesFiltro
    renderizarApp('/operacional?setor=plataformas', f)
    const fluxo = await bloco('resumo-fluxo')
    await within(fluxo).findByRole('button', { name: 'Setor: Todos' }, espera)
    expect(within(fluxo).queryByTestId('aviso-setor-ativo-fluxo')).toBeNull()
  })

  it('Sustentação: com sust_setor mostra o status e "Ver todos os setores" tira só o sust_setor', async () => {
    const r = renderizarApp('/operacional?sust_setor=plataformas&setor=plataformas', new Fonte())
    const sust = await bloco('resumo-sustentacao')
    const aviso = await within(sust).findByTestId(
      'aviso-setor-ativo-sustentacao',
      undefined,
      espera,
    )
    expect(aviso).toHaveTextContent('Filtrado por setor: Plataformas.')
    await userEvent.click(within(aviso).getByRole('button', { name: 'Ver todos os setores' }))
    await waitFor(() => expect(busca(r).has('sust_setor')).toBe(false))
    expect(busca(r).get('setor')).toBe('plataformas')
  })

  it('Sustentação: sem setor não mostra o aviso', async () => {
    renderizarApp('/operacional', new Fonte())
    const sust = await bloco('resumo-sustentacao')
    await within(sust).findByRole('button', { name: 'Setor: Todos' }, espera)
    expect(within(sust).queryByTestId('aviso-setor-ativo-sustentacao')).toBeNull()
  })
  it('Fluxo: "Ver todos" tira só o setor do bloco e mantém sust_setor e equipe na URL (QA K-924)', async () => {
    const r = renderizarApp(
      '/operacional?setor=plataformas&sust_setor=plataformas&equipe=fluig',
      new Fonte(),
    )
    const fluxo = await bloco('resumo-fluxo')
    const aviso = await within(fluxo).findByTestId('aviso-setor-ativo-fluxo', undefined, espera)
    await userEvent.click(within(aviso).getByRole('button', { name: 'Ver todos os setores' }))
    await waitFor(() => expect(busca(r).has('setor')).toBe(false))
    expect(busca(r).get('sust_setor')).toBe('plataformas')
    expect(busca(r).get('equipe')).toBe('fluig')
  })

  it('Fluxo: com 2 de 3 setores diz "Filtrado por 2 setores." sem listar nomes (CA-45)', async () => {
    const f = new Fonte()
    const original = f.opcoesFiltro.bind(f)
    f.opcoesFiltro = (async (d: Dominio) => {
      const r = await original(d)
      return r.dominio === 'businessmap'
        ? { ...r, setores: [...SETORES, { id: 'infra', nome: 'Infraestrutura' }] }
        : r
    }) as typeof f.opcoesFiltro
    renderizarApp('/operacional?setor=plataformas,infra', f)
    const fluxo = await bloco('resumo-fluxo')
    const aviso = await within(fluxo).findByTestId('aviso-setor-ativo-fluxo', undefined, espera)
    expect(aviso).toHaveTextContent('Filtrado por 2 setores. Os números abaixo valem só para eles.')
    expect(aviso).not.toHaveTextContent('Plataformas')
    expect(aviso).not.toHaveTextContent('Infraestrutura')
    expect(within(aviso).getByRole('button', { name: 'Ver todos os setores' })).toBeTruthy()
  })
})
