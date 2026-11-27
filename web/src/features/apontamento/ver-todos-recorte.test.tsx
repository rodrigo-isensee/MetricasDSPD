import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!
const projetos: LinhaDistribuicao[] = Array.from({ length: 13 }, (_, i) => ({
  ...base,
  id: `p${i}`,
  rotulo: `Projeto ${String(i).padStart(2, '0')}`,
  segundos: (13 - i) * 3600,
  apontamentos: 25,
}))
const RESPOSTA: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  distribuicao: { ...RESPOSTA_FICTICIA.distribuicao, porProjeto: projetos },
}

async function abrir() {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(RESPOSTA) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: ['/operacional/apontamento'],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  const cartao = await screen.findByTestId('metrica-AP-PROJETO')
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return { roteador, cartao }
}

describe('K-724: "Mostrando todos os N projetos" não persiste com outro recorte', () => {
  it('trocar o período e Limpar filtros devolvem a lista aos 10 maiores', async () => {
    const u = userEvent.setup()
    const { roteador, cartao } = await abrir()
    await u.click(within(cartao).getByRole('button', { name: 'Ver todos os 13 projetos' }))
    expect(within(cartao).getByTestId('projetos-mostrando')).toHaveTextContent(
      'Mostrando todos os 13 projetos.',
    )
    await act(() => roteador.navigate('/operacional/apontamento?de=2026-09-01&ate=2026-09-30'))
    await waitFor(() =>
      expect(within(cartao).getByTestId('projetos-mostrando')).toHaveTextContent(
        'Mostrando os 10 projetos com mais horas, de 13.',
      ),
    )
    await u.click(within(cartao).getByRole('button', { name: 'Ver todos os 13 projetos' }))
    await u.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await waitFor(() =>
      expect(within(cartao).getByTestId('projetos-mostrando')).toHaveTextContent(
        'Mostrando os 10 projetos com mais horas, de 13.',
      ),
    )
  })
})
