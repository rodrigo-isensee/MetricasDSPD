import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderizarApp } from './helpers'

vi.setConfig({ testTimeout: 45000 })

describe('renderizarApp: cartões grandes (E2.289)', () => {
  it('por padrão expande o cartão grande ao montar', async () => {
    renderizarApp('/tatico')
    const botao = await screen.findByTestId('recolher-T9')
    await vi.waitFor(() => expect(botao).toHaveAttribute('aria-expanded', 'true'))
  })

  it('com grandesRecolhidos o cartão grande fica recolhido', async () => {
    renderizarApp('/tatico', undefined, undefined, { grandesRecolhidos: true })
    const botao = await screen.findByTestId('recolher-T9')
    expect(botao).toHaveAttribute('aria-expanded', 'false')
  })

  it('não reabre o cartão grande que a pessoa recolheu nem abre o cartão pequeno recolhido', async () => {
    renderizarApp('/tatico')
    const grande = await screen.findByTestId('recolher-T9')
    await vi.waitFor(() => expect(grande).toHaveAttribute('aria-expanded', 'true'))
    const pequeno = await screen.findByTestId('recolher-T1')
    await userEvent.click(grande)
    await userEvent.click(pequeno)
    expect(grande).toHaveAttribute('aria-expanded', 'false')
    expect(pequeno).toHaveAttribute('aria-expanded', 'false')
  })
})
