import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { respostaVazia } from './fixture'
import { textoDoVazio as corpoDoVazio } from './textos'

afterEach(cleanup)

async function textoDoVazio(url: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter(
    [
      {
        path: '*',
        element: <ApontamentoPage fonte={{ buscar: () => Promise.resolve(respostaVazia()) }} />,
      },
    ],
    { initialEntries: [url] },
  )
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  const vazio = await screen.findByTestId('estado-vazio-AP')
  return vazio.textContent
}

const BASE = '/operacional/apontamento'
const JANELA = 'O mapa dia a dia abaixo usa a janela própria dele.'

describe('K-739 A5, CA-18: texto do vazio do modo ativo, citando só os filtros aplicados', () => {
  it('modo Por projeto com projeto', async () => {
    const t = await textoDoVazio(`${BASE}?modo=projeto&projeto=1`)
    expect(t).toContain(`Nenhum apontamento atende ao projeto escolhido neste período. ${JANELA}`)
  })

  it('modo Por setor e equipe com setor e equipe cita os dois e o vínculo do card', async () => {
    const t = await textoDoVazio(`${BASE}?modo=equipe&setor=1&equipe=portal`)
    expect(t).toContain(
      `Nenhum apontamento atende ao setor e à equipe escolhidos neste período. A equipe vale pelo card em que a hora foi lançada. ${JANELA}`,
    )
  })

  it('só setor cita só o setor, sem a frase da equipe', async () => {
    const t = await textoDoVazio(`${BASE}?modo=equipe&setor=1`)
    expect(t).toContain('atende ao setor escolhido neste período.')
    expect(t).not.toContain('A equipe vale')
  })

  it('só equipe cita só a equipe', async () => {
    const t = await textoDoVazio(`${BASE}?modo=equipe&equipe=portal`)
    expect(t).toContain('atende à equipe escolhida neste período.')
  })

  it('sem filtro de recorte, o texto genérico', async () => {
    const t = await textoDoVazio(BASE)
    expect(t).toContain('Nenhum apontamento atende aos filtros atuais.')
  })

  it('K-865: só equipe diz também que a equipe vale pelo card', async () => {
    const t = await textoDoVazio(`${BASE}?modo=equipe&equipe=portal`)
    expect(t).toContain(
      `Nenhum apontamento atende à equipe escolhida neste período. A equipe vale pelo card em que a hora foi lançada. ${JANELA}`,
    )
  })

  it('K-865: modo Por setor e equipe sem filtro de recorte cai no texto genérico, sem a frase da equipe', async () => {
    const t = await textoDoVazio(`${BASE}?modo=equipe`)
    expect(t).toContain('Nenhum apontamento atende aos filtros atuais.')
    expect(t).not.toContain('A equipe vale')
    expect(t).not.toContain('neste período')
  })

  it('K-865: modo Por projeto com setor e equipe residuais na URL e sem projeto cai no genérico', async () => {
    const t = await textoDoVazio(`${BASE}?modo=projeto&setor=1&equipe=portal`)
    expect(t).toContain('Nenhum apontamento atende aos filtros atuais.')
    expect(t).not.toContain('setor')
    expect(t).not.toContain('A equipe vale')
  })

  it('K-865: modo Por projeto com projeto e filtros residuais cita só o projeto', async () => {
    const t = await textoDoVazio(`${BASE}?modo=projeto&projeto=1&setor=1&equipe=portal`)
    expect(t).toContain(`Nenhum apontamento atende ao projeto escolhido neste período. ${JANELA}`)
    expect(t).not.toContain('setor escolhido')
    expect(t).not.toContain('A equipe vale')
  })
})

describe('K-865: corpo do vazio por modo, sem passar pela URL (filtros residuais)', () => {
  it('modo projeto ignora setor e equipe: sem projeto, o genérico; com projeto, só o projeto', () => {
    expect(corpoDoVazio('projeto', { projeto: false, setor: true, equipe: true })).toBe(
      corpoDoVazio('projeto', { projeto: false, setor: false, equipe: false }),
    )
    const t = corpoDoVazio('projeto', { projeto: true, setor: true, equipe: true })
    expect(t).toContain('ao projeto escolhido')
    expect(t).not.toMatch(/setor|A equipe vale/)
  })

  it('modo equipe sem setor nem equipe é o genérico; só equipe traz a frase do vínculo', () => {
    const generico = corpoDoVazio('projeto', { projeto: false, setor: false, equipe: false })
    expect(corpoDoVazio('equipe', { projeto: true, setor: false, equipe: false })).toBe(generico)
    expect(corpoDoVazio('equipe', { projeto: false, setor: false, equipe: true })).toContain(
      'A equipe vale pelo card',
    )
  })
})
