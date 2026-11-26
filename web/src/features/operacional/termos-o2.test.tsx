import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { termo } from '@/content/termos'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO2 } from './components/CartaoO2'

vi.setConfig({ testTimeout: 45000 })

describe('O2: legenda dos percentis (E2.324, CA-2, CA-3, CA-6)', () => {
  it('mostra a legenda de P50, P85 e P95 junto do gráfico, com o texto da fonte única e a janela', async () => {
    renderizarCartao(<CartaoO2 filtros={FILTROS_FLUXO} />)
    const c = await screen.findByTestId('metrica-O2')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const legenda = within(c).getByTestId('legenda-percentis')
    for (const id of ['p50', 'p85', 'p95']) {
      expect(legenda).toHaveTextContent(termo(id).curto)
    }
    expect(legenda).toHaveTextContent('Últimas 12 semanas')
    expect(legenda).not.toHaveTextContent(/mínimo|20 itens/)
    expect(within(legenda).getByRole('link', { name: 'O que é percentil?' })).toHaveAttribute(
      'href',
      '/ajuda#percentis',
    )
  })
})
