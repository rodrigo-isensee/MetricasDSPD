import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from '../ApontamentoPage'
import { RESPOSTA_FICTICIA } from '../fixture'
import type { FonteApontamento, RespostaApontamento } from '../types'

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

const comAtipicos = (n: number): RespostaApontamento => ({
  ...RESPOSTA_FICTICIA,
  kpis: { ...RESPOSTA_FICTICIA.kpis, atipicos: n },
})

describe('K-673: texto acessível do KPI "possível erro de apontamento"', () => {
  it.each([
    [1, 'Possível erro de apontamento: 1 apontamento'],
    [2, 'Possível erro de apontamento: 2 apontamentos'],
    [0, 'Possível erro de apontamento: 0 apontamentos'],
  ])('com n = %i o texto para leitor de tela diz "%s"', async (n, texto) => {
    renderizar(comAtipicos(n))
    const kpi = await screen.findByTestId('kpi-atipicos')
    await waitFor(() => expect(within(kpi).getByText(texto)).toBeInTheDocument())
    if (n === 1) expect(kpi).not.toHaveTextContent('1 apontamentos')
  })
})
