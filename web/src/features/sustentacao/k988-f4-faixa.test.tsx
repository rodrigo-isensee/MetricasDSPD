import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

// K-988 F4: a visão Sustentação (Acelerato) do Operacional usa a faixa e o tema de marca da F1, sem nomear o fluxo.
describe('K-988 F4: faixa na visão Sustentação', () => {
  it('abre com a faixa: rótulo que nomeia o Acelerato (nunca o BusinessMap), título (h1) e pergunta dentro dela', async () => {
    renderizarApp('/operacional?cadencia=sustentacao')
    const faixa = await screen.findByTestId('faixa-marca')
    const rotulo = within(faixa).getByTestId('rotulo-faixa-marca')
    expect(rotulo).toHaveTextContent('Sustentação (Acelerato)')
    expect(rotulo).not.toHaveTextContent(/BusinessMap|fluxo/i)
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Operacional' })).toBeVisible()
    expect(
      within(faixa).getByText(/Estamos atendendo e restaurando dentro do combinado\?/),
    ).toBeInTheDocument()
    expect(within(faixa).getByText(/Fonte: Acelerato/)).toBeInTheDocument()
  })

  it('a página leva a classe marca-tema e o seletor de visão segue um grupo de rádio com a Sustentação marcada', async () => {
    renderizarApp('/operacional?cadencia=sustentacao')
    const grupo = await screen.findByRole('radiogroup', { name: 'Visão' })
    expect(within(grupo).getByRole('radio', { name: 'Sustentação' })).toBeChecked()
    expect(grupo.closest('.marca-tema')).not.toBeNull()
  })

  it('o cartão da Sustentação fica dentro do tema de marca (fundo, canto e título de seção da F1)', async () => {
    renderizarApp('/operacional?cadencia=sustentacao')
    await screen.findByTestId('faixa-marca')
    const cartao = await screen.findByTestId('metrica-S1', undefined, { timeout: 8000 })
    expect(cartao).toHaveAttribute('role', 'group')
    expect(cartao.closest('.marca-tema')).not.toBeNull()
  })

  it('a faixa do fluxo continua nomeando só o BusinessMap (as duas fontes não se misturam)', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-marca')
    const rotulo = within(faixa).getByTestId('rotulo-faixa-marca')
    expect(rotulo).toHaveTextContent('BusinessMap')
    expect(rotulo).not.toHaveTextContent(/Acelerato/)
  })
})
