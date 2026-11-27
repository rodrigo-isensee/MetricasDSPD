import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'

vi.setConfig({ testTimeout: 45000 })

// K-698: o link direto `#mais-metricas` (índice de seções, catálogo) leva à seção e ela abre ao chegar.
describe('K-698: âncora #mais-metricas', () => {
  it.each([
    ['/operacional?cadencia=semanal#mais-metricas'],
    ['/operacional?cadencia=semanal#MAIS-METRICAS'],
    ['/tatico#mais-metricas'],
  ])('%s abre a seção recolhida', async (url) => {
    renderizarApp(url)
    const det = await screen.findByTestId<HTMLDetailsElement>('mais-metricas')
    await waitFor(() => expect(det.open).toBe(true))
  })

  it('sem a âncora, a seção segue recolhida', async () => {
    renderizarApp('/tatico')
    const det = await screen.findByTestId<HTMLDetailsElement>('mais-metricas')
    expect(det.open).toBe(false)
  })

  it('fechar a seção depois de abrir pela âncora não a reabre', async () => {
    renderizarApp('/estrategico#mais-metricas')
    const det = await screen.findByTestId<HTMLDetailsElement>('mais-metricas')
    await waitFor(() => expect(det.open).toBe(true))
    await userEvent.setup().click(det.querySelector('summary')!)
    await waitFor(() => expect(det.open).toBe(false))
  })
})
