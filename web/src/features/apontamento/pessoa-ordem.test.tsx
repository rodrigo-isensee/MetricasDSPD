import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento } from './types'

const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'

function montar() {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(RESPOSTA_FICTICIA) }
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

/** Primeira coluna (th da linha) de cada linha do corpo, na ordem desenhada. */
const nomes = (tabela: HTMLElement) =>
  [...tabela.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('th')?.textContent ?? '')

/** Valor da coluna `indice` (0 = primeira) em cada linha do corpo. */
const coluna = (tabela: HTMLElement, indice: number) =>
  [...tabela.querySelectorAll('tbody tr')].map((tr) =>
    indice === 0
      ? (tr.querySelector('th')?.textContent ?? '')
      : (tr.querySelectorAll('td')[indice - 1]?.textContent ?? ''),
  )

const numero = (t: string) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'))

async function tabela(codigo: string) {
  montar()
  return screen.findByTestId(`tabela-${codigo}`)
}

const PESSOAS = [
  { codigo: 'AP-CAPACIDADE-PESSOA-detalhe', apontado: 'Apontado' },
  { codigo: 'AP-QUALIDADE-PESSOA-detalhe', apontado: 'Apontamentos' },
] as const

describe.each(PESSOAS)(
  'K-652 L4f: $codigo (decisão 1b, CA-9 e CA-14 a CA-16)',
  ({ codigo, apontado }) => {
    it('CA-9 e CA-14: abre na ordem por nome, sem aviso, e só ordena por valor ao acionar', async () => {
      const t = await tabela(codigo)
      const abertura = nomes(t)
      expect(abertura.length).toBeGreaterThan(2)
      expect(abertura).toEqual(
        [...abertura].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })),
      )
      expect(within(t.parentElement as HTMLElement).queryByText(AVISO)).toBeNull()
      expect(t.querySelector('th[aria-sort="ascending"],th[aria-sort="descending"]')).toBeNull()
    })

    it('CA-14 e CA-16: o clique ordena pelo valor e mostra o aviso; Enter e Espaço também', async () => {
      const u = userEvent.setup()
      const t = await tabela(codigo)
      const raiz = t.parentElement as HTMLElement
      const botao = within(t).getByRole('button', { name: `Ordenar por ${apontado}` })
      await u.click(botao)
      await waitFor(() => expect(within(raiz).getByText(AVISO)).toBeInTheDocument())
      const idx = [...t.querySelectorAll('thead th')].findIndex((th) => th.contains(botao))
      const crescente = coluna(t, idx).map(numero)
      expect(crescente).toEqual([...crescente].sort((a, b) => a - b))
      expect(crescente[0]).toBeLessThan(crescente.at(-1) as number)
      await u.click(botao)
      const decrescente = coluna(t, idx).map(numero)
      expect(decrescente).toEqual([...decrescente].sort((a, b) => b - a))
      expect(within(raiz).getByText(AVISO)).toBeInTheDocument()
      await u.click(botao)
      await waitFor(() => expect(within(raiz).queryByText(AVISO)).toBeNull())
      botao.focus()
      await u.keyboard('{Enter}')
      await waitFor(() => expect(within(raiz).getByText(AVISO)).toBeInTheDocument())
      await u.keyboard(' ')
      await u.keyboard(' ')
      await waitFor(() => expect(within(raiz).queryByText(AVISO)).toBeNull())
    })

    it('CA-15: sem barra, sem número de posição e sem destaque de primeira ou última linha, em qualquer ordem', async () => {
      const u = userEvent.setup()
      const t = await tabela(codigo)
      const semDestaque = () => {
        expect(t.querySelector('[data-testid="barra-celula"]')).toBeNull()
        const linhas = [...t.querySelectorAll('tbody tr')]
        expect(linhas.length).toBeGreaterThan(2)
        // Todas as linhas têm a mesma classe: nenhuma, a primeira ou a última, recebe cor, selo ou negrito.
        expect(new Set(linhas.map((tr) => tr.className)).size).toBe(1)
        linhas.forEach((tr) => {
          expect(tr.querySelector('th')?.textContent).not.toMatch(/^\s*\d+[.º)]?\s/)
          expect(tr.querySelector('strong,b,mark,[class*="font-bold"]')).toBeNull()
        })
      }
      semDestaque()
      await u.click(within(t).getByRole('button', { name: `Ordenar por ${apontado}` }))
      await u.click(within(t).getByRole('button', { name: `Ordenar por ${apontado}` }))
      semDestaque()
    })
  },
)

describe('K-652 L4f: tabelas sem ordenação por pessoa', () => {
  it('CA-13: a grade pessoa x categoria e a capacidade mensal mantêm a ordem e não oferecem ordenar', async () => {
    const m = await tabela('AP-MATRIZ-detalhe')
    expect(within(m).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
    expect(m.querySelector('[data-testid="barra-celula"]')).toBeNull()
    const mensal = await screen.findByTestId('tabela-AP-CAPACIDADE-MENSAL-detalhe')
    expect(within(mensal).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
  })
})

describe('K-652 L4f: Diário em tabela (CA-9, CA-14 a CA-16)', () => {
  async function diario() {
    const u = userEvent.setup()
    montar()
    const cartao = await screen.findByTestId('metrica-AP-DIARIO')
    await waitFor(() => expect(cartao.querySelector('td[data-lin]')).not.toBeNull())
    await u.click(within(cartao).getByRole('button', { name: /ver como tabela/i }))
    return { u, t: within(cartao).getByRole('table') }
  }

  it('abre por pessoa, sem aviso; ordenar por Horas ordena pelo valor e mostra o aviso', async () => {
    const { u, t } = await diario()
    const raiz = (t.closest('[data-testid="tabela-AP-DIARIO"]') ?? t).parentElement as HTMLElement
    const abertura = coluna(t, 0)
    expect(abertura).toEqual(
      [...abertura].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })),
    )
    expect(within(raiz).queryByText(AVISO)).toBeNull()
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Horas' }))
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Horas' }))
    const horas = coluna(t, 2).map(numero)
    expect(horas).toEqual([...horas].sort((a, b) => b - a))
    expect(horas[0]).toBeGreaterThan(horas.at(-1) as number)
    expect(within(raiz).getByText(AVISO)).toBeInTheDocument()
    expect(t.querySelector('[data-testid="barra-celula"]')).toBeNull()
  })

  it('ordenar por Dia não mostra o aviso (a ordem é de data, não de valor)', async () => {
    const { u, t } = await diario()
    const raiz = t.closest('[data-testid="tabela-AP-DIARIO"]')?.parentElement ?? t.parentElement
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Dia' }))
    expect(within(raiz as HTMLElement).queryByText(AVISO)).toBeNull()
  })
})

describe('K-652 L4f: Distribuição sem pessoa (CA-9 não se aplica)', () => {
  it('ordena por Horas, com barra e sem o aviso de pessoa', async () => {
    const u = userEvent.setup()
    const t = await tabela('AP-TIPO-detalhe')
    expect(t.querySelectorAll('[data-testid="barra-celula"]').length).toBeGreaterThan(0)
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Horas' }))
    const horas = coluna(t, 1).map(numero)
    expect(horas).toEqual([...horas].sort((a, b) => a - b))
    expect(within(t.parentElement as HTMLElement).queryByText(AVISO)).toBeNull()
  })
})

describe('K-854 (L4f A2): o aviso da ordem por valor fica acima da tabela, junto da legenda', () => {
  it.each(PESSOAS)(
    '$codigo: o aviso vem antes da tabela no documento',
    async ({ codigo, apontado }) => {
      const u = userEvent.setup()
      const t = await tabela(codigo)
      await u.click(within(t).getByRole('button', { name: `Ordenar por ${apontado}` }))
      const aviso = within(t.parentElement as HTMLElement).getByText(AVISO)
      expect(aviso.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(within(t).queryByText(AVISO)).toBeNull()
    },
  )
})

describe('K-855 (L4f A1 e A2): todas as colunas das tabelas com pessoa ordenam', () => {
  const primeiroNumero = (t: string) =>
    Number((/\d+(?:,\d+)?/.exec(t)?.[0] ?? 'NaN').replace(',', '.'))
  const COLUNAS_CAPACIDADE = [
    'Pessoa',
    'Intervalo',
    'Dias úteis',
    'Capacidade',
    'Apontado',
    'Apontamentos',
    'Utilização',
  ]
  const porNome = (a: string, b: string) => a.localeCompare(b, 'pt-BR', { numeric: true })

  it('Capacidade por pessoa: cada coluna tem o botão e a ordem confere', async () => {
    const u = userEvent.setup()
    const t = await tabela('AP-CAPACIDADE-PESSOA-detalhe')
    const botoes = within(t).getAllByRole('button', { name: /^Ordenar por/ })
    expect(botoes.map((b) => b.getAttribute('aria-label'))).toEqual(
      COLUNAS_CAPACIDADE.map((c) => `Ordenar por ${c}`),
    )
    for (const [j, titulo] of COLUNAS_CAPACIDADE.entries()) {
      const botao = within(t).getByRole('button', { name: `Ordenar por ${titulo}` })
      await u.click(botao)
      const th = t.querySelectorAll('thead th')[j] as HTMLElement
      expect(th.getAttribute('aria-sort')).toBe('ascending')
      const celulas = coluna(t, j)
      if (titulo === 'Pessoa') {
        expect(celulas).toEqual([...celulas].sort(porNome))
      } else if (titulo !== 'Intervalo') {
        const v = celulas.map(primeiroNumero).filter((n) => !Number.isNaN(n))
        expect(v.length).toBeGreaterThan(1)
        expect(v).toEqual([...v].sort((a, b) => a - b))
      }
      await u.click(botao)
      expect(th.getAttribute('aria-sort')).toBe('descending')
      await u.click(botao)
      expect(th.getAttribute('aria-sort')).toBe('none')
    }
  })

  it('Qualidade por pessoa: todos os cabeçalhos são ordenáveis e ordenam', async () => {
    const u = userEvent.setup()
    const t = await tabela('AP-QUALIDADE-PESSOA-detalhe')
    const ths = [...t.querySelectorAll('thead th')]
    expect(ths.length).toBeGreaterThan(3)
    for (const [j, th] of ths.entries()) {
      const botao = within(th as HTMLElement).getByRole('button', { name: /^Ordenar por/ })
      await u.click(botao)
      expect(th.getAttribute('aria-sort')).toBe('ascending')
      const celulas = coluna(t, j)
      if (j === 0) {
        expect(celulas).toEqual([...celulas].sort(porNome))
      } else {
        const v = celulas.map(primeiroNumero).filter((n) => !Number.isNaN(n))
        expect(v).toEqual([...v].sort((a, b) => a - b))
      }
      await u.click(botao)
      await u.click(botao)
    }
  })

  it('Distribuição (sem pessoa): a célula de Horas tem barra', async () => {
    const t = await tabela('AP-TIPO-detalhe')
    const ths = [...t.querySelectorAll('thead th')]
    for (const titulo of ['Horas']) {
      const j = ths.findIndex((th) => th.getAttribute('aria-label') === titulo)
      expect(j).toBeGreaterThan(0)
      const comBarra = [...t.querySelectorAll('tbody tr')].filter((tr) =>
        tr.querySelectorAll('td')[j - 1]?.querySelector('[data-testid="barra-celula"]'),
      )
      expect(comBarra.length).toBeGreaterThan(0)
    }
  })

  it('Diário: Faixa ordena pela ordem das faixas de horas, com o aviso', async () => {
    const u = userEvent.setup()
    montar()
    const cartao = await screen.findByTestId('metrica-AP-DIARIO')
    await waitFor(() => expect(cartao.querySelector('td[data-lin]')).not.toBeNull())
    await u.click(within(cartao).getByRole('button', { name: /ver como tabela/i }))
    const t = within(cartao).getByRole('table')
    const raiz = (t.closest('[data-testid="tabela-AP-DIARIO"]') ?? t).parentElement as HTMLElement
    const ORDEM = ['até 4 h', '4 a 8 h', 'mais de 8 h']
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Faixa' }))
    const crescente = coluna(t, 3)
    expect(new Set(crescente).size).toBeGreaterThan(1)
    const pos = crescente.map((f) => ORDEM.indexOf(f))
    expect(pos).not.toContain(-1)
    expect(pos).toEqual([...pos].sort((a, b) => a - b))
    expect(within(raiz).getByText(AVISO)).toBeInTheDocument()
    await u.click(within(t).getByRole('button', { name: 'Ordenar por Faixa' }))
    const posDesc = coluna(t, 3).map((f) => ORDEM.indexOf(f))
    expect(posDesc).toEqual([...posDesc].sort((a, b) => b - a))
  })
})
