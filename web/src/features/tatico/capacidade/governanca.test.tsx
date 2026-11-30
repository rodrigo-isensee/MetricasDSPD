import { render, screen, within } from '@testing-library/react'
import { gerarCapacidadeMock, gerarCapacidadeMockSemOpcionais } from '@metricas-dspd/mock'
import { describe, expect, it } from 'vitest'
import { Governanca } from './Governanca'

const HOJE = '2026-11-15T12:00:00-03:00'
const gov = () => gerarCapacidadeMock({ hoje: HOJE }).businessmap.investimento.governanca

describe('119 GV-F: Governança × finalidade (E1.257)', () => {
  it('a coluna do Unidesk não mostra número e a linha Sustentação vem do Acelerato', () => {
    render(<Governanca governanca={gov()} />)
    const linhas = screen.getAllByTestId('linha-governanca')
    for (const l of linhas) {
      expect(within(l).getAllByRole('cell')[2]).toHaveTextContent('sem dado ainda')
    }
    const sust = screen.getByTestId('linha-governanca-sustentacao')
    expect(within(sust).getByRole('rowheader', { name: 'Sustentação' })).toBeInTheDocument()
    expect(within(sust).getByText('vem do Acelerato')).toBeInTheDocument()
  })

  it('mostra traço onde o dado é nulo e tem cabeçalhos de coluna e de linha', () => {
    render(<Governanca governanca={gov()} />)
    const tabela = screen.getAllByRole('table')[0]!
    expect(within(tabela).getAllByRole('columnheader')).toHaveLength(5)
    expect(screen.getAllByText('—').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('rowheader').length).toBeGreaterThan(1)
  })

  it('a frase aparece só com semProjetoSegundos maior que zero', () => {
    const g = gov()!
    const { rerender } = render(<Governanca governanca={{ ...g, semProjetoSegundos: 7200 }} />)
    expect(screen.getByTestId('governanca-sem-projeto')).toHaveTextContent(
      '2 h sem projeto no quadro 35',
    )
    rerender(<Governanca governanca={{ ...g, semProjetoSegundos: 0 }} />)
    expect(screen.queryByTestId('governanca-sem-projeto')).toBeNull()
  })

  it('GV-F2 (E1.351): a prova real aparece rotulada, com título, marca em texto e fora do Total', () => {
    const g = gov()!
    render(
      <Governanca
        governanca={{
          ...g,
          provaReal: {
            limiteSegundos: 360000,
            projetos: [
              {
                cardId: '1001',
                titulo: 'Projeto Aurora',
                segundosMes: 7200,
                segundosAcumulados: 288000,
                abaixoDoLimite: true,
              },
              {
                cardId: '1002',
                segundosMes: 3600,
                segundosAcumulados: 360000,
                abaixoDoLimite: false,
              },
            ],
          },
        }}
      />,
    )
    const prova = screen.getByTestId('prova-real')
    expect(within(prova).getByText('Prova, só comparação')).toBeInTheDocument()
    const linhas = within(prova).getAllByTestId('linha-prova-real')
    expect(linhas).toHaveLength(2)
    expect(
      within(linhas[0]!).getByRole('rowheader', { name: 'Projeto Aurora' }),
    ).toBeInTheDocument()
    expect(linhas[0]).toHaveTextContent('menos de 100 h acumuladas')
    expect(linhas[1]).toHaveTextContent('Projeto 1002')
    expect(linhas[1]).toHaveTextContent('100 h acumuladas ou mais')
    expect(linhas[1]).not.toHaveTextContent('menos de 100 h')
    for (const l of screen.getAllByTestId('linha-governanca')) {
      expect(l).not.toHaveTextContent('menos de 100 h')
    }
  })

  it('GV-F2 (A1): o limite da marca vem de limiteSegundos, não de um 100 h fixo', () => {
    const g = gov()!
    render(
      <Governanca
        governanca={{
          ...g,
          provaReal: {
            limiteSegundos: 72000,
            projetos: [
              { cardId: '1', segundosMes: 3600, segundosAcumulados: 3600, abaixoDoLimite: true },
              { cardId: '2', segundosMes: 3600, segundosAcumulados: 72000, abaixoDoLimite: false },
            ],
          },
        }}
      />,
    )
    const linhas = screen.getAllByTestId('linha-prova-real')
    expect(linhas[0]).toHaveTextContent('menos de 20 h acumuladas')
    expect(linhas[1]).toHaveTextContent('20 h acumuladas ou mais')
    expect(screen.getByTestId('prova-real')).not.toHaveTextContent('100 h')
  })

  it('GV-F2: sem provaReal, nenhuma prova aparece', () => {
    const { provaReal: _fora, ...semProva } = gov()!
    render(<Governanca governanca={semProva} />)
    expect(screen.queryByTestId('prova-real')).toBeNull()
  })

  it('GV-F2 (A2): com provaReal sem projetos, a seção da prova não aparece', () => {
    const g = gov()!
    render(
      <Governanca governanca={{ ...g, provaReal: { limiteSegundos: 360000, projetos: [] } }} />,
    )
    expect(screen.queryByTestId('prova-real')).toBeNull()
    expect(screen.queryByText('Prova, só comparação')).toBeNull()
    expect(screen.getAllByRole('table')).toHaveLength(1)
  })

  it('sem governanca, o bloco mostra sem dado ainda e nenhuma tabela', () => {
    const r = gerarCapacidadeMockSemOpcionais({ hoje: HOJE })
    render(<Governanca governanca={r.businessmap.investimento.governanca} />)
    expect(screen.getByTestId('governanca-sem-dado')).toHaveTextContent('sem dado ainda')
    expect(screen.queryByRole('table')).toBeNull()
  })
})
