import { render, screen } from '@testing-library/react'
import { cloneElement, type ReactElement, type ReactNode } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra, type MarcaNaCategoria } from '.'

const simulado = vi.hoisted(() => ({ viewBox: undefined as object | undefined }))

// O recharts entrega o viewBox da linha de referência ao rótulo; aqui ele vem sem x ou y (ou ausente)
// para provar que o rótulo continua escrito, no canto de origem, em vez de sumir ou quebrar.
vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      }),
    ReferenceLine: ({
      label,
    }: {
      label?: { content?: (p: { viewBox: unknown }) => ReactNode }
    }) => <svg>{label?.content?.({ viewBox: simulado.viewBox })}</svg>,
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const FAIXAS: CategoriaBarra[] = [
  { rotulo: '0-2', valores: { n: 4 } },
  { rotulo: '3-5', valores: { n: 9 } },
  { rotulo: '6-8', valores: { n: 3 } },
  { rotulo: '9+', valores: { n: 1 } },
]
const MARCAS: MarcaNaCategoria[] = [
  { categoria: '3-5', rotulo: 'Tempo típico: 4 dias úteis', traco: 'tracejado' },
]

function desenhar() {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Itens por faixa"
        unidade="itens"
        series={[{ chave: 'n', rotulo: 'Itens', cor: 1 }]}
        categorias={FAIXAS}
        marcasNaCategoria={MARCAS}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('Barras: rótulo da marca com viewBox incompleto', () => {
  it.each([
    ['sem viewBox', undefined],
    ['viewBox sem x nem y', {}],
  ])('escreve o rótulo mesmo %s', (_nome, viewBox) => {
    simulado.viewBox = viewBox
    desenhar()
    const rotulo = screen.getByRole('img', {
      name: 'Tempo típico: 4 dias úteis, na faixa 3-5',
    })
    expect(rotulo).toHaveAttribute('x', '4')
    expect(rotulo).toHaveAttribute('y', '12')
  })
})
