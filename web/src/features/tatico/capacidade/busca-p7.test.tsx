import type { PessoaCapacidade } from '@metricas-dspd/contratos'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TabelaPessoas } from './TabelaPessoas'

const pessoa = (nome: string): PessoaCapacidade => ({
  nome,
  totais: {
    nominal: 21 * 31680,
    apontadas: 600000,
    extras: 0,
    ausencia: 0,
    disponivel: 21 * 31680,
    disponibilidadePct: 100,
    coberturaPct: 90,
    diasNominais: 21,
    amostraPequena: false,
  },
})
const nomesDe = () => screen.getAllByRole('rowheader').map((c) => c.textContent)
const oito = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Dias',
  'Diego Reis',
  'Elisa Melo',
  'Fabio Cruz',
  'Gabi Nunes',
  'Hugo Alves',
]

describe('E1.909 P7 Capacidade: busca na tabela por pessoa', () => {
  it('com 8 pessoas o campo aparece e filtra por nome, sem acento nem caixa', async () => {
    const user = userEvent.setup()
    render(<TabelaPessoas nomesReais={false} pessoas={oito.map(pessoa)} />)
    await user.type(screen.getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'FÁBIO')
    await waitFor(() => expect(nomesDe()).toEqual(['Fabio Cruz']))
    await user.click(screen.getByRole('button', { name: /Limpar busca/ }))
    await waitFor(() => expect(nomesDe()).toEqual(oito))
  })

  it('limpar o texto devolve as pessoas na ordem do servidor', async () => {
    const user = userEvent.setup()
    render(<TabelaPessoas nomesReais={false} pessoas={oito.map(pessoa)} />)
    await user.type(screen.getByRole('searchbox'), 'a')
    await user.clear(screen.getByRole('searchbox'))
    await waitFor(() => expect(nomesDe()).toEqual(oito))
  })

  it('com até 5 pessoas não há campo de busca', () => {
    render(<TabelaPessoas nomesReais={false} pessoas={oito.slice(0, 5).map(pessoa)} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })
})
