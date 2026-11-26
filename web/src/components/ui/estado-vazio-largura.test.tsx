import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { EstadoVazio, Secao } from '.'

afterEach(cleanup)

describe('K-655: estado vazio ocupa a largura da seção', () => {
  it('o contêiner do EstadoVazio dentro de Secao ocupa todas as colunas da grade', () => {
    render(
      <MemoryRouter>
        <Secao titulo="Apontamento">
          <EstadoVazio codigo="apontamento" />
        </Secao>
      </MemoryRouter>,
    )
    const vazio = screen.getByTestId('estado-vazio-apontamento')
    expect(vazio.className).toMatch(/\bcol-span-full\b/)
    expect(vazio.parentElement?.className).toMatch(/lg:grid-cols-12/)
    expect(screen.getByText('Nenhum item encontrado')).toBeInTheDocument()
  })
})
