import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento } from './types'

const TEXTO =
  'Os meses contam só as horas das pessoas do time. As horas e os apontamentos de outra área e sem pessoa identificada ficam apenas nos totais do topo, por isso a soma dos meses pode ser menor que eles.'

describe('K-774: nota da capacidade mensal', () => {
  it('explica junto da tabela e na nota Como é calculado por que a soma dos meses fica abaixo dos totais', async () => {
    const fonte: FonteApontamento = { buscar: () => Promise.resolve(RESPOSTA_FICTICIA) }
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const roteador = createMemoryRouter(
      [{ path: '*', element: <ApontamentoPage fonte={fonte} /> }],
      { initialEntries: ['/operacional/apontamento'] },
    )
    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={roteador} />
      </QueryClientProvider>,
    )
    const el = await screen.findByTestId('metrica-AP-CAPACIDADE-MENSAL')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    const c = within(el)
    expect(c.getByTestId('nota-meses-so-time')).toHaveTextContent(TEXTO)
    expect(el.textContent.split(TEXTO).length).toBe(3)
  })
})
