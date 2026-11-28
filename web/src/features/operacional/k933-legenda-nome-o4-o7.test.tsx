// K-933 (A1 do review do K-820): O4 e O7 mostram nome real de tipo; a legenda leva amostra e nome de cada tipo, e a
// tabela alternativa traz o nome. Se um cartão passar a usar `semLegenda` ou trocar o `rotulo`, este teste cai.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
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

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// "Tarefa" e "Spike" colidem na cor pelo hash puro: só o nome as distingue.
const NOMES = ['Tarefa', 'Spike']

const abrir = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

const afirmarLegenda = (el: HTMLElement) => {
  const itens = within(within(el).getByRole('list', { name: 'Legenda' })).getAllByRole('listitem')
  expect(itens.map((i) => i.textContent)).toEqual(expect.arrayContaining(NOMES))
  for (const nome of NOMES) {
    const item = itens.find((i) => i.textContent === nome)
    expect(item?.querySelector('svg')).not.toBeNull()
  }
}

const afirmarTabela = async (el: HTMLElement) => {
  await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
  for (const nome of NOMES)
    expect(within(el).getByRole('columnheader', { name: new RegExp(nome) })).toBeInTheDocument()
}

describe('K-933: O4, nome junto da cor', () => {
  const montar = async () => {
    const fonte = new FonteAjustada({
      O4: (r: Qualquer) => {
        for (const s of r.semanas)
          s.porTipo = NOMES.map((tipo) => ({ ...(s.porTipo[0] as Qualquer), tipo }))
      },
    })
    renderizarCartao(<CartaoO4 filtros={FILTROS_FLUXO} />, { fonte })
    return abrir('O4')
  }

  it('a legenda mostra amostra e nome de cada tipo', async () => {
    afirmarLegenda(await montar())
  })

  it('a tabela alternativa traz o nome de cada tipo', async () => {
    await afirmarTabela(await montar())
  })
})

describe('K-933: O7, nome junto da cor', () => {
  const montar = async () => {
    const fonte = new FonteAjustada({
      O7: (r: { porTipo: unknown[] }) => {
        r.porTipo = NOMES.map((tipo) => ({
          tipo,
          entrou: 5,
          saiu: 4,
          saldoPeriodo: 1,
          saldoAcumulado: 1,
          situacao: 'estavel',
          entradaAcimaDaSaidaNosMeses: true,
          meses: [{ mes: '2026-08', entrada: 5, saida: 4, emAndamento: false }],
        }))
      },
    })
    renderizarCartao(<CartaoO7 filtros={FILTROS_FLUXO} />, { fonte })
    return abrir('O7')
  }

  it('a legenda mostra amostra e nome de cada tipo', async () => {
    afirmarLegenda(await montar())
  })

  it('a tabela alternativa traz o nome de cada tipo', async () => {
    await afirmarTabela(await montar())
  })
})
