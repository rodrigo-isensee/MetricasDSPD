import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { respostaVazia } from './fixture'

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
})
