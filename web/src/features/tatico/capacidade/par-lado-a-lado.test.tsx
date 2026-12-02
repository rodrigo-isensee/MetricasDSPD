import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'

const dados = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })

function montar() {
  const roteador = createMemoryRouter(
    [{ path: '*', element: <CapacidadePage estado="vazio" dados={dados} /> }],
    { initialEntries: ['/tatico/capacidade'] },
  )
  return render(
    <Provedores fonte={fonteDeTeste}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
}

describe('E1.454: Distribuição e Capacidade lado a lado como no protótipo', () => {
  it('os dois blocos ficam no mesmo par de duas colunas iguais, Distribuição primeiro e Capacidade depois', async () => {
    montar()
    const par = await screen.findByTestId('par-distribuicao-capacidade')
    expect(par.className).toContain('grid-cols-1')
    // E1.629 (P1 UX A1): as duas colunas esticam à mesma altura, como o protótipo.
    expect(par.className).toContain('items-stretch')
    expect(par.className).not.toContain('items-start')
    expect(par.className).toContain('min-[851px]:grid-cols-2')
    const blocos = Array.from(par.children)
    expect(blocos).toHaveLength(2)
    expect(within(blocos[0] as HTMLElement).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Distribuição',
    )
    expect(within(blocos[1] as HTMLElement).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Capacidade',
    )
    expect(within(par).getByTestId('distribuicao-capacidade')).toBeInTheDocument()
    expect(within(par).getByTestId('bloco-capacidade')).toBeInTheDocument()
  })
})
