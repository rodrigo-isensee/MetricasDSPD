import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

function comPessoas(n: number): RespostaApontamento {
  return { ...RESPOSTA_FICTICIA, kpis: { ...RESPOSTA_FICTICIA.kpis, pessoasAtivas: n } }
}

function renderizar(resposta: RespostaApontamento) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(resposta) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: ['/operacional/apontamento'],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

describe('K-730 (P-S4-1): cabeçalho do recorte pequeno', () => {
  it.each([
    [1, 'Este recorte tem 1 pessoa: o que se vê é o apontamento dela, não esforço nem meta.'],
    [2, 'Este recorte tem 2 pessoas: o que se vê é o apontamento delas, não esforço nem meta.'],
    [3, 'Este recorte tem 3 pessoas: o que se vê é o apontamento delas, não esforço nem meta.'],
  ])('com %i pessoa(s) a frase aparece no cabeçalho', async (n, frase) => {
    renderizar(comPessoas(n))
    expect(await screen.findByTestId('aviso-recorte-pequeno')).toHaveTextContent(frase)
  })

  it('com 4 pessoas ou mais não aparece', async () => {
    renderizar(comPessoas(4))
    await screen.findByTestId('periodo-dos-dados')
    expect(screen.queryByTestId('aviso-recorte-pequeno')).toBeNull()
  })

  it('com 0 pessoas não aparece (fronteira de baixo)', async () => {
    renderizar(comPessoas(0))
    await screen.findByTestId('periodo-dos-dados')
    expect(screen.queryByTestId('aviso-recorte-pequeno')).toBeNull()
  })
})
