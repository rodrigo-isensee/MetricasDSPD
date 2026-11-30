import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CelulaInsuficiente, TabelaDados } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Projeto' },
  { chave: 'p', titulo: 'Participação', alinhar: 'direita' as const },
]

describe('CelulaInsuficiente com valor (ADR 0039)', () => {
  it('mostra o valor do servidor junto do aviso de amostra pequena, com n no singular e no plural', () => {
    render(
      <table>
        <tbody>
          <tr>
            <td>
              <CelulaInsuficiente valor="8 dias" n={1} />
            </td>
            <td>
              <CelulaInsuficiente valor="9 dias" n={12} />
            </td>
            <td>
              <CelulaInsuficiente valor="7 dias" />
            </td>
          </tr>
        </tbody>
      </table>,
    )
    const celulas = screen.getAllByTestId('celula-amostra-pequena')
    expect(celulas[0]).toHaveTextContent('8 dias amostra pequena: 1 item')
    expect(celulas[1]).toHaveTextContent('9 dias amostra pequena: 12 itens')
    expect(celulas[2]).toHaveTextContent(/^7 dias amostra pequena$/)
  })
})

describe('CelulaInsuficiente: travessão e nota', () => {
  it('sem valor, mostra o travessão e pede a nota; com valor, não pede a nota (ela diria que nada foi calculado)', async () => {
    const { rerender } = render(
      <TabelaDados
        legenda="Tempo"
        colunas={colunas}
        linhas={[{ r: 'A', p: <CelulaInsuficiente /> }]}
      />,
    )
    expect(screen.getByTestId('celula-travessao')).toHaveTextContent('—')
    expect(await screen.findByTestId('nota-amostra-insuficiente')).toBeInTheDocument()
    rerender(
      <TabelaDados
        legenda="Tempo"
        colunas={colunas}
        linhas={[{ r: 'A', p: <CelulaInsuficiente valor="8 dias" n={3} /> }]}
      />,
    )
    expect(screen.queryByTestId('nota-amostra-insuficiente')).toBeNull()
  })
})

describe('MOB-CA-20: nota escrita sob a tabela no lugar do title', () => {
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
      'Amostra pequena: com tão poucos itens, esta estatística ainda não foi calculada. Use com cuidado.',
    )
    const tabela = screen.getByRole('table', { name: /Participação por projeto/ })
    expect(tabela).toHaveAccessibleDescription(nota.textContent)
    // a nota vem depois da tabela, no fluxo de leitura
    expect(tabela.compareDocumentPosition(nota) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(container.querySelector('[title]')).toBeNull()
    expect(container.querySelector('abbr')).toBeNull()
    expect(screen.getByText(/amostra pequena/, { selector: 'span' })).toBeVisible()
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
