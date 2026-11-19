import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoE5, CartaoT6 } from './previsao'

vi.setConfig({ testTimeout: 45000 })

const botoes = (el: HTMLElement, nome: RegExp) =>
  within(el).queryAllByRole('button', { name: nome })

describe('uso das dicas de previsão (A1 do QA dos termos)', () => {
  it('T6: P50/P85/P95 usam os termos de previsão, de prazo e de quantidade, e não o de tempo de ciclo', async () => {
    renderizarCartao(<CartaoT6 filtros={FILTROS_FLUXO} />)
    const t6 = await screen.findByTestId('metrica-T6')
    await waitFor(() => expect(t6).toHaveAttribute('data-estado', 'ok'))
    for (const p of ['P50', 'P85', 'P95']) {
      await waitFor(() =>
        expect(botoes(t6, new RegExp(`^O que é ${p} da previsão de prazo\\?$`))).toHaveLength(1),
      )
      await waitFor(() =>
        expect(botoes(t6, new RegExp(`^O que é ${p} da previsão de quantidade\\?$`))).toHaveLength(
          1,
        ),
      )
      expect(botoes(t6, new RegExp(`^O que é ${p}\\?$`))).toHaveLength(0)
    }
  })

  it('E5: P50/P85/P95 usam os termos de previsão de prazo, e não o de tempo de ciclo', async () => {
    renderizarCartao(<CartaoE5 filtros={FILTROS_FLUXO} />)
    const [e5] = await screen.findAllByTestId('metrica-E5')
    if (!e5) throw new Error('E5 ausente')
    await waitFor(() => expect(e5).toHaveAttribute('data-estado', 'ok'))
    for (const p of ['P50', 'P85', 'P95']) {
      await waitFor(() =>
        expect(botoes(e5, new RegExp(`^O que é ${p} da previsão de prazo\\?$`))).toHaveLength(1),
      )
      expect(botoes(e5, new RegExp(`^O que é ${p}\\?$`))).toHaveLength(0)
    }
  })
})
