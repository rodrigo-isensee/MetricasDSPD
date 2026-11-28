import { render, screen, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, marcaDoTipo, marcasDosTipos } from '.'

vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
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

// K-820 (decisão de UX c): a cor nunca identifica sozinha um nome real; o nome vai junto, sempre.
describe('K-820: nome junto da cor, mesmo com colisão de cor', () => {
  const NOMES = ['Tarefa', 'Spike']
  const marcas = marcasDosTipos(NOMES)
  const desenhar = (modo: 'grafico' | 'tabela', tipos: string[] = NOMES) =>
    render(
      <ModoTabelaContext.Provider value={{ modo }}>
        <Barras
          descricao="Itens por tipo"
          unidade="itens"
          modo="empilhado"
          categorias={[
            { rotulo: 'Semana 1', valores: Object.fromEntries(tipos.map((t) => [t, 3])) },
          ]}
          series={marcasDosTipos(tipos).map(({ tipo, cor, padrao }) => ({
            chave: tipo,
            rotulo: tipo,
            cor,
            padrao,
          }))}
        />
      </ModoTabelaContext.Provider>,
    )

  it('Tarefa e Spike colidem no hash, mas ganham cores distintas na mesma legenda', () => {
    expect(marcaDoTipo('Tarefa').cor).toBe(marcaDoTipo('Spike').cor)
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(2)
  })

  it('a legenda mostra os dois nomes em texto, cada um com a sua amostra', () => {
    desenhar('grafico')
    const itens = within(screen.getByRole('list', { name: 'Legenda' })).getAllByRole('listitem')
    expect(itens.map((i) => i.textContent)).toEqual(expect.arrayContaining(NOMES))
    for (const i of itens) expect(i.querySelector('svg')).not.toBeNull()
  })

  it('a legenda aparece também com um tipo só', () => {
    desenhar('grafico', ['Tarefa'])
    expect(
      within(screen.getByRole('list', { name: 'Legenda' })).getByText('Tarefa'),
    ).toBeInTheDocument()
  })

  it('a tabela alternativa traz o nome de cada tipo', () => {
    desenhar('tabela')
    for (const n of NOMES)
      expect(screen.getByRole('columnheader', { name: new RegExp(n) })).toBeInTheDocument()
  })
})
