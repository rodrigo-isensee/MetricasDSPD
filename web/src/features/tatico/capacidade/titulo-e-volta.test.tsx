import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

describe('QA 119 F1', () => {
  it('trocar de visão: foco, título, voltar do navegador', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/tatico')
    await u.click(await screen.findByRole('radio', { name: 'Capacidade' }))
    expect(await screen.findByTestId('aba-capacidade')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toContain('Tático · Capacidade'))
    expect(roteador.state.location.pathname).toBe('/tatico/capacidade')
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('heading', { level: 1, name: 'Tático' }),
      ),
    )
    expect(document.title).toMatch(/^Tático · Capacidade · Métricas DSPD/)
    await roteador.navigate(-1)
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/tatico'))
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Painel' })).toBeChecked()
    expect(screen.queryByTestId('aba-capacidade')).not.toBeInTheDocument()
    expect(document.title).toMatch(/^Tático · Métricas DSPD/)
  })
})
