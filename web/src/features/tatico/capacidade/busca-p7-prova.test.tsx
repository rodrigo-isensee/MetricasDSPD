import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Governanca } from './Governanca'

const projetos = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    cardId: String(1000 + i),
    titulo: i === 2 ? 'Projeto Árvore' : `Projeto ${i}`,
    segundosMes: 3600,
    segundosAcumulados: 3600 * (i + 1),
    abaixoDoLimite: i < 3,
  }))
const gov = (n: number) =>
  ({
    linhas: [],
    semProjetoSegundos: 0,
    provaReal: { limiteSegundos: 360000, projetos: projetos(n) },
  }) as never

describe('E1.918 busca na prova real da Governança', () => {
  it('com 6 projetos filtra por texto, sem acento, e limpa', async () => {
    const user = userEvent.setup()
    render(<Governanca governanca={gov(6)} />)
    expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(6)
    await user.type(screen.getByRole('searchbox'), 'ARVORE')
    await waitFor(() => expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(1))
    await user.click(screen.getByRole('button', { name: /Limpar busca/ }))
    await waitFor(() => expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(6))
  })

  it('busca também nas colunas de situação', async () => {
    const user = userEvent.setup()
    render(<Governanca governanca={gov(6)} />)
    await user.type(screen.getByRole('searchbox'), 'ou mais')
    await waitFor(() => expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(3))
  })

  it('com até 5 projetos não há campo', () => {
    render(<Governanca governanca={gov(5)} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })

  it('mostra "N de M" e acha pelo valor de horas do mês', async () => {
    const user = userEvent.setup()
    const g = gov(6) as { provaReal: { projetos: { segundosMes: number }[] } }
    g.provaReal.projetos[4]!.segundosMes = 3600 * 37
    render(<Governanca governanca={g as never} />)
    await user.type(screen.getByRole('searchbox'), 'ARVORE')
    await waitFor(() =>
      expect(screen.getByTestId('busca-contagem')).toHaveTextContent('1 de 6 linhas'),
    )
    await user.clear(screen.getByRole('searchbox'))
    await user.type(screen.getByRole('searchbox'), '37')
    await waitFor(() => expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(1))
    expect(screen.getByTestId('busca-contagem')).toHaveTextContent('1 de 6 linhas')
  })

  it('sem acerto mostra a linha de vazio no tbody, com Limpar (CA-3)', async () => {
    const user = userEvent.setup()
    render(<Governanca governanca={gov(6)} />)
    await user.type(screen.getByRole('searchbox'), 'zzz')
    const vazio = await screen.findByTestId('busca-sem-acerto')
    expect(vazio).toHaveTextContent("Nenhuma linha encontrada para 'zzz'.")
    expect(vazio).toHaveTextContent('Limpar busca para ver as 6 linhas')
    expect(vazio.closest('tbody')).not.toBeNull()
    expect(screen.queryAllByTestId('linha-prova-real')).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: /Limpar busca/ }))
    await waitFor(() => expect(screen.getAllByTestId('linha-prova-real')).toHaveLength(6))
    expect(screen.queryByTestId('busca-sem-acerto')).toBeNull()
  })
})
