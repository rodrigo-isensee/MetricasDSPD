import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA, respostaInsuficiente } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

// K-824: o aviso de amostra pequena dos cartões de distribuição do AP diz apontamentos (singular com n = 1).

function comBase(n: number): RespostaApontamento {
  const r = respostaInsuficiente(RESPOSTA_FICTICIA)
  return { ...r, distribuicao: { ...r.distribuicao, base: { n, unidade: 'apontamentos' } } }
}

async function aviso(codigo: string, resposta: RespostaApontamento) {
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
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), { timeout: 20000 })
  return screen.findByTestId(`amostra-insuficiente-${codigo}`)
}

describe('K-824: AP, aviso de amostra pequena da distribuição', () => {
  it.each([
    [1, 'apontamento'],
    [12, 'apontamentos'],
  ])('com n = %i diz "%s", nunca itens', async (n, palavra) => {
    for (const codigo of ['AP-PROJETO', 'AP-TIPO', 'AP-SUBGRUPO']) {
      const el = await aviso(codigo, comBase(n))
      expect(el).toHaveTextContent(`Amostra pequena: ${n} ${palavra}`)
      expect(el.textContent).not.toMatch(/itens?\b/)
      cleanup()
    }
  })
})
