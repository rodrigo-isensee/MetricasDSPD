import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CartaoMetrica, ProvedorRecolhidos } from '.'

const nota = { oQueE: 'N', comoSeCalcula: 'N', comoLer: 'N', meta: 'N', cuidados: 'N' }

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('QA W2-F5: âncora na URL, sair e voltar (A1, caso 1: chegada nova)', () => {
  it('sair da âncora (sem hash) e voltar à mesma com outro search é chegada nova: abre o cartão recolhido', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    render(
      <MemoryRouter initialEntries={['/operacional#t7']}>
        <ProvedorRecolhidos painel="operacional">
          <Link to="/operacional?f=a">Sair</Link>
          <Link to="/operacional?f=b#t7">Voltar</Link>
          <main>
            <CartaoMetrica
              codigo="T7"
              titulo="Itens maiores"
              pergunta="Pergunta?"
              estado="ok"
              nota={nota}
              fonte="BusinessMap"
              granularidade="demanda"
              base={{
                n: 1312,
                unidade: 'itens',
                janela: { inicio: '2026-07-18', fim: '2026-10-09' },
              }}
            >
              <div>corpo T7</div>
            </CartaoMetrica>
          </main>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    const u = userEvent.setup()
    expect(await screen.findByText('corpo T7')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' }))
    expect(screen.queryByText('corpo T7')).toBeNull()
    await u.click(screen.getByRole('link', { name: 'Sair' }))
    await u.click(screen.getByRole('link', { name: 'Voltar' }))
    expect(await screen.findByText('corpo T7')).toBeInTheDocument()
  })
})
