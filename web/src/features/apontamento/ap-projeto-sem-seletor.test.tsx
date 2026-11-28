import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, LinhaDistribuicao } from './types'
import { limiteEspera } from '@/test/espera'

afterEach(cleanup)

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!
const projetos = (qtd: number): LinhaDistribuicao[] =>
  Array.from({ length: qtd }, (_, i) => ({
    ...base,
    id: `p${i}`,
    rotulo: `Projeto ${String(i).padStart(2, '0')}`,
    segundos: (qtd - i) * 3600,
    apontamentos: 25,
  }))

async function renderizar(extra: Record<string, unknown> = {}, id = 'metrica-AP-PROJETO') {
  const { registroIncompleto: _d, ...resto } = RESPOSTA_FICTICIA
  const resposta = {
    ...resto,
    distribuicao: { ...resto.distribuicao, porProjeto: projetos(13), ...extra },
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
  return screen.getByTestId(id)
}

// a região sr-only vazia da ordenação (L2) não anuncia nada: conta-se só quem tem texto
const anunciados = (c: HTMLElement) =>
  within(c)
    .getAllByRole('status')
    .filter((e) => e.textContent !== '')

describe('114 E2.22: AP-PROJETO sem seletor de linhas', () => {
  it('K-668: com 13 projetos há todos na tabela, sem seletor, sem botão, sem anúncio de corte e sem rodapé "Mostrando N de"', async () => {
    const cartao = await renderizar()
    expect(within(cartao).queryByLabelText('Linhas visíveis')).toBeNull()
    expect(within(cartao).queryByRole('button', { name: /Ver todos|Ver só/ })).toBeNull()
    expect(within(cartao).queryByText(/Mostrando \d+ de \d+ itens/)).toBeNull()
    expect(anunciados(cartao)).toHaveLength(0)
    expect(within(cartao).getAllByRole('row')).toHaveLength(14)
  })

  it('controle: AP-TIPO com 8 linhas mantém o seletor (a exceção é só do AP-PROJETO)', async () => {
    const tipos = projetos(8).map((l, i) => ({ ...l, id: `t${i}`, rotulo: `Tipo ${i}` }))
    const cartao = await renderizar({ porTipo: tipos }, 'metrica-AP-TIPO')
    expect(within(cartao).getByLabelText('Linhas visíveis')).toBeInTheDocument()
  })
})
