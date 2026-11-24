import { fireEvent, render, screen, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, TooltipTema, type CategoriaBarra } from '.'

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

const SERIES = [
  { chave: 'a', rotulo: 'Melhoria' },
  { chave: 'b', rotulo: 'Incidente' },
]
const CATEGORIAS: CategoriaBarra[] = [
  { rotulo: 'set/2026 - Entrada', valores: { a: 100, b: 32 } },
  { rotulo: 'out/2026 - Entrada', emAndamento: true, valores: { a: 5, b: null } },
]

function desenhar(modo: 'empilhado' | 'agrupado' | 'percentual' = 'empilhado', unidade = 'cards') {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Entrada por mês"
        unidade={unidade}
        modo={modo}
        somaTotal
        categorias={CATEGORIAS}
        series={SERIES}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('TooltipTema com total', () => {
  const payload = [
    { name: 'Melhoria', value: 100, dataKey: 'a' },
    { name: 'Incidente', value: 32, dataKey: 'b' },
  ]
  it('mostra o total primeiro e depois os tipos, na ordem recebida (a da legenda)', () => {
    render(
      <TooltipTema
        active
        label="set/2026 - Entrada"
        payload={payload}
        total={() => 'set/2026 - Entrada: 132 cards'}
      />,
    )
    const total = screen.getByText('set/2026 - Entrada: 132 cards')
    const itens = screen.getAllByRole('listitem').map((l) => l.textContent)
    expect(itens).toEqual(['Melhoria: 100', 'Incidente: 32'])
    const lista = screen.getByRole('list')
    expect(total.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('com total, só o total fica em negrito e o cabeçalho não repete rótulo nem andamento', () => {
    const { container } = render(
      <TooltipTema
        active
        label="out/2026 - Entrada (em andamento)"
        payload={payload}
        total={() => 'out/2026 - Entrada: 5 cards (em andamento, ainda pode mudar)'}
      />,
    )
    expect(container.querySelectorAll('.font-semibold')).toHaveLength(1)
    expect(screen.queryByText('out/2026 - Entrada (em andamento)')).toBeNull()
    expect(screen.getByTestId('tooltip-total')).toHaveClass('font-semibold')
  })
  it('com total, cada linha traz a amostra de cor da série e a unidade', () => {
    render(
      <TooltipTema
        active
        label="x"
        payload={payload}
        total={() => 'x: 132 cards'}
        unidade="cards"
        cores={{ a: 'rgb(1, 2, 3)', b: 'rgb(4, 5, 6)' }}
      />,
    )
    expect(screen.getAllByRole('listitem').map((l) => l.textContent)).toEqual([
      'Melhoria: 100 cards',
      'Incidente: 32 cards',
    ])
    const amostras = screen.getAllByTestId('tooltip-amostra')
    expect(amostras).toHaveLength(2)
    expect(amostras[0]).toHaveStyle({ backgroundColor: 'rgb(1, 2, 3)' })
    expect(amostras[0]).toHaveAttribute('aria-hidden', 'true')
  })
  it('a unidade vai só nas séries empilhadas; a linha sobreposta mantém o formato dela', () => {
    render(
      <TooltipTema
        active
        label="x"
        payload={[...payload, { name: 'Bugs por card', value: 0.5, dataKey: 'linha' }]}
        formatar={(v, k) => (k === 'linha' ? v.toFixed(2).replace('.', ',') : String(v))}
        total={() => 'x: 132 cards'}
        unidade="cards"
        cores={{ a: 'rgb(1, 2, 3)', b: 'rgb(4, 5, 6)' }}
      />,
    )
    expect(screen.getAllByRole('listitem').map((l) => l.textContent)).toEqual([
      'Melhoria: 100 cards',
      'Incidente: 32 cards',
      'Bugs por card: 0,50',
    ])
  })
  it('sem total, a dica fica como antes', () => {
    render(<TooltipTema active label="x" payload={payload} />)
    expect(screen.queryByTestId('tooltip-total')).toBeNull()
  })
})

describe('Barras empilhadas sem somaTotal (T1: medianas por bloco)', () => {
  const T1: CategoriaBarra[] = [{ rotulo: 'Alta (P85 do total: 12)', valores: { a: 2, b: 3 } }]
  function t1(modo: 'grafico' | 'tabela') {
    return render(
      <ModoTabelaContext.Provider value={{ modo }}>
        <Barras
          descricao="Lead time por prioridade"
          unidade="dias úteis"
          modo="empilhado"
          categorias={T1}
          series={SERIES}
        />
      </ModoTabelaContext.Provider>,
    )
  }
  it('no gráfico: sem rótulo acessível com total', () => {
    t1('grafico')
    expect(screen.queryAllByRole('img', { name: /dias úteis\. / })).toHaveLength(0)
  })
  it('na tabela: sem coluna Total', () => {
    t1('tabela')
    expect(screen.queryByRole('columnheader', { name: /^Total/ })).toBeNull()
  })
  it('a dica não traz total e mantém o cabeçalho com o rótulo', () => {
    render(
      <TooltipTema
        active
        label="Alta (P85 do total: 12)"
        payload={[{ name: 'Melhoria', value: 2, dataKey: 'a' }]}
      />,
    )
    expect(screen.queryByTestId('tooltip-total')).toBeNull()
    expect(screen.getByText('Alta (P85 do total: 12)')).toBeInTheDocument()
  })
})

describe('Barras empilhadas: total da coluna', () => {
  it('rótulo acessível de cada barra traz o total em palavras e o valor do tipo', () => {
    desenhar()
    expect(
      screen.getAllByRole('img', {
        name: 'set/2026 - Entrada: 132 cards. Melhoria: 100 cards',
      }),
    ).toHaveLength(1)
    expect(
      screen.getAllByRole('img', {
        name: /^set\/2026 - Entrada: 132 cards\. Incidente: 32 cards$/,
      }),
    ).toHaveLength(1)
  })
  it('mês em andamento diz no total que está em andamento', () => {
    desenhar()
    expect(
      screen.getAllByRole('img', { name: /^out\/2026 - Entrada: 5 cards \(em andamento/ }).length,
    ).toBeGreaterThan(0)
  })
  it('a tabela equivalente ganha a coluna Total com a soma por linha', () => {
    render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="Entrada por mês"
          unidade="cards"
          modo="empilhado"
          somaTotal
          categorias={CATEGORIAS}
          series={SERIES}
        />
      </ModoTabelaContext.Provider>,
    )
    const tabela = screen.getByRole('table')
    expect(within(tabela).getByRole('columnheader', { name: 'Total (cards)' })).toBeInTheDocument()
    const linhas = within(tabela).getAllByRole('row').slice(1)
    expect(linhas[0]).toHaveTextContent('132')
    expect(linhas[1]).toHaveTextContent('em andamento')
  })
  it('agrupado, percentual e unidade em % não ganham total', () => {
    desenhar('agrupado')
    expect(screen.queryAllByRole('img', { name: /cards\. / })).toHaveLength(0)
  })
  it('unidade em % (proporção) não soma', () => {
    desenhar('empilhado', '%')
    expect(screen.queryAllByRole('img', { name: /%\. / })).toHaveLength(0)
  })
})

describe('Barras empilhadas: coluna vazia e ligação com a dica', () => {
  const COM_VAZIA: CategoriaBarra[] = [
    ...CATEGORIAS,
    { rotulo: 'nov/2026 - Entrada', valores: { a: null, b: null } },
  ]
  it('coluna sem nenhum valor mostra traço na tabela, e não 0', () => {
    render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="Entrada por mês"
          unidade="cards"
          modo="empilhado"
          somaTotal
          categorias={COM_VAZIA}
          series={SERIES}
        />
      </ModoTabelaContext.Provider>,
    )
    const linhas = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    const vazia = linhas.find((l) => l.textContent.includes('nov/2026'))
    expect(vazia).toBeDefined()
    const celulas = within(vazia as HTMLElement).getAllByRole('cell')
    expect(celulas[celulas.length - 1]).toHaveTextContent('—')
  })
  it('coluna sem valor não ganha rótulo acessível com total', () => {
    render(
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <Barras
          descricao="Entrada por mês"
          unidade="cards"
          modo="empilhado"
          somaTotal
          categorias={COM_VAZIA}
          series={SERIES}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(screen.queryAllByRole('img', { name: /^nov\/2026 - Entrada: / })).toHaveLength(0)
  })
  it('a dica real do gráfico mostra o total da coluna sobre a qual o ponteiro passa', () => {
    const { container } = desenhar()
    const area = container.querySelector('.recharts-wrapper') as HTMLElement
    expect(area).not.toBeNull()
    area.getBoundingClientRect = () =>
      ({ left: 0, top: 0, right: 640, bottom: 300, width: 640, height: 300, x: 0, y: 0 }) as DOMRect
    Object.defineProperty(area, 'offsetWidth', { value: 640 })
    Object.defineProperty(area, 'offsetHeight', { value: 300 })
    const alvos = [area, ...Array.from(area.querySelectorAll('svg, .recharts-bar-rectangle, rect'))]
    for (const a of alvos) {
      fireEvent.mouseEnter(a, { clientX: 120, clientY: 150 })
      fireEvent.mouseMove(a, { clientX: 120, clientY: 150 })
      fireEvent.mouseOver(a, { clientX: 120, clientY: 150 })
    }
    const svg = area.querySelector('svg') as SVGElement
    fireEvent.focus(svg)
    fireEvent.keyDown(svg, { key: 'ArrowRight' })
    const total = screen.queryByTestId('tooltip-total')
    expect(total).not.toBeNull()
    // O ponteiro cai na coluna em andamento (ramo da chave com sufixo); ArrowLeft vai à coluna fechada (chave sem sufixo).
    expect(total).toHaveTextContent(/^out\/2026 - Entrada: 5 cards \(em andamento/)
    fireEvent.keyDown(svg, { key: 'ArrowLeft' })
    expect(screen.getByTestId('tooltip-total')).toHaveTextContent(
      /^set\/2026 - Entrada: 132 cards$/,
    )
  })
})
