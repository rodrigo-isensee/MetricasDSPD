import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

// Janela padrão termina no último dia com dado (30/10); o limite do histórico vem um dia antes (29/10).
const RESPOSTA: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  opcoes: { ...RESPOSTA_FICTICIA.opcoes, historico: { inicio: '2026-01-05', fim: '2026-10-29' } },
}

function renderizar(url: string) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(RESPOSTA) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: [url],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

describe('K-723: campos De e Até mostram a janela em uso', () => {
  it('sem período na URL, os campos vêm preenchidos com a janela e o máximo é o último dia com dado', async () => {
    renderizar('/operacional/apontamento')
    const de = await screen.findByLabelText('De')
    const ate = screen.getByLabelText('Até')
    expect(de).toHaveValue('2026-08-03')
    expect(ate).toHaveValue('2026-10-30')
    expect(ate).toHaveAttribute('max', '2026-10-30')
    expect(de).toHaveAttribute('max', '2026-10-30')
    expect(de).toHaveAttribute('min', '2026-01-05')
  })
})
