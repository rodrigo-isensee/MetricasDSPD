import { render, screen } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra, type MarcaNaCategoria } from '.'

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
const MARCAS: MarcaNaCategoria[] = [
  { categoria: '3-5', rotulo: 'Tempo típico: 4 dias úteis', traco: 'tracejado' },
  { categoria: '6-8', rotulo: 'Prazo seguro: 7 dias úteis', traco: 'solido' },
]

function desenhar(props: Partial<React.ComponentProps<typeof Barras>> = {}) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Itens por faixa de dias úteis"
        unidade="itens"
        series={[{ chave: 'n', rotulo: 'Itens', cor: 1 }]}
        categorias={FAIXAS}
        marcasNaCategoria={MARCAS}
        rotuloCauda="Demoraram mais que o prazo seguro"
        {...props}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('Barras: marcas sobre a faixa e cauda listrada (O3, F2)', () => {
  it('escreve o rótulo de cada marca sobre a linha, na faixa indicada', () => {
    const { container } = desenhar()
    expect(screen.getAllByText('Tempo típico: 4 dias úteis').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Prazo seguro: 7 dias úteis').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(2)
  })

  it('descreve cada linha no aria-label, com a faixa em que ela cai', () => {
    desenhar()
    expect(
      screen.getByRole('img', { name: 'Tempo típico: 4 dias úteis, na faixa 3-5' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Prazo seguro: 7 dias úteis, na faixa 6-8' }),
    ).toBeInTheDocument()
  })

  it('distingue as linhas pelo traço, além do texto', () => {
    const { container } = desenhar()
    const linhas = [...container.querySelectorAll('.recharts-reference-line line')]
    expect(linhas[0]?.getAttribute('stroke-dasharray')).toBe('6 4')
    expect(linhas[1]?.getAttribute('stroke-dasharray')).toBeNull()
  })

  it('põe as marcas e a cauda na legenda, sem depender só da cor', () => {
    desenhar()
    expect(screen.getByText('Demoraram mais que o prazo seguro')).toBeInTheDocument()
    expect(screen.getAllByText(/Prazo seguro: 7 dias úteis/).length).toBeGreaterThan(1)
  })

  it('pinta só as barras da cauda com o padrão listrado', () => {
    const { container } = desenhar()
    const barras = [...container.querySelectorAll('.recharts-bar-rectangle path')]
    const preenchimentos = barras.map((b) => b.getAttribute('fill') ?? '')
    expect(preenchimentos).toHaveLength(4)
    expect(preenchimentos[0]).toBe(preenchimentos[1])
    expect(preenchimentos[2]).toBe(preenchimentos[3])
    expect(preenchimentos[2]).not.toBe(preenchimentos[0])
  })

  it('não desenha a linha de uma categoria que não existe e não inventa faixa', () => {
    const { container } = desenhar({
      marcasNaCategoria: [{ categoria: '99-101', rotulo: 'Fora', traco: 'solido' }],
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(0)
    expect(screen.queryByText('Fora')).toBeNull()
  })

  it('sem marcas nem cauda, nada muda: sem linhas verticais e sem legenda da cauda', () => {
    const { container } = desenhar({
      marcasNaCategoria: [],
      categorias: FAIXAS.map(({ cauda: _c, ...resto }) => resto),
    })
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(0)
    expect(screen.queryByText('Demoraram mais que o prazo seguro')).toBeNull()
  })

  it('mantém a tabela equivalente com todas as faixas, para teclado e leitor de tela', () => {
    render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="Itens por faixa de dias úteis"
          unidade="itens"
          series={[{ chave: 'n', rotulo: 'Itens' }]}
          categorias={FAIXAS}
          marcasNaCategoria={MARCAS}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: '9+' })).toBeInTheDocument()
  })
})
