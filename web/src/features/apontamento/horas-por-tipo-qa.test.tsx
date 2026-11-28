import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { limiteEspera } from '@/test/espera'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'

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

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!

const linha = (
  id: string,
  rotulo: string,
  horas: number,
  participacao: LinhaDistribuicao['participacao'] = { status: 'ok', n: 25, pct: 10 },
): LinhaDistribuicao => ({
  ...base,
  id,
  rotulo,
  segundos: horas * 3600,
  apontamentos: 30,
  participacao,
})

function com(
  chave: 'porTipo' | 'porProjeto',
  linhas: LinhaDistribuicao[],
  n = 100,
): RespostaApontamento {
  const { registroIncompleto: _d, ...resto } = RESPOSTA_FICTICIA
  return {
    ...resto,
    distribuicao: {
      ...resto.distribuicao,
      base: { ...resto.distribuicao.base, n },
      [chave]: linhas,
    },
  }
}

async function renderizar(resposta: RespostaApontamento, codigo: string) {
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
  const kpis = await screen.findByTestId('metrica-AP-KPIS')
  await waitFor(() => expect(kpis).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return screen.getByTestId(`metrica-${codigo}`)
}

const semParte: LinhaDistribuicao['participacao'] = { status: 'insuficiente' } as never

describe('113 K-605 L3 (QA): lacunas apontadas', () => {
  it('eixo do gráfico em horas e Sem tipo não vira barra do ranking', async () => {
    const cartao = await renderizar(
      com('porTipo', [
        linha('sem-tipo', 'Sem tipo', 500, { status: 'ok', n: 25, pct: 40 }),
        linha('3', 'Tarefa', 100),
      ]),
      'AP-TIPO',
    )
    await waitFor(() => expect(cartao.querySelector('.recharts-label')?.textContent).toBe('horas'))
    const categorias = [
      ...cartao.querySelectorAll('.recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-label'),
    ].map((t) => t.textContent)
    expect(categorias).toHaveLength(1)
    expect(categorias[0]).toMatch(/^Tarefa/)
    expect(categorias.join('')).not.toMatch(/Sem tipo/)
  })

  it('frase da linha sem a parte do total quando a participação não vem (< 20 apontamentos)', async () => {
    const cartao = await renderizar(
      com(
        'porTipo',
        [linha('sem-tipo', 'Sem tipo', 7, semParte), linha('3', 'Tarefa', 3, semParte)],
        10,
      ),
      'AP-TIPO',
    )
    const frase = within(cartao).getByTestId('linha-sem-tipo').textContent
    expect(frase).toBe(
      '7 h foram apontadas em cards sem tipo no BusinessMap; não dá para dizer em que tipo foram gastas.',
    )
    expect(frase).not.toMatch(/%|\(/)
  })

  it('frase de cima sem a parte do total diz as horas e os apontamentos, não o percentual', async () => {
    const cartao = await renderizar(
      com(
        'porTipo',
        [linha('sem-tipo', 'Sem tipo', 9, semParte), linha('3', 'Tarefa', 3, semParte)],
        10,
      ),
      'AP-TIPO',
    )
    expect(cartao).toHaveTextContent(
      /entre os classificados, o tipo que mais recebeu horas é Tarefa: 3 h em 30 apontamentos\./,
    )
    expect(cartao).not.toHaveTextContent('do total)')
  })

  it('projeto: a frase de cima ignora Sem projeto mesmo sendo o maior', async () => {
    const cartao = await renderizar(
      com('porProjeto', [
        linha('sem-projeto', 'Sem projeto', 900),
        linha('p1', 'Alfa', 50),
        linha('p2', 'Beta', 80),
      ]),
      'AP-PROJETO',
    )
    expect(cartao).toHaveTextContent('O projeto que mais recebeu horas é Beta')
  })

  it('tabela acessível: legenda, cabeçalhos de coluna, Sem tipo no BusinessMap como cabeçalho de linha e última', async () => {
    const cartao = await renderizar(
      com('porTipo', [
        linha('sem-tipo', 'Sem tipo', 500),
        linha('3', 'Tarefa', 100),
        linha('5', 'Correção', 120),
      ]),
      'AP-TIPO',
    )
    const tabela = within(cartao).getByRole('table')
    expect(tabela.querySelector('caption')?.textContent).toMatch(/^Horas por tipo: horas/)
    expect(
      within(tabela)
        .getAllByRole('columnheader')
        .map((c) => [c.getAttribute('aria-label') ?? c.textContent, c.getAttribute('scope')]),
    ).toEqual([
      ['Tipo', 'col'],
      ['Horas', 'col'],
      ['Apontamentos', 'col'],
      ['Parte das horas', 'col'],
    ])
    const cabecalhosDeLinha = within(tabela).getAllByRole('rowheader')
    expect(cabecalhosDeLinha.at(-1)).toHaveTextContent('Sem tipo no BusinessMap')
    expect(cabecalhosDeLinha.every((c) => c.getAttribute('scope') === 'row')).toBe(true)
    const regiao = within(cartao).getByTestId('tabela-AP-TIPO-detalhe')
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao).toHaveAttribute('role', 'region')
  })

  it('nenhum nome de pessoa nos cartões de horas', async () => {
    const cartao = await renderizar(com('porTipo', [linha('3', 'Tarefa', 100)]), 'AP-TIPO')
    expect(cartao.textContent).not.toMatch(/@|\b(pessoa|colaborador|responsável)\b.*:/i)
  })
})
