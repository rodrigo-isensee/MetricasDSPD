import { render, screen, within } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { planejar } from './planejarBarras'
import { Barras, TooltipTema, type CategoriaBarra } from '.'

const simulado = vi.hoisted(() => ({
  rotulo: 'Sistema 1',
  itens: [] as { name: string; value: number; dataKey: string }[],
}))

// jsdom não mede layout nem move o ponteiro: o contêiner dá a largura e o Tooltip já nasce ativo,
// com os itens e o rótulo acima, para provar o texto que o usuário lê ao passar o mouse.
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
        label: simulado.rotulo,
        payload: simulado.itens,
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const AGRUPAR = { substantivo: 'sistemas', unidade: 'chamados' }

const sistemas = (n: number, valor = (i: number): number | null => 100 - i): CategoriaBarra[] =>
  Array.from({ length: n }, (_, i) => ({ rotulo: `Sistema ${i + 1}`, valores: { n: valor(i) } }))

function desenhar(categorias: CategoriaBarra[], props = {}) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Chamados por sistema"
        orientacao="horizontal"
        unidade="chamados"
        semLegenda
        series={[{ chave: 'n', rotulo: 'Chamados' }]}
        agrupar={AGRUPAR}
        categorias={categorias}
        {...props}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('texto do tooltip das barras', () => {
  it('a barra Outros traz a nota com a soma e o caminho da lista completa', () => {
    simulado.rotulo = 'Outros (3 sistemas)'
    simulado.itens = [{ name: 'Chamados', value: 267, dataKey: 'n' }]
    desenhar(sistemas(13))
    expect(screen.getByText('Chamados: 267')).toBeInTheDocument()
    expect(
      screen.getByText('Outros: 3 sistemas, 267 chamados. A lista está em Ver como tabela.'),
    ).toBeInTheDocument()
  })

  it('uma barra comum não traz nota', () => {
    simulado.rotulo = 'Sistema 1'
    simulado.itens = [{ name: 'Chamados', value: 100, dataKey: 'n' }]
    desenhar(sistemas(13))
    expect(screen.getByText('Chamados: 100')).toBeInTheDocument()
    expect(screen.queryByText(/A lista está em Ver como tabela\./)).not.toBeInTheDocument()
  })

  it('a série em linha usa o seu formato; a das barras, o formato do gráfico', () => {
    simulado.rotulo = 'Sistema 1'
    simulado.itens = [
      { name: 'Chamados', value: 100, dataKey: 'n' },
      { name: '% vencidos', value: 7, dataKey: 'l' },
    ]
    desenhar(
      sistemas(3).map((c) => ({ ...c, valores: { ...c.valores, l: 7 } })),
      { linha: { chave: 'l', rotulo: '% vencidos', formatar: (v: number) => `${v} por cento` } },
    )
    expect(screen.getByText('% vencidos: 7 por cento')).toBeInTheDocument()
    expect(screen.getByText('Chamados: 100')).toBeInTheDocument()
  })

  it('a série em linha sem formato próprio cai no formato do gráfico', () => {
    simulado.rotulo = 'Sistema 1'
    simulado.itens = [{ name: '% vencidos', value: 1234, dataKey: 'l' }]
    desenhar(
      sistemas(3).map((c) => ({ ...c, valores: { ...c.valores, l: 7 } })),
      { linha: { chave: 'l', rotulo: '% vencidos' } },
    )
    expect(screen.getByText('% vencidos: 1.234')).toBeInTheDocument()
  })
})

describe('TooltipTema com nota', () => {
  it('mostra a frase da nota sob os valores e some quando a nota não tem texto', () => {
    const { rerender } = render(
      <TooltipTema
        active
        label="Outros"
        payload={[{ name: 'A', value: 3, dataKey: 'a' }]}
        nota={() => 'Detalhe da barra'}
      />,
    )
    expect(screen.getByText('Detalhe da barra')).toBeInTheDocument()
    rerender(
      <TooltipTema
        active
        label="Outros"
        payload={[{ name: 'A', value: 3, dataKey: 'a' }]}
        nota={() => undefined}
      />,
    )
    expect(screen.queryByText('Detalhe da barra')).not.toBeInTheDocument()
  })
})

describe('barra com categoria sem valor medido, até 12 categorias', () => {
  it('a categoria sem valor continua na tabela equivalente e o gráfico desenha as demais', () => {
    simulado.itens = []
    desenhar(sistemas(4, (i) => (i === 2 ? null : 10 + i)))
    const rotulos = [...screen.getByRole('figure').querySelectorAll('text > title')].map(
      (t) => t.textContent,
    )
    expect(rotulos).toEqual(['Sistema 4', 'Sistema 2', 'Sistema 1', 'Sistema 3'])
    // Valor no fim de cada barra: só as três categorias com valor, e nenhum "0" no lugar da que não tem (A6).
    const valores = [...document.querySelectorAll('.recharts-label-list text')].map(
      (t) => t.textContent,
    )
    expect(valores).toEqual(['13', '11', '10'])
    expect(valores).not.toContain('0')
  })

  it('a tabela equivalente mostra a categoria sem valor com travessão, nunca com 0', () => {
    simulado.itens = []
    render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="Chamados por sistema"
          orientacao="horizontal"
          unidade="chamados"
          semLegenda
          series={[{ chave: 'n', rotulo: 'Chamados' }]}
          agrupar={AGRUPAR}
          categorias={sistemas(4, (i) => (i === 2 ? null : 10 + i))}
        />
      </ModoTabelaContext.Provider>,
    )
    const linha = screen.getByRole('row', { name: /Sistema 3/ })
    expect(within(linha).getByRole('rowheader')).toHaveTextContent('Sistema 3')
    expect(
      within(linha)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['—'])
    expect(screen.queryByRole('cell', { name: '0' })).toBeNull()
  })
})

describe('Outros nas bordas do cálculo', () => {
  const dez = (extra: CategoriaBarra[]) =>
    planejar(
      [
        ...Array.from({ length: 10 }, (_, i) => ({
          rotulo: `G${i}`,
          total: 1000 - i,
          valores: { a: 50, b: 50 },
          contagens: { a: 500, b: 500 },
        })),
        ...extra,
      ],
      ['a', 'b'],
      'percentual',
      AGRUPAR,
    )

  it('percentual: demais sem a contagem de uma série contam zero nela', () => {
    const plano = dez([
      { rotulo: 'X1', total: 10, valores: { a: 100, b: 0 }, contagens: { a: 10 } },
      { rotulo: 'X2', total: 10, valores: { a: 0, b: 100 }, contagens: { a: 0, b: 10 } },
      { rotulo: 'X3', total: 10, valores: { a: 0, b: 100 }, contagens: { a: 0, b: 10 } },
    ])
    expect(plano.outros?.valores.a).toBeCloseTo((10 / 30) * 100, 5)
    expect(plano.outros?.valores.b).toBeCloseTo((20 / 30) * 100, 5)
  })

  it('percentual: demais de volume zero ficam sem percentual, não 0/0', () => {
    const plano = dez([
      { rotulo: 'X1', total: 0, valores: { a: 0, b: 0 }, contagens: { a: 0, b: 0 } },
      { rotulo: 'X2', total: 0, valores: { a: 0, b: 0 }, contagens: { a: 0, b: 0 } },
      { rotulo: 'X3', total: 0, valores: { a: 0, b: 0 }, contagens: { a: 0, b: 0 } },
    ])
    expect(plano.outros?.valores).toEqual({ a: null, b: null })
  })

  it('série que nenhum dos demais mediu fica sem valor em Outros', () => {
    const plano = planejar(
      [
        ...Array.from({ length: 10 }, (_, i) => ({
          rotulo: `G${i}`,
          valores: { a: 10 - i, b: 5 },
        })),
        ...['X1', 'X2', 'X3'].map((rotulo) => ({ rotulo, valores: { a: 1, b: null } })),
      ],
      ['a', 'b'],
      'agrupado',
      AGRUPAR,
    )
    expect(plano.outros?.valores).toEqual({ a: 3, b: null })
  })
})

describe('espessura do contorno das barras agrupadas', () => {
  const larguras = () =>
    [...document.querySelectorAll('.recharts-bar-rectangle path')].map((p) =>
      p.getAttribute('stroke-width'),
    )

  function agrupado(padrao: 'contorno' | 'liso') {
    simulado.itens = []
    desenhar(sistemas(3), {
      modo: 'agrupado',
      orientacao: 'vertical',
      series: [{ chave: 'n', rotulo: 'Chamados', padrao }],
    })
  }

  it('série com padrão contorno desenha a borda mais grossa (2) em cada barra', () => {
    agrupado('contorno')
    const l = larguras()
    expect(l.length).toBeGreaterThan(0)
    expect(new Set(l)).toEqual(new Set(['2']))
  })

  it('série lisa desenha a borda fina (1)', () => {
    agrupado('liso')
    const l = larguras()
    expect(l.length).toBeGreaterThan(0)
    expect(new Set(l)).toEqual(new Set(['1']))
  })
})
