import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

/** K-722: com muitas pessoas o mapa desenha só as linhas perto do que se vê, sem perder teclado nem leitor de tela. */
const PESSOAS = 50

function comMuitasPessoas(n: number): RespostaApontamento {
  const base = RESPOSTA_FICTICIA
  const modelo = base.diario.linhas[0]!
  const refs = Array.from({ length: n }, (_, i) => 'p' + String(i + 1))
  return {
    ...base,
    opcoes: {
      ...base.opcoes,
      pessoas: refs.map((r, i) => ({
        pessoaRef: r,
        rotulo: 'Pessoa ' + String(i + 1),
        identificada: true,
      })),
    },
    diario: {
      ...base.diario,
      linhas: refs.map((r) => ({ ...modelo, pessoaRef: r })),
    },
  }
}

function renderizar(resposta: RespostaApontamento) {
  const fonte = { buscar: () => Promise.resolve(resposta) } satisfies FonteApontamento
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: ['/operacional/apontamento'],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

async function mapa() {
  const el = await screen.findByTestId('mapa-diario')
  await waitFor(() => expect(el.querySelector('td[data-lin]')).not.toBeNull())
  return el
}

const linhasDesenhadas = (el: HTMLElement) =>
  new Set([...el.querySelectorAll('td[data-lin]')].map((td) => Number(td.getAttribute('data-lin'))))

describe('mapa diário com muitas pessoas: linhas sob demanda (K-722)', () => {
  it('desenha só as linhas perto do topo e diz ao leitor de tela quantas existem', async () => {
    renderizar(comMuitasPessoas(PESSOAS))
    const el = await mapa()
    const desenhadas = linhasDesenhadas(el)
    expect(desenhadas.size).toBeLessThan(PESSOAS / 2)
    expect(desenhadas.has(0)).toBe(true)
    expect(desenhadas.has(PESSOAS - 1)).toBe(false)
    const grade = within(el).getByRole('grid')
    expect(grade).toHaveAttribute('aria-rowcount', String(PESSOAS + 1))
    expect(el.querySelector('tbody tr[aria-rowindex="2"]')).not.toBeNull()
    // o espaço das linhas que não existem fica reservado e escondido do leitor de tela
    expect(el.querySelector('tr[data-espaco]')).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveAttribute('data-vertical', 'true')
  })

  it('com poucas pessoas desenha todas, como antes', async () => {
    renderizar(comMuitasPessoas(12))
    const el = await mapa()
    expect(linhasDesenhadas(el).size).toBe(12)
    expect(within(el).getByRole('grid')).not.toHaveAttribute('aria-rowcount')
    expect(el.querySelector('tr[data-espaco]')).toBeNull()
  })

  it('ao rolar, as linhas novas entram e as distantes saem', async () => {
    renderizar(comMuitasPessoas(PESSOAS))
    const el = await mapa()
    el.scrollTop = 33 * 30
    fireEvent.scroll(el)
    await waitFor(() => expect(linhasDesenhadas(el).has(35)).toBe(true))
    expect(linhasDesenhadas(el).has(40)).toBe(true)
    // a linha 0 fica por ser a da parada do Tab; a 1 e as outras do topo saem
    expect(linhasDesenhadas(el).has(1)).toBe(false)
    expect(linhasDesenhadas(el).has(20)).toBe(false)
  })

  it('a seta para baixo chega a uma linha ainda não desenhada, com o foco nela e uma parada do Tab', async () => {
    renderizar(comMuitasPessoas(PESSOAS))
    const el = await mapa()
    el.querySelector<HTMLElement>('td[data-lin="0"][data-col="0"]')!.focus()
    for (let k = 0; k < 30; k++) await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toHaveAttribute('data-lin', '30')
    expect(document.activeElement).toHaveAccessibleName(/^Pessoa 31, /)
    const paradas = el.querySelectorAll('td[role="gridcell"][tabindex="0"]')
    expect(paradas).toHaveLength(1)
    expect(paradas[0]).toBe(document.activeElement)
  })

  it('a célula ativa continua desenhada ao rolar para longe, para o foco não sumir', async () => {
    renderizar(comMuitasPessoas(PESSOAS))
    const el = await mapa()
    el.querySelector<HTMLElement>('td[data-lin="2"][data-col="1"]')!.focus()
    el.scrollTop = 33 * 40
    fireEvent.scroll(el)
    await waitFor(() => expect(linhasDesenhadas(el).has(42)).toBe(true))
    const ativa = el.querySelector('td[data-lin="2"][data-col="1"]')
    expect(ativa).not.toBeNull()
    expect(el.querySelectorAll('td[role="gridcell"][tabindex="0"]')).toHaveLength(1)
    expect(ativa).toHaveAttribute('tabindex', '0')
  })

  it('seta para a direita e para a esquerda não refazem as linhas já desenhadas', async () => {
    renderizar(comMuitasPessoas(PESSOAS))
    const el = await mapa()
    const outra = el.querySelector('td[data-lin="5"][data-col="3"]')!
    el.querySelector<HTMLElement>('td[data-lin="0"][data-col="0"]')!.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}')
    expect(document.activeElement).toHaveAttribute('data-col', '1')
    // o mesmo nó do DOM: a linha não foi recriada
    expect(el.querySelector('td[data-lin="5"][data-col="3"]')).toBe(outra)
  })
})
