import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { CartaoMetrica, ProvedorRecolhidos } from '../ui'
import { GraficoBase } from './GraficoBase'

afterEach(cleanup)

const nota = { oQueE: 'a', comoSeCalcula: 'b', comoLer: 'c', meta: 'd', cuidados: 'e' }
const tabela = {
  legenda: 'Horas',
  colunas: [
    { chave: 'r', titulo: 'Coluna' },
    { chave: 'h', titulo: 'Horas' },
  ],
  linhas: Array.from({ length: 24 }, (_, i) => ({ r: `Item ${i}`, h: `${i} h` })),
}

describe('K-625: gráfico no cartão', () => {
  it('em modo gráfico o cartão fica em meia coluna; só a tabela longa visível o alarga', () => {
    render(
      <MemoryRouter>
        <ProvedorRecolhidos painel="operacional">
          <CartaoMetrica
            codigo="G1"
            titulo="Cartão G1"
            pergunta="Quanto?"
            estado="ok"
            nota={nota}
            fonte="BusinessMap"
            granularidade="demanda"
            className="lg:col-span-6"
          >
            <GraficoBase tabela={tabela}>
              <svg />
            </GraficoBase>
          </CartaoMetrica>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    const c = screen.getByTestId('metrica-G1')
    expect(c.style.gridColumn).toBe('')
    expect(c).not.toHaveAttribute('data-largo')
    fireEvent.click(screen.getByRole('button', { name: /ver como tabela/i }))
    expect(c.style.gridColumn).toBe('1 / -1')
  })
})
