import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

function renderizar(resposta: RespostaApontamento) {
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
}

async function cartao(codigo: string) {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const comApontamentos = (n: number): RespostaApontamento => ({
  ...RESPOSTA_FICTICIA,
  kpis: { ...RESPOSTA_FICTICIA.kpis, apontamentos: n },
})

describe('plurais do KPI e da matriz (QA A2 do 115)', () => {
  it.each([
    [1, '1 apontamento por'],
    [2, '2 apontamentos por'],
  ])('a leitura do KPI com %i diz "%s"', async (n, trecho) => {
    renderizar(comApontamentos(n))
    const el = await cartao('AP-KPIS')
    const leitura = within(el).getByTestId('leitura-AP-KPIS').textContent
    expect(leitura).toContain(trecho)
    if (n === 1) expect(leitura).not.toContain('1 apontamentos')
  })

  it.each([
    [1, '1 apontamento'],
    [2, '2 apontamentos'],
    [0, '0 apontamentos'],
  ])('o total da linha da matriz com %i apontamento(s) diz "%s"', async (n, texto) => {
    renderizar({
      ...RESPOSTA_FICTICIA,
      matriz: {
        ...RESPOSTA_FICTICIA.matriz,
        linhas: RESPOSTA_FICTICIA.matriz.linhas.map((l, i) =>
          i === 0 ? { ...l, apontamentos: n } : l,
        ),
      },
    })
    await cartao('AP-MATRIZ')
    const tabela = screen.getByTestId('tabela-AP-MATRIZ-detalhe')
    const primeira = tabela.querySelectorAll('tbody tr')[0]
    const total = primeira?.querySelectorAll('td')
    const ultima = total?.[total.length - 1]?.textContent ?? ''
    expect(ultima.endsWith(` · ${texto}`)).toBe(true)
  })
})

describe('plural da qualidade geral (QA A1 do 115)', () => {
  it('com 1 apontamento e amostra insuficiente diz "de 1 apontamento estão completos"', async () => {
    renderizar({
      ...RESPOSTA_FICTICIA,
      qualidade: {
        ...RESPOSTA_FICTICIA.qualidade,
        geral: {
          ...RESPOSTA_FICTICIA.qualidade.geral,
          completos: { status: 'insuficiente', k: 0, n: 1, minimo: 20 },
        },
      },
    })
    const el = await cartao('AP-QUALIDADE')
    const leitura = within(el).getByTestId('leitura-AP-QUALIDADE').textContent
    expect(leitura).toContain('0 de 1 apontamento estão completos')
    expect(leitura).not.toContain('1 apontamentos')
  })
})

describe('legenda e notas em linguagem de leigo (QA A3 do 115)', () => {
  it('a tabela de qualidade explica o problema múltiplo sem o jargão "flags"', async () => {
    renderizar(RESPOSTA_FICTICIA)
    await cartao('AP-QUALIDADE')
    const tabela = screen.getByTestId('tabela-AP-QUALIDADE-detalhe')
    expect(tabela).toHaveTextContent('um apontamento pode ter mais de um problema')
    expect(tabela.textContent).not.toMatch(/flags/i)
  })

  it('a nota do KPI diz que as horas incluem Outra área e as pessoas não', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-KPIS')
    const nota = within(el).getByTestId('nota-AP-KPIS')
    expect(nota).toHaveTextContent('As horas incluem as de Outra área')
    expect(nota).toHaveTextContent('o número de pessoas conta só as do time')
  })

  it('a nota da capacidade diz que o intervalo é o de cada pessoa', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-CAPACIDADE-MENSAL')
    expect(within(el).getByTestId('nota-AP-CAPACIDADE-MENSAL')).toHaveTextContent(
      'dias úteis do mês que caem dentro do intervalo dela (do primeiro ao último apontamento do recorte',
    )
  })

  it.each(['AP-QUALIDADE', 'AP-QUALIDADE-PESSOA', 'AP-SUBGRUPO', 'AP-KPIS'])(
    'a nota de %s não usa heurística, dicionário nem worklog',
    async (codigo) => {
      renderizar(RESPOSTA_FICTICIA)
      const el = await cartao(codigo)
      expect(within(el).getByTestId(`nota-${codigo}`).textContent).not.toMatch(
        /heur[ií]stica|dicion[aá]rio|worklog/i,
      )
    },
  )
})
