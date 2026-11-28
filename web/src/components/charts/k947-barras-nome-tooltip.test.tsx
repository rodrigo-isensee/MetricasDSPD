// K-947 (A1 do review do K-933): prova que `Barras` passa o rótulo da série (o nome real) como `name` de cada `Bar`,
// que é de onde o recharts tira o nome que o tooltip mostra. O `k933-tooltip-nome.test.tsx` dá o `name` direto ao
// `TooltipTema` e não cobre esse elo; aqui o `Bar` real é embrulhado só para ler as props que `Barras` lhe entrega.
import { render } from '@testing-library/react'
import { cloneElement, useEffect, type ComponentProps, type ReactElement } from 'react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, marcaDoTipo, marcasDosTipos } from '.'

const lidas = vi.hoisted(() => ({ props: [] as Array<{ name?: unknown; dataKey?: unknown }> }))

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
    Bar: (props: ComponentProps<typeof real.Bar>) => {
      lidas.props.push({ name: props.name, dataKey: props.dataKey })
      return <real.Bar {...props} />
    },
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
beforeEach(() => {
  lidas.props = []
})

describe('K-947: o Barras empilhado passa o nome real da série ao Bar', () => {
  const NOMES = ['Tarefa', 'Spike']

  it('a premissa vale: os dois nomes colidem no hash, então só o nome os distingue', () => {
    expect(marcaDoTipo('Tarefa').cor).toBe(marcaDoTipo('Spike').cor)
  })

  it('cada Bar recebe name igual ao rótulo (nome do tipo), não à chave', () => {
    const marcas = marcasDosTipos(NOMES)
    render(
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <Barras
          descricao="Itens por semana"
          orientacao="vertical"
          modo="empilhado"
          somaTotal
          unidade="itens"
          semLegenda
          series={marcas.map((m) => ({ chave: `serie_${m.tipo}`, rotulo: m.tipo, cor: m.cor }))}
          categorias={[{ rotulo: 'S1', valores: { serie_Tarefa: 3, serie_Spike: 3 } }]}
        />
      </ModoTabelaContext.Provider>,
    )
    const porChave = new Map(lidas.props.map((p) => [String(p.dataKey), p.name]))
    expect(porChave.get('serie_Tarefa')).toBe('Tarefa')
    expect(porChave.get('serie_Spike')).toBe('Spike')
  })
})
