import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO4 } from './components/CartaoO4'

vi.setConfig({ testTimeout: 45000 })

describe('K-682: o O4 nomeia a janela real da faixa', () => {
  it('a frase de leitura traz o intervalo de datas e não diz só "últimas"', async () => {
    renderizarCartao(<CartaoO4 filtros={FILTROS_FLUXO} />)
    const c = await screen.findByTestId('metrica-O4')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const leitura = within(c).getByTestId('leitura-O4')
    expect(leitura).toHaveTextContent(
      /^Na janela de \d+ semanas \(\d{2}\/\d{2}(\/\d{4})? a \d{2}\/\d{2}\/\d{4}\), a vazão ficou/,
    )
  })
})
