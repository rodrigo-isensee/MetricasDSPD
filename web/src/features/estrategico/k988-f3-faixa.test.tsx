import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FonteFixa } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

// K-988 F3: a aba Estratégico ganha a faixa índigo e a classe marca-tema, como o Operacional (F1).
describe('K-988 F3: faixa na aba Estratégico', () => {
  it('abre com a faixa: rótulo da fonte (BusinessMap), título (h1) e pergunta dentro dela', async () => {
    renderizarApp('/estrategico', new FonteFixa({}))
    const faixa = await screen.findByTestId('faixa-marca')
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).toHaveTextContent(
      'Estratégico · Fluxo de projeto (BusinessMap)',
    )
    expect(within(faixa).getByRole('heading', { level: 1, name: 'Estratégico' })).toBeVisible()
    expect(within(faixa).getByText(/Estamos fazendo as apostas certas/)).toBeInTheDocument()
    expect(within(faixa).queryByTestId('frescor-businessmap')).toBeNull()
  })

  it('a página inteira está sob marca-tema (fundo, título de seção e cartões de marca)', async () => {
    renderizarApp('/estrategico', new FonteFixa({}))
    const faixa = await screen.findByTestId('faixa-marca')
    expect(faixa.closest('.marca-tema')).not.toBeNull()
    expect(document.querySelectorAll('.marca-tema').length).toBe(1)
  })

  it('o rótulo não nomeia o Acelerato: as fontes não se misturam', async () => {
    renderizarApp('/estrategico', new FonteFixa({}))
    const faixa = await screen.findByTestId('faixa-marca')
    expect(within(faixa).getByTestId('rotulo-faixa-marca')).not.toHaveTextContent(/Acelerato/)
  })
})
