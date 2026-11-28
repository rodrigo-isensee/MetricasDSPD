// K-933 (A1 do review do K-820): o O14 mostra nome real de tipo por origem; a legenda leva amostra e nome de cada
// tipo, e a tabela alternativa traz o nome. Se o cartão passar a usar `semLegenda` ou trocar o `rotulo`, este teste cai.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO14 } from './fluxo'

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

const montar = async () => {
  const fonte = new FonteAjustada({
    O14: (r: Qualquer) => {
      for (const l of r.porOrigem.itens) l.porTipo = NOMES.map((tipo) => ({ tipo, entregues: 3 }))
    },
  })
  renderizarCartao(<CartaoO14 filtros={FILTROS_FLUXO} />, { fonte })
  const el = await screen.findByTestId('metrica-O14')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

describe('K-933: O14, nome junto da cor', () => {
  it('a legenda mostra amostra e nome de cada tipo', async () => {
    const el = await montar()
    const itens = within(within(el).getByRole('list', { name: 'Legenda' })).getAllByRole('listitem')
    expect(itens.map((i) => i.textContent)).toEqual(expect.arrayContaining(NOMES))
    for (const nome of NOMES) {
      const item = itens.find((i) => i.textContent === nome)
      expect(item?.querySelector('svg')).not.toBeNull()
    }
  })

  it('a tabela alternativa traz o nome de cada tipo', async () => {
    const el = await montar()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    for (const nome of NOMES)
      expect(within(el).getByRole('columnheader', { name: new RegExp(nome) })).toBeInTheDocument()
  })
})
