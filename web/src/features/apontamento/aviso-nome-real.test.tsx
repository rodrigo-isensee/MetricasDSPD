import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { respostaComNomesReais } from './fixture'
import type { FonteApontamento } from './types'

describe('K-726: o aviso de nomes reais não contradiz o botão Copiar link', () => {
  it('não manda deixar de compartilhar "links com filtro" e explica para quem serve o link', async () => {
    const fonte: FonteApontamento = { buscar: () => Promise.resolve(respostaComNomesReais()) }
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
    const aviso = await screen.findByTestId('aviso-nome-real')
    expect(aviso).not.toHaveTextContent(/links com filtro/)
    expect(aviso).toHaveTextContent(
      'Não compartilhe prints nem o conteúdo da tela fora de quem deve vê-lo.',
    )
    const copiar = screen.getByTestId('aviso-copiar-link')
    expect(copiar).toHaveTextContent(
      'O link de "Copiar link" leva só os filtros, sem nomes, e serve só para quem tem acesso a esta aba.',
    )
    expect(aviso).not.toContainElement(copiar)
    expect(copiar.closest('[role="status"]')).toBeNull()
  })
})
