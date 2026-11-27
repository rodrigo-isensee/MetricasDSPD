import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { fonteFicticia } from './fixture'

describe('K-672: o mapa dia a dia distingue dia útil vazio de fim de semana sem depender de cor', () => {
  it('o fim de semana e o feriado sem apontamento mostram um traço; o dia útil vazio não', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const roteador = createMemoryRouter(
      [{ path: '*', element: <ApontamentoPage fonte={fonteFicticia} /> }],
      { initialEntries: ['/operacional/apontamento'] },
    )
    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={roteador} />
      </QueryClientProvider>,
    )
    const mapa = await screen.findByTestId('mapa-diario')
    await waitFor(() => expect(mapa.querySelector('td[data-lin]')).not.toBeNull())
    const sabado = mapa.querySelector('td[aria-label="Pessoa 1, 10/10, fim de semana"]')
    const feriado = mapa.querySelector('td[aria-label="Pessoa 1, 12/10, feriado"]')
    expect(sabado).toHaveTextContent('–')
    expect(feriado).toHaveTextContent('–')
    // K-786 (QA E2.58 A1): o traço é só visual; o rótulo da célula já diz "fim de semana" ou "feriado".
    for (const td of [sabado, feriado]) {
      expect(td?.querySelector('[data-marca="nao-util"]')).toHaveAttribute('aria-hidden', 'true')
    }
    const vazios = mapa.querySelectorAll('td[data-faixa="zero"]')
    expect(vazios.length).toBeGreaterThan(0)
    for (const td of vazios) expect(td.textContent).toBe('')
    // A legenda mostra o mesmo traço ao lado de "Fim de semana ou feriado".
    expect(screen.getByTestId('legenda-diario')).toHaveTextContent(/–\s*Fim de semana ou feriado/)
  })
})
