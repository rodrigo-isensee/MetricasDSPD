// K-877 (K-605 L7, UX A1 a A6): O1 sem a sigla WIP e com um só vocabulário ("em andamento"), sem a terceira linha
// repetida e sem "0 dos 0"; O4 com a composição de "Outros tipos" à vista e a mesma cor do tipo que o O7.
import { screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO1 } from './components/CartaoO1'
import { CartaoO4 } from './components/CartaoO4'
import { CartaoO7 } from './components/CartaoO7'

vi.setConfig({ testTimeout: 45000 })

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

type R1 = {
  hoje: { limite: number; total: number; bloqueados: number | null; acimaDoLimite: number }
  diasDentroDoLimite: unknown
  statusMeta: string
}
const dias =
  (k: number, n: number): Ajuste =>
  (r: R1) => {
    r.hoje.limite = 10
    r.statusMeta = 'dentro'
    r.diasDentroDoLimite = { status: 'ok', k, n, pct: 75 }
  }

// Texto do cartão feito pelo O1 (leitura, número grande, avisos e legendas); o nome da métrica e a linha "Base" vêm do catálogo e do DTO.
const semProgresso = (el: HTMLElement) =>
  [
    ...el.querySelectorAll(
      '[data-testid="leitura-O1"], [data-testid="o1-wip-hoje"], [data-testid^="o1-"]:not([data-testid="o1-wip-hoje"]), ul[aria-label="Legenda"]',
    ),
  ]
    .map((n) => n.textContent)
    .join(' | ')

describe('K-877, O1: vocabulário (UX A1, A2)', () => {
  it('A1: a frase e o texto do leitor de tela dizem "itens em andamento", nunca a sigla WIP', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    const frase = within(el).getByTestId('leitura-O1').textContent
    expect(frase).toContain(
      'Os itens em andamento ficaram dentro do limite em 15 dos últimos 20 dias úteis.',
    )
    expect(frase).not.toMatch(/\bWIP\b/)
    const leitor = within(el).getByTestId('o1-wip-hoje').querySelector('.sr-only')!.textContent
    expect(leitor).toMatch(/^Itens em andamento hoje: \d+, limite 10$/)
    expect(leitor).not.toMatch(/\bWIP\b/)
  })
  it('A1: com um dia útil só, a frase também não usa a sigla', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(1, 1))
    expect(within(el).getByTestId('leitura-O1').textContent).not.toMatch(/\bWIP\b/)
  })
  it('A2: o número grande, a leitura e o sem limite não dizem "em progresso"', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    expect(semProgresso(el)).not.toMatch(/em progresso/i)
    expect(within(el).getByTestId('o1-wip-hoje')).toHaveTextContent('em andamento hoje (limite 10)')
    expect(within(el).getByTestId('leitura-O1').textContent).toMatch(/itens? em andamento/)
  })
  it('A2: sem limite, a leitura diz "em andamento" e o sem limite também', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, (r: R1) => {
      r.hoje.limite = 0
    })
    const t = within(el).getByTestId('leitura-O1').textContent
    expect(t).toMatch(/em andamento, \d+ deles bloqueados?\. Sem limite definido/)
    expect(semProgresso(el)).not.toMatch(/em progresso/i)
  })
  it('A2: com bloqueio coletado, o cartão diz à vista que bloqueados contam como em andamento', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    expect(within(el).getByTestId('o1-bloqueados-contam')).toHaveTextContent(
      'Os bloqueados também contam como itens em andamento.',
    )
  })
  it('A2: sem bloqueio coletado, a linha dos bloqueados não aparece (não há o que contar)', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, (r: R1) => {
      r.hoje.bloqueados = null
    })
    expect(within(el).queryByTestId('o1-bloqueados-contam')).not.toBeInTheDocument()
  })
})

describe('K-877, O1: um fato, uma linha (UX A5) e n zero (UX A6)', () => {
  it('A5: a linha "Dias acima do limite no período" não existe; ficam a frase e a linha de detalhe', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, dias(15, 20))
    expect(el.textContent).not.toMatch(/Dias acima do limite no período/)
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent('15 de 20 dias úteis (75%)')
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent('15 dos últimos 20 dias úteis')
  })
  it('A6: n = 0 com limite não vira "0 dos últimos 0 dias úteis"', async () => {
    const el = await montar('O1', <CartaoO1 filtros={FILTROS_FLUXO} />, (r: R1) => {
      r.hoje.limite = 10
      r.statusMeta = 'sem-referencia'
      r.diasDentroDoLimite = { status: 'insuficiente', k: 0, n: 0, minimo: 20 }
    })
    const t = within(el).getByTestId('leitura-O1').textContent
    expect(t).toContain('Ainda não há dia útil para comparar com o limite.')
    expect(t).not.toMatch(/dos últimos 0|em 0 dos|No último dia útil/)
  })
})

const NOMES5 = ['Alfa', 'Gama', 'Eta', 'Epsilon2', 'Zeta2']
const NOMES7 = [...NOMES5, 'Beta2', 'Mi2']
const volume = (i: number) => 20 - i * 2
const ajusteO4 =
  (nomes: string[]): Ajuste =>
  (r: { semanas: { itens: number; porTipo: { tipo: string; itens: number }[] }[] }) => {
    r.semanas = r.semanas.map((s) => {
      const porTipo = nomes.map((tipo, i) => ({ tipo, itens: volume(i) }))
      return { ...s, itens: porTipo.reduce((t, p) => t + p.itens, 0), porTipo }
    })
  }
const ajusteO7 =
  (nomes: string[]): Ajuste =>
  (r: { porTipo: unknown[] }) => {
    r.porTipo = nomes.map((tipo, i) => ({
      tipo,
      entrou: volume(i),
      saiu: 1,
      saldoPeriodo: volume(i) - 1,
      saldoAcumulado: volume(i) - 1,
      situacao: 'estavel',
      entradaAcimaDaSaidaNosMeses: false,
      meses: [{ mes: '2026-08', entrada: volume(i), saida: 1, emAndamento: false }],
    }))
  }
const cores = (el: HTMLElement) =>
  new Map(
    [...el.querySelectorAll('ul[aria-label="Legenda"] li')].map((li) => [
      li.textContent,
      li.querySelector('rect[rx]')?.getAttribute('fill'),
    ]),
  )

describe('K-877, O4: Outros tipos à vista (UX A3) e cor do tipo (UX A4)', () => {
  it('A3: com 7 tipos, a composição de Outros tipos aparece em texto fixo, sem passar o mouse', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, ajusteO4(NOMES7))
    expect(within(el).getByTestId('o4-outros-tipos')).toHaveTextContent('Outros tipos: Beta2, Mi2.')
  })
  it('A3: com 6 tipos ou menos, não há linha de Outros tipos', async () => {
    const el = await montar(
      'O4',
      <CartaoO4 filtros={FILTROS_FLUXO} />,
      ajusteO4(NOMES7.slice(0, 6)),
    )
    expect(within(el).queryByTestId('o4-outros-tipos')).not.toBeInTheDocument()
  })
  it('A3: sem empilhar por tipo, a linha some (não há Outros tipos no gráfico)', async () => {
    const el = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, ajusteO4(NOMES7))
    const { default: userEvent } = await import('@testing-library/user-event')
    await userEvent.click(within(el).getByRole('checkbox', { name: 'Empilhar por tipo' }))
    expect(within(el).queryByTestId('o4-outros-tipos')).not.toBeInTheDocument()
  })
  it('A4: o mesmo tipo tem a mesma cor no O4 e no O7 com 7 tipos', async () => {
    const o4 = await montar('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, ajusteO4(NOMES7))
    const corO4 = cores(o4)
    const o7 = await montar('O7', <CartaoO7 filtros={FILTROS_FLUXO} />, ajusteO7(NOMES7))
    const corO7 = cores(o7)
    for (const nome of NOMES5) {
      expect(corO4.get(nome), nome).toBeTruthy()
      expect(corO4.get(nome), nome).toBe(corO7.get(nome))
    }
  })
})
