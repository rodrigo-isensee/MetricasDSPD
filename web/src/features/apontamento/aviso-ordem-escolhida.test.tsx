import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento } from './types'

const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'
const CARTOES = ['AP-DIARIO', 'AP-MATRIZ', 'AP-CAPACIDADE-PESSOA', 'AP-QUALIDADE-PESSOA'] as const

function montar(query: string) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(RESPOSTA_FICTICIA) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: [`/operacional/apontamento${query}`],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

describe('K-856: aviso da ordem enquanto o filtro Ordem por total estiver ligado', () => {
  it('com ordem=total, cada tabela por pessoa traz o aviso', async () => {
    montar('?ordem=total')
    await screen.findByTestId('tabela-AP-MATRIZ-detalhe')
    await screen.findByTestId('tabela-AP-CAPACIDADE-PESSOA-detalhe')
    await screen.findByTestId('tabela-AP-QUALIDADE-PESSOA-detalhe')
    await screen.findByTestId('metrica-AP-DIARIO')
    for (const c of CARTOES) {
      const cartao = await screen.findByTestId(`metrica-${c}`)
      expect(within(cartao).getAllByText(AVISO)).toHaveLength(1)
    }
  })

  it('com ordem=total e clique numa coluna numerica, cada cartao traz uma so ocorrencia do aviso', async () => {
    const user = userEvent.setup()
    montar('?ordem=total')
    const tabela = await screen.findByTestId('tabela-AP-QUALIDADE-PESSOA-detalhe')
    const botoes = within(tabela).getAllByRole('button', { name: /ordenar/i })
    expect(botoes.length).toBeGreaterThan(0)
    await user.click(botoes[botoes.length - 1] as HTMLElement)
    for (const c of CARTOES) {
      expect(within(screen.getByTestId(`metrica-${c}`)).getAllByText(AVISO)).toHaveLength(1)
    }
  })

  it.each([
    ['AP-DIARIO', 'tabela-AP-DIARIO', 'Horas'],
    ['AP-CAPACIDADE-PESSOA', 'tabela-AP-CAPACIDADE-PESSOA-detalhe', 'Capacidade'],
  ])(
    'com ordem=total e clique na coluna numerica do cartao %s, ele traz uma so ocorrencia do aviso',
    async (c, tabelaId, coluna) => {
      const user = userEvent.setup()
      montar('?ordem=total')
      const cartao = await screen.findByTestId(`metrica-${c}`)
      if (c === 'AP-DIARIO') {
        await user.click(await within(cartao).findByRole('button', { name: 'Ver como tabela' }))
      }
      await within(cartao).findByTestId(tabelaId)
      expect(within(cartao).getAllByText(AVISO)).toHaveLength(1)
      await user.click(
        within(cartao).getByRole('button', { name: new RegExp(`^(ordenar por )?${coluna}$`, 'i') }),
      )
      expect(within(screen.getByTestId(`metrica-${c}`)).getAllByText(AVISO)).toHaveLength(1)
    },
  )

  it('sem o filtro (ordem alfabética), nenhum aviso aparece', async () => {
    montar('')
    await screen.findByTestId('tabela-AP-MATRIZ-detalhe')
    await screen.findByTestId('tabela-AP-QUALIDADE-PESSOA-detalhe')
    expect(screen.queryByText(AVISO)).toBeNull()
  })
})
