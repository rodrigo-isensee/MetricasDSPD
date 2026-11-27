import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

function com(atipicos: number): RespostaApontamento {
  return { ...RESPOSTA_FICTICIA, kpis: { ...RESPOSTA_FICTICIA.kpis, atipicos } }
}

async function renderizar(resposta: RespostaApontamento) {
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
  const cartao = await screen.findByTestId('metrica-AP-KPIS')
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return cartao
}

describe('K-673: KPI de possível erro de apontamento', () => {
  it('n = 1: o texto acessível usa o singular "1 apontamento"', async () => {
    const kpi = within(await renderizar(com(1))).getByTestId('kpi-atipicos')
    expect(kpi).toHaveTextContent('Possível erro de apontamento: 1 apontamento')
    expect(kpi).not.toHaveTextContent('1 apontamentos')
  })

  it('n = 2: o texto acessível usa o plural', async () => {
    const kpi = within(await renderizar(com(2))).getByTestId('kpi-atipicos')
    expect(kpi).toHaveTextContent('Possível erro de apontamento: 2 apontamentos')
  })
})
