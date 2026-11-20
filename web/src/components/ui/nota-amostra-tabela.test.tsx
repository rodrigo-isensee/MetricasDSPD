import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CelulaInsuficiente, TabelaDados } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Projeto' },
  { chave: 'p', titulo: 'Participação', alinhar: 'direita' as const },
]

describe('MOB-CA-26: nota escrita sob a tabela no lugar do title', () => {
  it('com célula de amostra insuficiente, escreve a nota sob a tabela, ligada a ela, e a célula não tem title', async () => {
    const { container } = render(
      <TabelaDados
        legenda="Participação por projeto"
        colunas={colunas}
        linhas={[
          { r: 'A', p: '40%' },
          { r: 'B', p: <CelulaInsuficiente /> },
        ]}
      />,
    )
    const nota = await screen.findByTestId('nota-amostra-insuficiente')
    expect(nota).toHaveTextContent(
      'Amostra insuficiente: com menos de 20 itens a estatística não é publicada.',
    )
    const tabela = screen.getByRole('table', { name: /Participação por projeto/ })
    expect(tabela).toHaveAccessibleDescription(nota.textContent)
    // a nota vem depois da tabela, no fluxo de leitura
    expect(tabela.compareDocumentPosition(nota) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(container.querySelector('[title]')).toBeNull()
    expect(container.querySelector('abbr')).toBeNull()
    expect(screen.getByText(/amostra insuficiente/, { selector: 'span' })).toBeVisible()
  })

  it('várias células, uma única nota', async () => {
    render(
      <TabelaDados
        legenda="Tabela"
        colunas={colunas}
        linhas={[
          { r: 'A', p: <CelulaInsuficiente /> },
          { r: 'B', p: <CelulaInsuficiente /> },
        ]}
      />,
    )
    expect(await screen.findAllByTestId('nota-amostra-insuficiente')).toHaveLength(1)
  })

  it('sem célula insuficiente não há nota', () => {
    render(<TabelaDados legenda="Tabela" colunas={colunas} linhas={[{ r: 'A', p: '40%' }]} />)
    expect(screen.queryByTestId('nota-amostra-insuficiente')).toBeNull()
  })
})
