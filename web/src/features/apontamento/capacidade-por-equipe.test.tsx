import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

function montar(url: string, resposta: RespostaApontamento) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(resposta) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: [url],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

/** Espera a resposta: a tabela da matriz só existe depois dela; o esqueleto não conta. */
const carregada = () => screen.findByTestId('tabela-AP-MATRIZ-detalhe')

const SEM_CAPACIDADE: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  capacidade: { ...RESPOSTA_FICTICIA.capacidade, mensal: [], porPessoa: [] },
}

describe('K-743: capacidade com equipe escolhida', () => {
  it('diz que a capacidade não se aplica por equipe, sem cartões vazios', async () => {
    montar('/operacional/apontamento?modo=equipe&equipe=fluig', SEM_CAPACIDADE)
    expect(await screen.findByTestId('nota-capacidade-por-equipe')).toHaveTextContent(
      /a capacidade não é calculada/,
    )
    expect(screen.queryByTestId('metrica-AP-CAPACIDADE-MENSAL')).toBeNull()
    expect(screen.queryByTestId('metrica-AP-CAPACIDADE-PESSOA')).toBeNull()
  })

  it('sem equipe, capacidade vazia segue como cartões de sem dados, sem a nota', async () => {
    montar('/operacional/apontamento', SEM_CAPACIDADE)
    await carregada()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-MENSAL')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-capacidade-por-equipe')).toBeNull()
  })

  it('com equipe e capacidade preenchida (back antigo), mostra os cartões e não a nota', async () => {
    montar('/operacional/apontamento?modo=equipe&equipe=fluig', RESPOSTA_FICTICIA)
    await carregada()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-MENSAL')).toBeInTheDocument()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-PESSOA')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-capacidade-por-equipe')).toBeNull()
  })

  it('com equipe e só a capacidade mensal vazia, mostra os cartões e não a nota', async () => {
    montar('/operacional/apontamento?modo=equipe&equipe=fluig', {
      ...RESPOSTA_FICTICIA,
      capacidade: { ...RESPOSTA_FICTICIA.capacidade, mensal: [] },
    })
    await carregada()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-PESSOA')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-capacidade-por-equipe')).toBeNull()
  })

  it('com equipe e só a capacidade por pessoa vazia, mostra os cartões e não a nota', async () => {
    montar('/operacional/apontamento?modo=equipe&equipe=fluig', {
      ...RESPOSTA_FICTICIA,
      capacidade: { ...RESPOSTA_FICTICIA.capacidade, porPessoa: [] },
    })
    await carregada()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-MENSAL')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-capacidade-por-equipe')).toBeNull()
  })

  it('com equipe e ordem por total, a Qualidade por pessoa segue a ordem da Matriz', async () => {
    // Totais crescentes na ordem recebida: a ordem por total (maior primeiro) inverte a alfabética.
    const linhas = SEM_CAPACIDADE.matriz.linhas
    montar('/operacional/apontamento?modo=equipe&equipe=fluig&ordem=total', {
      ...SEM_CAPACIDADE,
      matriz: {
        ...SEM_CAPACIDADE.matriz,
        linhas: linhas.map((l, i) => ({ ...l, segundos: (i + 1) * 3600 })),
      },
    })
    await carregada()
    const ordem = (codigo: string) =>
      within(screen.getByTestId(codigo))
        .getAllByRole('row')
        .slice(1)
        .map((tr) => tr.firstElementChild?.textContent)
    const matriz = ordem('tabela-AP-MATRIZ-detalhe')
    const qualidade = ordem('tabela-AP-QUALIDADE-PESSOA-detalhe')
    expect(matriz.length).toBeGreaterThan(2)
    expect(matriz).not.toEqual([...matriz].sort())
    expect(qualidade).toEqual(matriz)
  })

  it('sem equipe e com capacidade, mostra os cartões', async () => {
    montar('/operacional/apontamento', RESPOSTA_FICTICIA)
    await carregada()
    expect(screen.getByTestId('metrica-AP-CAPACIDADE-PESSOA')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-capacidade-por-equipe')).toBeNull()
  })
})
