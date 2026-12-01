import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento } from './types'

// K-988 F5: faixa índigo e classe marca-tema na aba Apontamento; o aviso da ordem segue visível e sem cor de valor.
const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'
const faixaCss = readFileSync(resolve(process.cwd(), 'src/components/ui/faixa-marca.css'), 'utf8')

function montar(query = '') {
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

describe('K-988 F5: faixa na aba Apontamento', () => {
  it('abre com a faixa: rótulo da fonte única BusinessMap, título (h1) e pergunta dentro dela', async () => {
    montar()
    const faixa = await screen.findByTestId('faixa-marca')
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).toHaveTextContent(
      /Apontamento · Fluxo de projeto \(BusinessMap\)/,
    )
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Apontamento' })).toBeVisible()
    expect(within(faixa).getByText(/Onde o tempo apontado foi gasto/)).toBeInTheDocument()
    expect(within(faixa).queryByText(/Acelerato/)).toBeNull()
  })

  it('a aba inteira está sob marca-tema (título de seção, fundo e cartões)', async () => {
    montar()
    const faixa = await screen.findByTestId('faixa-marca')
    expect(faixa.closest('.marca-tema')).not.toBeNull()
    const cartao = await screen.findByTestId('metrica-AP-MATRIZ')
    expect(cartao.closest('.marca-tema')).not.toBeNull()
  })

  it('com ordem=total o aviso segue visível, fora da faixa e sem classe de cor de estado', async () => {
    montar('?ordem=total')
    await screen.findByTestId('tabela-AP-MATRIZ-detalhe')
    const cartao = await screen.findByTestId('metrica-AP-MATRIZ')
    const aviso = await within(cartao).findByText(AVISO)
    expect(aviso).toBeVisible()
    expect(aviso.closest('.faixa-marca')).toBeNull()
    expect(aviso.className).not.toMatch(/alerta|atencao|ok|serie|rampa/)
  })

  it('a faixa não usa cor de significado (nada que sugira ordem de valor)', () => {
    expect(faixaCss).not.toMatch(/--(alerta|atencao|ok|regua|serie|rampa|tamanho)/)
  })
})
