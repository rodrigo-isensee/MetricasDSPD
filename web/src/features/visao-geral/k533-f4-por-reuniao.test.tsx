import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-533 F4 (U5, P6): "Por reunião" sobe para logo abaixo de "Pede atenção"; os textos de contexto
// (preferências valem, recorte fixo) ficam recolhidos em "Sobre estes dados".
describe('Visão geral: Por reunião logo abaixo de "Pede atenção" (K-533 F4)', () => {
  it('"Por reunião" vem antes dos níveis e da espera invisível, logo depois da faixa de atenção', async () => {
    renderizarApp('/')
    const faixa = await screen.findByTestId('faixa-atencao', undefined, {
      timeout: limiteEspera(8000),
    })
    const reuniao = screen.getByRole('region', { name: 'Por reunião' })
    const niveis = screen.getByRole('region', { name: 'Por nível' })
    const ei = screen.getByTestId('ei-resumo')
    const antes = Node.DOCUMENT_POSITION_FOLLOWING
    expect(faixa.compareDocumentPosition(reuniao) & antes).toBeTruthy()
    expect(reuniao.compareDocumentPosition(niveis) & antes).toBeTruthy()
    expect(reuniao.compareDocumentPosition(ei) & antes).toBeTruthy()
  })

  it('os textos de contexto ficam recolhidos em "Sobre estes dados" e abrem por clique', async () => {
    const u = userEvent.setup()
    renderizarApp('/')
    await screen.findByTestId('faixa-atencao', undefined, { timeout: limiteEspera(8000) })
    const sobre = screen.getByTestId<HTMLDetailsElement>('sobre-estes-dados')
    expect(sobre.open).toBe(false)
    expect(sobre.querySelector('summary')).toHaveTextContent('Sobre estes dados')
    expect(sobre).toContainElement(screen.getByTestId('recorte-visao-geral'))
    expect(sobre).toContainElement(screen.getByTestId('preferencias-valem'))
    await u.click(screen.getByText('Sobre estes dados'))
    expect(sobre.open).toBe(true)
    expect(screen.getByTestId('recorte-visao-geral')).toBeVisible()
  })
})
