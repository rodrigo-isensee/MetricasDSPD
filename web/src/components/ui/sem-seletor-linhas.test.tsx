import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TabelaDados } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Nome', ordenar: 'texto' as const },
  { chave: 'h', titulo: 'Horas', ordenar: 'numero' as const },
]
const linhas = (n: number) => Array.from({ length: n }, (_, i) => ({ r: `Item ${i}`, h: `${i} h` }))

// 114 E2.22: a decisão do time (AP-PROJETO fica sem o seletor; a ordenação fica).
describe('114 E2.22: semSeletorLinhas', () => {
  it('com 24 linhas e semSeletorLinhas some só o seletor: ordenação e rodapé do corte seguem', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(24)} semSeletorLinhas />)
    expect(screen.queryByLabelText('Linhas visíveis')).toBeNull()
    expect(screen.queryByText(/Mostrando \d+ de/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Ordenar por Horas' })).toBeInTheDocument()
  })

  it('controle: a mesma tabela sem a propriedade tem o seletor', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(24)} />)
    expect(screen.getByLabelText('Linhas visíveis')).toBeInTheDocument()
  })
})
