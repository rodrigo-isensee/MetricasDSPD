import { render, screen } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra } from '.'

// jsdom não mede layout: o contêiner entrega largura e altura fixas ao gráfico.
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

const FAIXAS: CategoriaBarra[] = [
  { rotulo: '0-2', valores: { n: 4 } },
  { rotulo: '3-5', valores: { n: 9 } },
  { rotulo: '6-8', valores: { n: 6 }, cauda: true },
  { rotulo: '9+', valores: { n: 2 }, cauda: true },
]

function desenhar(props: Partial<React.ComponentProps<typeof Barras>> = {}, modo = 'grafico') {
  return render(
    <ModoTabelaContext.Provider value={{ modo: modo as 'grafico' }}>
      <Barras
        descricao="Itens por faixa"
        unidade="itens"
        series={[{ chave: 'n', rotulo: 'Itens', cor: 1 }]}
        categorias={FAIXAS}
        {...props}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('QA F2: bordas das marcas e da cauda (CA-2, CA-3, CA-9 do O3)', () => {
  it('duas marcas na mesma faixa: as duas linhas e os dois rótulos, em alturas diferentes', () => {
    const { container } = desenhar({
      marcasNaCategoria: [
        { categoria: '3-5', rotulo: 'Tempo típico: 4 dias úteis', traco: 'tracejado' },
        { categoria: '3-5', rotulo: 'Prazo seguro: 5 dias úteis', traco: 'solido' },
      ],
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(2)
    const textos = [...container.querySelectorAll('.recharts-reference-line text')]
    const ys = textos.map((t) => t.getAttribute('y'))
    expect(ys).toHaveLength(2)
    expect(ys[0]).not.toBe(ys[1])
  })

  it('cauda sem rotuloCauda: as barras listram, mas a legenda não ganha item', () => {
    const { container } = desenhar({ marcasNaCategoria: [] })
    const f = [...container.querySelectorAll('.recharts-bar-rectangle path')].map(
      (b) => b.getAttribute('fill') ?? '',
    )
    expect(f[2]).not.toBe(f[0])
    expect(screen.queryByText(/Demoraram/)).toBeNull()
  })

  it('rotuloCauda sem nenhuma categoria da cauda: sem item de legenda', () => {
    desenhar({
      marcasNaCategoria: [],
      rotuloCauda: 'Demoraram mais',
      categorias: FAIXAS.map(({ cauda: _c, ...r }) => r),
    })
    expect(screen.queryByText('Demoraram mais')).toBeNull()
  })

  it('marcas vazias por padrão: nenhuma linha vertical e aria-label de marca ausente', () => {
    const { container } = desenhar()
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(0)
    expect(screen.queryAllByRole('img', { name: /na faixa/ })).toHaveLength(0)
  })

  it('marca numa categoria existente e outra inexistente: só a existente desenha', () => {
    const { container } = desenhar({
      marcasNaCategoria: [
        { categoria: '3-5', rotulo: 'Boa', traco: 'solido' },
        { categoria: 'x', rotulo: 'Ruim', traco: 'solido' },
      ],
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(1)
    expect(screen.queryByText('Ruim')).toBeNull()
  })

  it('categoria em andamento recebe a marca (o eixo usa o rótulo com "(em andamento)")', () => {
    const { container } = desenhar({
      categorias: [...FAIXAS.slice(0, 3), { rotulo: '9+', emAndamento: true, valores: { n: 2 } }],
      marcasNaCategoria: [{ categoria: '9+', rotulo: 'Marca', traco: 'solido' }],
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(1)
  })

  it('tabela equivalente: cada faixa é uma linha com a contagem, para a cauda também', () => {
    desenhar(
      { marcasNaCategoria: [{ categoria: '6-8', rotulo: 'Prazo seguro', traco: 'solido' }] },
      'tabela',
    )
    for (const f of ['0-2', '3-5', '6-8', '9+'])
      expect(screen.getByRole('rowheader', { name: f })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: '6-8' }).closest('tr')).toHaveTextContent('6')
  })

  it('cauda sem rotuloCauda: a legenda tem o mesmo número de itens que sem cauda', () => {
    const { unmount } = desenhar({ categorias: FAIXAS.map(({ cauda: _c, ...r }) => r) })
    const sem = screen.getByRole('list', { name: 'Legenda' }).querySelectorAll('li').length
    unmount()
    desenhar()
    expect(screen.getByRole('list', { name: 'Legenda' }).querySelectorAll('li')).toHaveLength(sem)
  })

  it('orientação horizontal: marcas não desenham linha (só em colunas)', () => {
    const { container } = desenhar({
      orientacao: 'horizontal',
      marcasNaCategoria: [{ categoria: '3-5', rotulo: 'Marca', traco: 'solido' }],
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(0)
    expect(screen.queryByText('Marca')).toBeNull()
  })

  it('o rótulo fica ao lado da linha, não sobre ela (deslocamento de 4 px)', () => {
    const { container } = desenhar({
      marcasNaCategoria: [{ categoria: '3-5', rotulo: 'Marca', traco: 'solido' }],
    })
    const x1 = Number(container.querySelector('.recharts-reference-line line')?.getAttribute('x1'))
    const xt = Number(container.querySelector('.recharts-reference-line text')?.getAttribute('x'))
    expect(xt - x1).toBe(4)
  })
})
