// K-605 L7 (Q4): a dica da barra do O4 diz quais tipos estão em "Outros tipos".
import { screen, waitFor } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO4 } from './components/CartaoO4'

vi.setConfig({ testTimeout: 45000 })

// jsdom não move o ponteiro: o Tooltip já nasce ativo.
vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({
      children,
      onResize,
    }: {
      children: ReactElement
      onResize?: (largura: number, altura: number) => void
    }) => {
      useEffect(() => onResize?.(640, 300), [onResize])
      return cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      })
    },
    Tooltip: ({ content }: { content: ReactElement }) =>
      cloneElement(content as ReactElement<Record<string, unknown>>, {
        active: true,
        label: 'semana',
        payload: [{ name: 'Tipo1', value: 7, dataKey: 'Tipo1' }],
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('K-605 L7, O4: dica de Outros tipos', () => {
  it('lista os tipos reunidos em Outros tipos', async () => {
    const ajuste = ((r: {
      semanas: { itens: number; porTipo: { tipo: string; itens: number }[] }[]
    }) => {
      const tipos = Array.from({ length: 7 }, (_, i) => `Tipo${i + 1}`)
      r.semanas = r.semanas.map((s) => {
        const porTipo = tipos.map((tipo, i) => ({ tipo, itens: 7 - i }))
        return { ...s, itens: 28, porTipo }
      })
    }) as (r: never) => void
    renderizarCartao(<CartaoO4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ O4: ajuste }),
    })
    const el = await screen.findByTestId('metrica-O4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    expect(el).toHaveTextContent('Outros tipos: Tipo6, Tipo7.')
  })
})
