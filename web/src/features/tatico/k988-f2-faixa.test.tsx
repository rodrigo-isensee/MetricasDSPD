import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

// K-988 F2: faixa índigo e classe marca-tema na aba Tático (a Capacidade já tinha a sua e fica fora).
describe('K-988 F2: faixa na aba Tático', () => {
  it('abre com a faixa: rótulo da fonte BusinessMap, título (h1) e pergunta dentro dela', async () => {
    renderizarApp('/tatico')
    const faixa = await screen.findByTestId('faixa-marca')
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).toHaveTextContent(/Tático/)
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).toHaveTextContent(/BusinessMap/)
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Tático' })).toBeVisible()
    expect(within(faixa).getByText(/O projeto está avançando de verdade/)).toBeInTheDocument()
  })

  it('a página está dentro de marca-tema e o seletor de visão (abas internas) também', async () => {
    renderizarApp('/tatico')
    const grupo = await screen.findByRole('radiogroup', { name: 'Visão' })
    expect(grupo.closest('.marca-tema')).not.toBeNull()
    expect(within(grupo).getByRole('radio', { name: /Painel/ })).toBeChecked()
  })

  it('o cartão do Tático fica dentro da página com marca-tema', async () => {
    renderizarApp('/tatico')
    const cartao = await screen.findByTestId('metrica-T2')
    expect(cartao).toHaveAttribute('role', 'group')
    expect(cartao.closest('.marca-tema')).not.toBeNull()
  })
})
