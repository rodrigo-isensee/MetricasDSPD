import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { CartaoMetrica, LINHAS_TABELA_LONGA, ProvedorRecolhidos, TabelaDados } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Subgrupo' },
  { chave: 'h', titulo: 'Horas', alinhar: 'direita' as const },
]
const linhas = (n: number) => Array.from({ length: n }, (_, i) => ({ r: `Item ${i}`, h: `${i} h` }))
const nota = { oQueE: 'a', comoSeCalcula: 'b', comoLer: 'c', meta: 'd', cuidados: 'e' }

describe('K-625: tabela longa rola por dentro', () => {
  it('com poucas linhas a região só rola para os lados', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(LINHAS_TABELA_LONGA)} />)
    const regiao = screen.getByRole('region', { name: 'Tabela de Horas, role para os lados' })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao).not.toHaveAttribute('data-vertical')
  })

  it('com muitas linhas a região ganha altura máxima, foco por teclado, rótulo que avisa e todas as linhas', () => {
    render(
      <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(LINHAS_TABELA_LONGA + 1)} />,
    )
    const regiao = screen.getByRole('region', {
      name: 'Tabela de Horas, role para os lados e para baixo',
    })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao.className).toMatch(/max-h-\[min\(28rem,70vh\)\]/)
    expect(regiao.className).toMatch(/overflow-y-auto/)
    // nenhum dado some: cabeçalho + todas as linhas continuam no DOM
    expect(screen.getAllByRole('row')).toHaveLength(LINHAS_TABELA_LONGA + 2)
    expect(screen.getByRole('columnheader', { name: 'Horas' }).className).toMatch(/sticky top-0/)
  })
})

describe('K-625: cartão com tabela longa ocupa a largura toda da grade', () => {
  const montar = (n: number, largo?: boolean) =>
    render(
      <MemoryRouter>
        <ProvedorRecolhidos painel="operacional">
          <CartaoMetrica
            codigo="Z9"
            titulo="Cartão"
            pergunta="Quanto?"
            estado="ok"
            nota={nota}
            fonte="BusinessMap"
            granularidade="demanda"
            {...(largo ? { largo } : {})}
            className="lg:col-span-6"
          >
            <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(n)} />
          </CartaoMetrica>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )

  it('tabela curta: o cartão fica na sua meia coluna', () => {
    montar(3)
    const c = screen.getByTestId('metrica-Z9')
    expect(c.style.gridColumn).toBe('')
    expect(c).not.toHaveAttribute('data-largo')
  })

  it('tabela longa: grid-column 1 / -1', () => {
    montar(LINHAS_TABELA_LONGA + 1)
    expect(screen.getByTestId('metrica-Z9').style.gridColumn).toBe('1 / -1')
  })

  it('marcado como largo, mesmo com tabela curta', () => {
    montar(2, true)
    expect(screen.getByTestId('metrica-Z9')).toHaveAttribute('data-largo', 'true')
  })
})
