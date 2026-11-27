import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

describe('K-681: o cartão que não usa o filtro de Tipo avisa na tela', () => {
  it.each(['O12', 'O15', 'O18', 'EI-FL1'])(
    '%s diz "Não afetado por: Tipo de demanda"',
    async (c) => {
      renderizarApp('/operacional?cadencia=semanal&tipo=divida-tecnica')
      const el = await cartao(c)
      expect(within(el).getByText(/Não afetado por: Tipo de demanda/)).toBeVisible()
    },
  )
})

describe('K-681: Tático e cartão recolhido', () => {
  it('T7 diz "Não afetado por: Tipo de demanda"', async () => {
    renderizarApp('/tatico?tipo=divida-tecnica')
    const el = await cartao('T7')
    expect(within(el).getByText(/Não afetado por: Tipo de demanda/)).toBeVisible()
  })

  it('o cartão recolhido mantém o aviso de que o Tipo não atua', async () => {
    renderizarApp('/operacional?cadencia=semanal&tipo=divida-tecnica')
    const el = await cartao('O12')
    await userEvent.click(within(el).getByRole('button', { name: /^Recolher cartão/ }))
    expect(within(el).getByText(/Não afetado por: Tipo de demanda/)).toBeVisible()
  })
})
