import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

// jsdom não mede layout: o contêiner informa uma largura fixa para o eixo existir.
vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

async function cartaoQualidade(resposta: RespostaApontamento = RESPOSTA_FICTICIA) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(resposta) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: ['/operacional/apontamento'],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  const el = await screen.findByTestId('metrica-AP-QUALIDADE')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const ticks = (el: HTMLElement) =>
  [...el.querySelectorAll('.recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-label')].map(
    (t) => t.textContent,
  )

describe('K-605 L10f: gráfico de qualidade do Apontamento', () => {
  it('CA-L10-16: desenha só os problemas, na cor do papel alerta, sem a barra Completo', async () => {
    const el = await cartaoQualidade()
    await waitFor(() => expect(ticks(el).length).toBeGreaterThan(0))
    const categorias = ticks(el)
    expect(categorias.join('|')).toMatch(/Sem comentário/)
    expect(categorias.join('|')).not.toMatch(/Completo/)
    const barras = [...el.querySelectorAll('.recharts-bar-rectangle path')]
    expect(barras.length).toBe(categorias.length)
    for (const b of barras) expect(b.getAttribute('fill')).toContain('var(--serie-alerta)')
    // "Completo" não some: continua na tabela.
    const tabela = within(el).getByTestId('tabela-AP-QUALIDADE-detalhe')
    expect(within(tabela).getByRole('row', { name: /Completo/ })).toBeInTheDocument()
  })

  it('CA-L10-17: a frase de mais de um problema vem antes do gráfico', async () => {
    const el = await cartaoQualidade()
    await waitFor(() => expect(el.querySelector('.recharts-wrapper')).not.toBeNull())
    const frase = within(el).getByTestId('qualidade-mais-de-um-problema')
    expect(frase).toHaveTextContent('Cada apontamento pode ter mais de um problema')
    const grafico = el.querySelector('.recharts-wrapper')!
    expect(frase.compareDocumentPosition(grafico) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('review L10f A1: recorte sem nenhum problema mostra o texto no lugar do gráfico vazio', async () => {
    const base = RESPOSTA_FICTICIA
    const el = await cartaoQualidade({
      ...base,
      qualidade: {
        ...base.qualidade,
        geral: {
          ...base.qualidade.geral,
          porFlag: base.qualidade.geral.porFlag.map((f) => ({ ...f, apontamentos: 0 })),
        },
      },
    })
    expect(within(el).getByTestId('qualidade-sem-problema')).toHaveTextContent(
      'Nenhum problema de qualidade neste recorte.',
    )
    expect(el.querySelector('.recharts-wrapper')).toBeNull()
  })
})
