import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!

const linha = (id: string, rotulo: string, horas: number, pct = 10): LinhaDistribuicao => ({
  ...base,
  id,
  rotulo,
  segundos: horas * 3600,
  apontamentos: 30,
  participacao: { status: 'ok', n: 25, pct },
})

function com(chave: 'porTipo' | 'porSubgrupo', linhas: LinhaDistribuicao[]): RespostaApontamento {
  const { registroIncompleto: _descartado, ...resto } = RESPOSTA_FICTICIA
  return { ...resto, distribuicao: { ...resto.distribuicao, [chave]: linhas } }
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

const linhasDaTabela = (cartao: HTMLElement) =>
  within(cartao)
    .getAllByRole('row')
    .slice(1)
    .map((r) => r.textContent)

describe('113 K-605 L3: Horas por tipo, subgrupo e projeto mais claras', () => {
  const tipos = () => [
    linha('sem-tipo', 'Sem tipo', 500, 40),
    linha('3', 'Tarefa', 100, 30),
    linha('5', 'Correção', 120, 34),
  ]

  it('Sem tipo vira Sem tipo no BusinessMap, fixo no fim da tabela, com a frase própria', async () => {
    const cartao = await renderizar(com('porTipo', tipos()), 'AP-TIPO')
    const linhas = linhasDaTabela(cartao)
    expect(linhas).toHaveLength(3)
    expect(linhas[2]).toMatch(/^Sem tipo no BusinessMap500 h/)
    expect(within(cartao).getByTestId('linha-sem-tipo')).toHaveTextContent(
      '500 h (40%) foram apontadas em cards sem tipo no BusinessMap; não dá para dizer em que tipo foram gastas.',
    )
    expect(cartao).not.toHaveTextContent(/Sem tipo(?! no BusinessMap)/)
  })

  it('K-721: a frase de cima nomeia Sem tipo quando é a maior fatia e cita a maior com nome', async () => {
    const cartao = await renderizar(com('porTipo', tipos()), 'AP-TIPO')
    expect(cartao).toHaveTextContent(
      'A maior fatia das horas por tipo é Sem tipo no BusinessMap: 500 h (40% do total); entre os classificados, o tipo que mais recebeu horas é Correção: 120 h (34% do total).',
    )
  })

  it('K-721: com Sem tipo menor que o maior tipo, a frase é a de sempre', async () => {
    const cartao = await renderizar(
      com('porTipo', [linha('sem-tipo', 'Sem tipo', 50, 10), linha('5', 'Correção', 120, 34)]),
      'AP-TIPO',
    )
    expect(cartao).toHaveTextContent(
      'O tipo que mais recebeu horas é Correção: 120 h (34% do total).',
    )
    expect(cartao).not.toHaveTextContent('A maior fatia')
  })

  it('K-721: com empate entre Sem tipo e o maior tipo, a frase é a de sempre', async () => {
    const cartao = await renderizar(
      com('porTipo', [linha('sem-tipo', 'Sem tipo', 120, 40), linha('5', 'Correção', 120, 40)]),
      'AP-TIPO',
    )
    expect(cartao).toHaveTextContent(
      'O tipo que mais recebeu horas é Correção: 120 h (40% do total).',
    )
    expect(cartao).not.toHaveTextContent('A maior fatia')
  })

  it('só com Sem tipo, a frase de cima diz que ele é a maior fatia, e há a da linha', async () => {
    const cartao = await renderizar(com('porTipo', [linha('sem-tipo', 'Sem tipo', 5)]), 'AP-TIPO')
    expect(cartao).toHaveTextContent(/A maior fatia das horas por tipo é Sem tipo no BusinessMap/)
    expect(cartao).not.toHaveTextContent('mais recebeu horas')
    expect(within(cartao).getByTestId('linha-sem-tipo')).toBeVisible()
  })

  it('sem a linha Sem tipo, não aparece a frase própria', async () => {
    const cartao = await renderizar(com('porTipo', tipos().slice(1)), 'AP-TIPO')
    expect(within(cartao).queryByTestId('linha-sem-tipo')).toBeNull()
  })

  it('Como ler diz que a barra mostra horas e a parte do total está na tabela', async () => {
    const cartao = await renderizar(com('porTipo', tipos()), 'AP-TIPO')
    expect(cartao).toHaveTextContent(
      'Cada barra mostra as horas apontadas naquele tipo; a parte do total está na tabela.',
    )
  })

  it('K-721 subgrupo: a frase de cima nomeia Sem comentário quando é a maior fatia', async () => {
    const cartao = await renderizar(
      com('porSubgrupo', [
        linha('nao-classificado', 'Sem comentário', 900, 50),
        linha('teste', 'Testes', 70, 20),
      ]),
      'AP-SUBGRUPO',
    )
    expect(cartao).toHaveTextContent(
      'A maior fatia das horas por subgrupo é Sem comentário: 900 h (50% do total); entre os classificados, o subgrupo que mais recebeu horas é Testes: 70 h (20% do total).',
    )
  })
})
