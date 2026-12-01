import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

describe('119 F1 correção: três abas internas da Capacidade', () => {
  it('abre na Visão executiva, com tablist, três abas e um tabpanel', async () => {
    renderizarApp('/tatico/capacidade')
    const lista = await screen.findByRole('tablist', { name: 'Visões da capacidade' })
    expect(lista).toBeInTheDocument()
    const abas = screen.getAllByRole('tab')
    expect(abas.map((a) => a.textContent)).toEqual([
      'Visão executiva',
      'Placar esforço × resultado',
      'Cruzamentos e análise',
    ])
    expect(screen.getByRole('tab', { name: 'Visão executiva' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Visão executiva')
    // No modo mock a rota busca a fixture: a Visão executiva mostra os cartões, não o vazio.
    expect(await screen.findByTestId('cartoes-topo')).toBeInTheDocument()
    expect(screen.queryByTestId('estado-vazio-CAP')).not.toBeInTheDocument()
  })

  it('as três abas trocam por seta do teclado: o Placar mostra a fixture e os Cruzamentos mostram a fixture', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/tatico/capacidade')
    const primeira = await screen.findByRole('tab', { name: 'Visão executiva' })
    primeira.focus()
    await u.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Placar esforço × resultado' })).toHaveFocus()
    expect(await screen.findByTestId('placar-capacidade')).toBeInTheDocument()
    expect(roteador.state.location.search).toBe('?visao=placar')
    await u.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Cruzamentos e análise' })).toHaveFocus()
    // Com o grupo 0.34.0 a fixture do mock traz os cruzamentos: a aba mostra os cartões, não o vazio.
    expect(await screen.findByTestId('cruzamentos-capacidade')).toBeInTheDocument()
    expect(screen.queryByTestId('estado-vazio-CAP-cruzamentos')).not.toBeInTheDocument()
    await u.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Visão executiva' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(roteador.state.location.search).toBe('')
  })

  it('?visao=placar abre o Placar; valor desconhecido cai na Visão executiva', async () => {
    const { unmount } = renderizarApp('/tatico/capacidade?visao=placar')
    expect(await screen.findByRole('tab', { name: 'Placar esforço × resultado' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(await screen.findByTestId('placar-capacidade')).toBeInTheDocument()
    unmount()
    renderizarApp('/tatico/capacidade?visao=xyz')
    expect(await screen.findByRole('tab', { name: 'Visão executiva' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('o Como ler desceu para o rodapé, abaixo das abas, e vale em todas (E1.460)', async () => {
    const u = userEvent.setup()
    renderizarApp('/tatico/capacidade')
    await u.click(await screen.findByRole('tab', { name: 'Cruzamentos e análise' }))
    expect(screen.getByTestId('como-ler')).toHaveTextContent('Não é controle de ponto')
    expect(
      screen.getByRole('tablist').compareDocumentPosition(screen.getByTestId('como-ler')),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})
