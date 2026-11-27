import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CartaoMetrica, ProvedorRecolhidos } from '.'

const nota = { oQueE: 'N', comoSeCalcula: 'N', comoLer: 'N', meta: 'N', cuidados: 'N' }

const Cartao = ({ codigo, titulo }: { codigo: string; titulo: string }) => (
  <CartaoMetrica
    codigo={codigo}
    titulo={titulo}
    pergunta="Pergunta?"
    estado="ok"
    nota={nota}
    fonte="BusinessMap"
    granularidade="demanda"
    base={{ n: 1312, unidade: 'itens', janela: { inicio: '2026-07-18', fim: '2026-10-09' } }}
  >
    <div>{`corpo ${codigo}`}</div>
  </CartaoMetrica>
)

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('QA W2-F5: âncora na URL (K-715, K-749, A1)', () => {
  it('K-715: ir de uma âncora de cartão grande para a de outro cartão grande abre o segundo', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    render(
      <MemoryRouter initialEntries={['/operacional#t7']}>
        <ProvedorRecolhidos painel="operacional">
          <Link to="#o2">Ir ao O2</Link>
          <main>
            <Cartao codigo="T7" titulo="Itens maiores" />
            <Cartao codigo="O2" titulo="Cartao um" />
          </main>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    const u = userEvent.setup()
    expect(await screen.findByText('corpo T7')).toBeInTheDocument()
    expect(screen.queryByText('corpo O2')).toBeNull()
    await u.click(screen.getByRole('link', { name: 'Ir ao O2' }))
    expect(await screen.findByText('corpo O2')).toBeInTheDocument()
  })
})
