import { render, screen } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras } from '.'

// jsdom não move o ponteiro: o Tooltip já nasce ativo no rótulo S2.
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
        label: 'S2',
        payload: [{ name: 'Itens', value: 3, dataKey: 'n' }],
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('notaDaCategoria na dica da barra (K-605 L7, Q4)', () => {
  it('mostra a frase da categoria sob os valores', () => {
    render(
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <Barras
          descricao="Itens por semana"
          orientacao="vertical"
          unidade="itens"
          semLegenda
          series={[{ chave: 'n', rotulo: 'Itens' }]}
          categorias={[
            { rotulo: 'S1', valores: { n: 3 } },
            { rotulo: 'S2', valores: { n: 4 } },
          ]}
          notaDaCategoria={(r) => `Nota de ${r}.`}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(screen.getByText('Nota de S2.')).toBeInTheDocument()
  })
})
