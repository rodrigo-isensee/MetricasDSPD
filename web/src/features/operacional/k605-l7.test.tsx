// K-605 L7 (UX 113, critérios 2, 3, 4, 7 e 11; B6, B7, Q4): O1, O4 e O7 sem nome duplo, com papéis de cor,
// "Outros tipos" acima de 6 tipos, gráfico antes da tabela e frase que bate com a linha de baixo.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO1 } from './components/CartaoO1'
import { CartaoO4 } from './components/CartaoO4'
import { CartaoO7 } from './components/CartaoO7'
import { agruparTipos, notaOutrosTipos, OUTROS_TIPOS } from './tiposOutros'

vi.setConfig({ testTimeout: 45000 })

// jsdom não mede layout: o contêiner dá largura fixa para o eixo do gráfico existir.
vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  const { cloneElement } = await import('react')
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

type Ajuste = (r: never) => void
const montar = async (codigo: string, cartao: ReactElement, ajuste: Ajuste) => {
  renderizarCartao(cartao, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const legenda = (el: HTMLElement) =>
  within(el)
    .getAllByRole('list', { name: 'Legenda' })
    .map((l) => l.textContent)
    .join(' | ')

describe('agruparTipos (regra pura)', () => {
  const v = (...n: number[]) => new Map(n.map((x, i) => [`T${i + 1}`, x]))
  it('até 6 tipos: todos ficam e nada é reunido', () => {
    const g = agruparTipos(v(9, 8, 7, 6, 5, 4))
    expect(g.reunidos).toEqual([])
    expect(g.destino('T6')).toBe('T6')
  })
  it('7 tipos: os 5 maiores ficam e os 2 menores vão para Outros tipos, empate por nome', () => {
    const g = agruparTipos(v(9, 8, 7, 6, 5, 4, 4))
    expect(g.reunidos).toEqual(['T6', 'T7'])
    expect(g.destino('T5')).toBe('T5')
    expect(g.destino('T6')).toBe(OUTROS_TIPOS)
    expect(notaOutrosTipos(g.reunidos)).toBe('Outros tipos: T6, T7.')
    expect(notaOutrosTipos([])).toBeUndefined()
  })
})

describe('K-605 L7, O1: nomes B6 e B7', () => {
  type R = {
    hoje: { limite: number; total: number; bloqueados: number | null; acimaDoLimite: number }
    diasDentroDoLimite: unknown
    statusMeta: string
  }
  const dias =
    (k: number, n: number): Ajuste =>
    (r: R) => {
      r.hoje.limite = 10
      r.statusMeta = 'dentro'
      r.diasDentroDoLimite = { status: 'ok', k, n, pct: 75 }
    }

  it('barras: "Em andamento, sem bloqueio" e "Bloqueados"; nada de "Em progresso" nem "contam no WIP"', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    const l = legenda(el)
    expect(l).toContain('Em andamento, sem bloqueio')
    expect(l).toContain('Bloqueados')
    expect(l).not.toMatch(/Em progresso|contam no WIP|WIP total|WIP acima/)
    expect(l).toContain('Itens em andamento')
    expect(l).toContain('Itens acima do limite')
  })
  it('papéis: "sem bloqueio" é neutra e "Bloqueados" é alerta na legenda', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    const itens = [...el.querySelectorAll('ul[aria-label="Legenda"] li')]
    const cor = (rotulo: string) =>
      itens
        .find((li) => li.textContent === rotulo)
        ?.querySelector('rect[rx]')
        ?.getAttribute('fill')
    expect(cor('Em andamento, sem bloqueio')).toBe('var(--serie-neutra)')
    expect(cor('Bloqueados')).toBe('var(--serie-alerta)')
  })
  it('a frase bate com a linha de baixo: 15 dos últimos 20 dias úteis', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'Os itens em andamento ficaram dentro do limite em 15 dos últimos 20 dias úteis.',
    )
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent('15 de 20 dias úteis')
  })
  it('um dia útil só: nunca "em 1 dos 1"; acima do limite quando k = 0', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(0, 1))
    const t = within(el).getByTestId('leitura-O1').textContent
    expect(t).toContain('No último dia útil, os itens em andamento ficaram acima do limite.')
    expect(t).not.toMatch(/dos 1\b|em 0\b/)
  })
  it('um dia útil só, dentro do limite: k = 1 diz "dentro"', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(1, 1))
    expect(within(el).getByTestId('leitura-O1').textContent).toContain(
      'No último dia útil, os itens em andamento ficaram dentro do limite.',
    )
  })
  it('sem bloqueio coletado: a série única se chama "Itens em andamento", não "sem bloqueio"', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, (r: R) => {
      r.hoje.bloqueados = null
    })
    const l = legenda(el)
    expect(l).not.toContain('sem bloqueio')
    expect(l).not.toContain('Bloqueados')
  })
  it('ordem do cartão: a linha no tempo vem antes das barras por coluna', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    await userEvent.click(within(el).getAllByRole('button', { name: /Ver como tabela/i })[0]!)
    const rotulos = [...el.querySelectorAll('caption')].map((c) => c.textContent)
    const linha = rotulos.findIndex((t) => /por dia útil/.test(t))
    const barras = rotulos.findIndex((t) => /por coluna do fluxo|Fila e em Execução/.test(t))
    expect(linha).toBeGreaterThanOrEqual(0)
    expect(barras).toBeGreaterThan(linha)
  })
})

describe('K-605 L7, O4: Outros tipos (Q4)', () => {
  const sete =
    (n: number): Ajuste =>
    (r: { semanas: { itens: number; porTipo: { tipo: string; itens: number }[] }[] }) => {
      const tipos = Array.from({ length: n }, (_, i) => `Tipo${i + 1}`)
      r.semanas = r.semanas.map((s) => {
        const porTipo = tipos.map((tipo, i) => ({ tipo, itens: n - i }))
        return { ...s, itens: porTipo.reduce((t, p) => t + p.itens, 0), porTipo }
      })
    }
  it('7 tipos: 5 maiores mais Outros tipos na legenda; os 2 menores somem da legenda', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, sete(7))
    const l = legenda(el)
    for (const t of ['Tipo1', 'Tipo2', 'Tipo3', 'Tipo4', 'Tipo5']) expect(l).toContain(t)
    expect(l).toContain('Outros tipos')
    expect(l).not.toContain('Tipo6')
    expect(l).not.toContain('Tipo7')
  })
  it('6 tipos: todos na legenda, sem Outros tipos', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, sete(6))
    const l = legenda(el)
    expect(l).toContain('Tipo6')
    expect(l).not.toContain('Outros tipos')
  })
  it('a soma da semana não muda: a tabela do gráfico soma 7+6+5+4+3+2+1 = 28 por semana', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, sete(7))
    await userEvent.click(within(el).getAllByRole('button', { name: /Ver como tabela/i })[0]!)
    const tabela = within(el).getByRole('table', { name: 'Itens concluídos por semana' })
    const ultima = within(tabela).getAllByRole('row').at(-1)!
    const cel = [...ultima.querySelectorAll('td')].map((c) => c.textContent.trim())
    expect(cel.at(-1)).toBe('28')
    expect(cel.at(-2)).toBe('3')
  })
})

describe('K-605 L7, O7: gráfico antes da tabela, eixo em palavras e Outros tipos', () => {
  const meses =
    (n: number): Ajuste =>
    (r: {
      porTipo: unknown[]
      totais: { entrou: number; saiu: number }
      mesesExibidos: number
    }) => {
      r.porTipo = Array.from({ length: n }, (_, i) => ({
        tipo: `Tipo${i + 1}`,
        entrou: n - i,
        saiu: 1,
        saldoPeriodo: n - i - 1,
        saldoAcumulado: n - i - 1,
        situacao: 'estavel',
        entradaAcimaDaSaidaNosMeses: false,
        meses: [{ mes: '2026-08', entrada: n - i, saida: 1, emAndamento: false }],
      }))
    }
  it('o gráfico vem antes da tabela-resumo (critério 11)', async () => {
    const el = await montar('O7', <CartaoO7 filtros={FILTROS_FLUXO} />, meses(3))
    const grafico = within(el).getByRole('list', { name: 'Legenda' })
    const tabela = within(el).getByTestId('tabela-O7-resumo')
    expect(grafico.compareDocumentPosition(tabela) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('o eixo diz "entrou" e "saiu", sem as siglas E e S', async () => {
    const el = await montar('O7', <CartaoO7 filtros={FILTROS_FLUXO} />, meses(3))
    const eixo = [...el.querySelectorAll('svg text')].flatMap((t) =>
      [...t.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent),
    )
    expect(eixo).toContain('entrou')
    expect(eixo).toContain('saiu')
    expect(eixo).not.toContain('E')
    expect(eixo).not.toContain('S')
  })
  it('7 tipos: Outros tipos no gráfico e os 7 na tabela-resumo; a soma do mês é a mesma', async () => {
    const el = await montar('O7', <CartaoO7 filtros={FILTROS_FLUXO} />, meses(7))
    expect(legenda(el)).toContain('Outros tipos')
    expect(legenda(el)).not.toContain('Tipo7')
    const resumo = within(el).getByTestId('tabela-O7-resumo')
    expect(resumo).toHaveTextContent('Tipo7')
    await userEvent.click(within(el).getAllByRole('button', { name: /Ver como tabela/i })[0]!)
    const tabela = within(el).getByRole('table', {
      name: 'Entrada e saída por mês, empilhadas por tipo',
    })
    const linha = within(tabela)
      .getAllByRole('row')
      .find((l) => /ago\S*\/2026 - entrada/i.test(l.textContent))!
    const cel = [...linha.querySelectorAll('td')].map((c) => c.textContent.trim())
    expect(cel.at(-1)).toBe('28')
    expect(cel.at(-2)).toBe('3')
  })
})
