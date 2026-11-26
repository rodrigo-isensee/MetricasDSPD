import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

afterEach(cleanup)

const base = RESPOSTA_FICTICIA.distribuicao.porSubgrupo[0]!

function subgrupos(qtd: number): LinhaDistribuicao[] {
  return Array.from({ length: qtd }, (_, i) => ({
    ...base,
    id: `s${i}`,
    rotulo: `Subgrupo ${String(i).padStart(2, '0')}`,
    segundos: (qtd - i) * 3600,
    apontamentos: 25,
  }))
}

async function renderizar(qtd: number) {
  const resposta: RespostaApontamento = {
    ...RESPOSTA_FICTICIA,
    distribuicao: { ...RESPOSTA_FICTICIA.distribuicao, porSubgrupo: subgrupos(qtd) },
  }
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
  await screen.findByTestId('metrica-AP-KPIS')
  await waitFor(
    () => {
      for (const c of screen.getAllByTestId(/^metrica-/))
        expect(c).toHaveAttribute('data-estado', 'ok')
    },
    { timeout: limiteEspera(8000) },
  )
  return screen.getByTestId('metrica-AP-SUBGRUPO')
}

describe('K-625: Apontamento, Onde o esforço foi gasto, sem buraco na grade', () => {
  it('Horas por subgrupo com 11 linhas ocupa a largura toda e a tabela rola por dentro com as 11 linhas', async () => {
    const cartao = await renderizar(11)
    await waitFor(() => expect(cartao.style.gridColumn).toBe('1 / -1'))
    const regiao = within(cartao).getByRole('region', { name: /role para os lados e para baixo/ })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(within(regiao).getAllByRole('row')).toHaveLength(12)
  })

  it('Horas por subgrupo com poucas linhas fica lado a lado com o cartão de tipo', async () => {
    const cartao = await renderizar(3)
    expect(cartao.style.gridColumn).toBe('')
    expect(cartao).toHaveClass('lg:col-span-6')
  })
})
