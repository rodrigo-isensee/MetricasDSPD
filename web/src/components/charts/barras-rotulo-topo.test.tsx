import { render, screen } from '@testing-library/react'
import { cloneElement, type ComponentProps, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, TooltipTema, type CategoriaBarra } from '.'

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

const SERIES = [
  { chave: 'a', rotulo: 'No prazo' },
  { chave: 'b', rotulo: 'Vencidos' },
]
const CATS: CategoriaBarra[] = [
  { rotulo: 'jan', valores: { a: 10, b: 5, pct: 31 } },
  { rotulo: 'fev', valores: { a: 8, b: 2, pct: null } },
  { rotulo: 'mar', valores: { a: 4, b: 1, pct: 20 } },
]
const pct = (v: number) => String(v) + '%'

type Props = Partial<ComponentProps<typeof Barras>>
const desenhar = (extra: Props = {}, modo: 'grafico' | 'tabela' = 'grafico') =>
  render(
    <ModoTabelaContext.Provider value={{ modo }}>
      <Barras
        descricao="Acordos por mês"
        unidade="acordos"
        modo="empilhado"
        categorias={CATS}
        series={SERIES}
        rotuloNoTopo={{ chave: 'pct', rotulo: '% vencidos', formatar: pct }}
        {...extra}
      />
    </ModoTabelaContext.Provider>,
  )
const rotulos = () => screen.queryAllByTestId('barras-rotulo-topo').map((e) => e.textContent)

describe('Barras com rotuloNoTopo (K-605 L6a)', () => {
  it('CA-1 e CA-2: escreve o valor formatado de cada categoria e nada onde é nulo', () => {
    desenhar()
    expect(rotulos()).toEqual(['31%', '20%'])
  })

  it('CA-1: com sobre, escreve na barra da série indicada; sem eixo da direita', () => {
    const { container } = desenhar({
      rotuloNoTopo: { chave: 'pct', rotulo: 'Utilização', formatar: pct, sobre: 'a' },
    })
    expect(rotulos()).toEqual(['31%', '20%'])
    expect(container.querySelector('.recharts-yAxis.yAxis-dir')).toBeNull()
  })

  it('CA-3: legenda com item só de texto, mesmo com semLegenda', () => {
    desenhar({ semLegenda: true })
    const legenda = screen.getByRole('list', { name: 'Legenda' })
    expect(legenda).toHaveTextContent('Número sobre a coluna: % vencidos')
    expect(legenda.querySelector('svg')).toBeNull()
  })

  it('CA-4: com menos de 32 px por coluna, só colunas alternadas, a começar pela última', () => {
    const muitas = Array.from({ length: 24 }, (_, i) => ({
      rotulo: 'm' + String(i),
      valores: { a: 1, b: 1, pct: i },
    }))
    desenhar({ categorias: muitas })
    const lidos = rotulos()
    expect(lidos).toHaveLength(12)
    expect(lidos[lidos.length - 1]).toBe('23%')
    expect(lidos[0]).toBe('1%')
  })

  it('CA-5: a tabela equivalente traz a coluna do valor e a dica a linha depois das séries', () => {
    desenhar({}, 'tabela')
    expect(screen.getByRole('columnheader', { name: '% vencidos' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '31%' })).toBeInTheDocument()
    render(
      <TooltipTema
        active
        label="jan"
        payload={[{ name: 'No prazo', value: 10, dataKey: 'a' }]}
        depois={() => '% vencidos: 31%'}
      />,
    )
    expect(screen.getByText('% vencidos: 31%')).toBeInTheDocument()
  })

  it('CA-6: soNaTabela mantém a coluna e não desenha rótulo nem item de legenda', () => {
    desenhar(
      { rotuloNoTopo: { chave: 'pct', rotulo: 'Bugs por card', soNaTabela: true } },
      'tabela',
    )
    expect(screen.getByRole('columnheader', { name: 'Bugs por card' })).toBeInTheDocument()
    expect(rotulos()).toEqual([])
    expect(screen.queryByText(/Número sobre a coluna/)).toBeNull()
  })

  it('CA-6: fora do modo tabela, soNaTabela também não desenha rótulo nem item de legenda', () => {
    desenhar({ rotuloNoTopo: { chave: 'pct', rotulo: 'Bugs por card', soNaTabela: true } })
    expect(rotulos()).toEqual([])
    expect(screen.queryByText(/Número sobre a coluna/)).toBeNull()
  })

  it('A3 do review: linha e rotuloNoTopo juntos geram colunas de chaves distintas na tabela', () => {
    desenhar(
      {
        linha: { chave: 'pct', rotulo: 'Linha', formatar: pct },
        rotuloNoTopo: { chave: 'pct', rotulo: 'Topo', formatar: pct },
      },
      'tabela',
    )
    expect(screen.getByRole('columnheader', { name: 'Linha' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Topo' })).toBeInTheDocument()
  })

  it('CA-7: categoria de amostra pequena sai entre parênteses e a legenda explica', () => {
    desenhar({
      rotuloNoTopo: { chave: 'pct', rotulo: '% vencidos', formatar: pct, amostraPequena: ['mar'] },
    })
    expect(rotulos()).toEqual(['31%', '(20%)'])
    expect(screen.getByText('Entre parênteses: amostra pequena')).toBeInTheDocument()
  })
})
