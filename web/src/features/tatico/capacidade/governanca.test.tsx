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
    expect(screen.getAllByRole('columnheader')).toHaveLength(5)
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

  it('sem governanca, o bloco mostra sem dado ainda e nenhuma tabela', () => {
    const r = gerarCapacidadeMockSemOpcionais({ hoje: HOJE })
    render(<Governanca governanca={r.businessmap.investimento.governanca} />)
    expect(screen.getByTestId('governanca-sem-dado')).toHaveTextContent('sem dado ainda')
    expect(screen.queryByRole('table')).toBeNull()
  })
})
