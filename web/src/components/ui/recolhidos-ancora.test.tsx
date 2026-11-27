import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CHAVE_RECOLHIDOS, CartaoMetrica, ProvedorRecolhidos } from '.'

const nota = {
  oQueE: 'Nota',
  comoSeCalcula: 'Nota',
  comoLer: 'Nota',
  meta: 'Nota',
  cuidados: 'Nota',
}

const Cartao = ({ codigo, titulo }: { codigo: string; titulo: string }) => (
  <CartaoMetrica
    codigo={codigo}
    titulo={titulo}
    pergunta="Pergunta?"
    estado="ok"
    nota={nota}
    fonte="Acelerato"
    granularidade="demanda"
    base={{ n: 30, unidade: 'chamados', janela: { inicio: '2026-07-18', fim: '2026-10-09' } }}
  >
    <p>{`corpo de ${codigo}`}</p>
  </CartaoMetrica>
)

const Painel = ({ hash, tarde = false }: { hash: string; tarde?: boolean }) => (
  <MemoryRouter initialEntries={[`/operacional${hash}`]}>
    <ProvedorRecolhidos painel="operacional">
      <main>
        {/* S1 é cartão grande (abre sempre recolhido); O3 é pequeno (só recolhe pela memória). */}
        {!tarde && <Cartao codigo="S1" titulo="Prazo por prioridade" />}
        <Cartao codigo="O3" titulo="Tempo de ciclo" />
      </main>
    </ProvedorRecolhidos>
  </MemoryRouter>
)

beforeEach(() => localStorage.clear())
afterEach(cleanup)

// K-715: chegar por `#s1` (link do Resumo) abre o cartão recolhido que a âncora nomeia.
describe('K-715: âncora para um cartão recolhido abre o cartão', () => {
  it('cartão grande (S1): #s1 o abre; o outro cartão não muda', async () => {
    render(<Painel hash="#s1" />)
    expect(await screen.findByText('corpo de S1')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Recolher cartão: Prazo por prioridade' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('corpo de O3')).toBeInTheDocument()
  })

  it('a âncora não diferencia maiúsculas', async () => {
    render(<Painel hash="#S1" />)
    expect(await screen.findByText('corpo de S1')).toBeInTheDocument()
  })

  it('sem âncora, ou com âncora de outro lugar, o cartão grande segue recolhido', () => {
    const { unmount } = render(<Painel hash="" />)
    expect(screen.queryByText('corpo de S1')).toBeNull()
    unmount()
    render(<Painel hash="#prazos" />)
    expect(screen.queryByText('corpo de S1')).toBeNull()
  })

  it('cartão pequeno recolhido pela memória: a âncora o abre', async () => {
    localStorage.setItem(
      CHAVE_RECOLHIDOS,
      JSON.stringify({ versao: 1, paineis: { operacional: ['O3'] } }),
    )
    render(<Painel hash="#o3" />)
    expect(await screen.findByText('corpo de O3')).toBeInTheDocument()
  })

  it('cartão já aberto fica como está (a âncora não recolhe)', async () => {
    render(<Painel hash="#o3" />)
    expect(await screen.findByText('corpo de O3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' })).toBeVisible()
  })

  it('vale uma vez: recolher de novo depois de chegar pela âncora não reabre', async () => {
    render(<Painel hash="#s1" />)
    const u = userEvent.setup()
    await u.click(
      await screen.findByRole('button', { name: 'Recolher cartão: Prazo por prioridade' }),
    )
    expect(screen.queryByText('corpo de S1')).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' }))
    expect(screen.queryByText('corpo de S1')).toBeNull()
  })

  it('cartão que monta depois (chunk próprio) também abre pela âncora', async () => {
    const { rerender } = render(<Painel hash="#s1" tarde />)
    expect(screen.queryByText('corpo de S1')).toBeNull()
    rerender(<Painel hash="#s1" />)
    expect(await screen.findByText('corpo de S1')).toBeInTheDocument()
  })

  it('fora de um roteador o provedor funciona como antes, sem abrir nada', () => {
    render(
      <ProvedorRecolhidos painel="operacional">
        <Cartao codigo="S1" titulo="Prazo por prioridade" />
      </ProvedorRecolhidos>,
    )
    expect(screen.queryByText('corpo de S1')).toBeNull()
  })
})
