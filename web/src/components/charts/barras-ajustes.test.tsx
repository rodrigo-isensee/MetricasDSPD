import { render, screen, within } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { larguraRotulosEfetiva, margemDoValor } from './Barras'
import { planejar } from './planejarBarras'
import { Barras, type CategoriaBarra } from '.'

const simulado = vi.hoisted(() => ({ largura: 640 }))

// jsdom não mede layout: o contêiner informa a largura simulada pelo mesmo `onResize` que o navegador aciona.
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
      useEffect(() => onResize?.(simulado.largura, 300), [onResize])
      return cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: simulado.largura,
        height: 300,
      })
    },
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => {
  simulado.largura = 640
})

const SERIE = [{ chave: 'n', rotulo: 'Chamados' }]
const AGRUPAR = { substantivo: 'sistemas', unidade: 'chamados' }

const sistemas = (n: number, valor = (i: number) => 100 - i): CategoriaBarra[] =>
  Array.from({ length: n }, (_, i) => ({ rotulo: `Sistema ${i + 1}`, valores: { n: valor(i) } }))

function desenhar(categorias: CategoriaBarra[], props = {}) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Chamados por sistema"
        orientacao="horizontal"
        unidade="chamados"
        semLegenda
        series={SERIE}
        agrupar={AGRUPAR}
        categorias={categorias}
        {...props}
      />
    </ModoTabelaContext.Provider>,
  )
}

const rotulos = () =>
  [...screen.getByRole('figure').querySelectorAll('text > title')].map((t) => t.textContent)

const linhasDaTabela = () =>
  within(screen.getByRole('table', { hidden: true }))
    .getAllByRole('row', { hidden: true })
    .map((l) => l.textContent)

describe('Outros no percentual recalcula sobre contagens (review A2)', () => {
  const cats: CategoriaBarra[] = [
    ...Array.from({ length: 10 }, (_, i) => ({
      rotulo: `G${i}`,
      total: 1000 - i,
      valores: { a: 50, b: 50 },
      contagens: { a: 500, b: 500 },
    })),
    { rotulo: 'X1', total: 100, valores: { a: 100, b: 0 }, contagens: { a: 100, b: 0 } },
    { rotulo: 'X2', total: 10, valores: { a: 100, b: 0 }, contagens: { a: 10, b: 0 } },
    { rotulo: 'X3', total: 10, valores: { a: 0, b: 100 }, contagens: { a: 0, b: 10 } },
  ]

  it('o valor de Outros em "a" é 110 de 120 (91,7%), não a soma nem a média dos percentuais', () => {
    const plano = planejar(cats, ['a', 'b'], 'percentual', AGRUPAR)
    expect(plano.outros?.valores.a).toBeCloseTo((110 / 120) * 100, 5)
    expect(plano.outros?.valores.b).toBeCloseTo((10 / 120) * 100, 5)
  })

  it('com valores de contagem (sem `contagens`), Outros soma as contagens', () => {
    const contagens = cats.map(({ contagens: _c, ...c }) => ({
      ...c,
      valores: { a: c.valores.a === 100 ? 10 : 5, b: 1 },
    }))
    const plano = planejar(contagens, ['a', 'b'], 'percentual', AGRUPAR)
    expect(plano.outros?.valores.b).toBe(3)
  })
})

describe('categoria fixa no fim (O19, Não classificado)', () => {
  const cats: CategoriaBarra[] = [
    ...sistemas(13),
    { rotulo: 'Não classificado', fixaNoFim: true, valores: { n: 500 } },
  ]

  it('fica depois de Outros no gráfico, fora de Outros, mesmo sendo a maior', () => {
    desenhar(cats)
    const nomes = rotulos()
    expect(nomes.at(-1)).toBe('Não classificado')
    expect(nomes.at(-2)).toBe('Outros (3 sistemas)')
    expect(nomes).toHaveLength(12)
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent('Outros: 3 sistemas, 267')
    // 955 + 267 + 500 (a fixa entra no total, review A5): a frase fecha com a linha Total da tabela.
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 955 de 1.722 chamados (55%)',
    )
  })
})

describe('frase fecha com o total, dizendo o que ficou fora por não ter valor calculado (review A1)', () => {
  it('soma o volume das categorias sem estatística no total e o diz na frase', () => {
    const cats: CategoriaBarra[] = [
      ...sistemas(13),
      { rotulo: 'Pequeno 1', total: 7, valores: { n: null } },
      { rotulo: 'Pequeno 2', total: 3, valores: { n: null } },
    ]
    desenhar(cats)
    // 955 + 267 + 10 = 1.232.
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 955 de 1.232 chamados (78%). Outros: 3 sistemas, 267 chamados. Fora do gráfico por não ter valor calculado: 2 sistemas, 10 chamados.',
    )
  })
})

describe('linha Total da tabela (UX A1 e A6)', () => {
  it('medida que não soma não tem Total', () => {
    desenhar(sistemas(13), { agrupar: { ...AGRUPAR, somavel: false } })
    render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="Medianas"
          orientacao="horizontal"
          series={SERIE}
          agrupar={{ ...AGRUPAR, somavel: false }}
          categorias={sistemas(13)}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(screen.queryByRole('rowheader', { name: 'Total' })).toBeNull()
  })

  it('percentual com valores em contagem (T5) tem Total; com percentuais e contagens (E7) não tem', () => {
    const contagens = sistemas(13).map((c) => ({ ...c, valores: { n: 10 } }))
    const a = render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="T5"
          orientacao="horizontal"
          modo="percentual"
          series={SERIE}
          agrupar={AGRUPAR}
          categorias={contagens}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(within(a.container).getByRole('rowheader', { name: 'Total' })).toBeVisible()
    a.unmount()
    const b = render(
      <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
        <Barras
          descricao="E7"
          orientacao="horizontal"
          modo="percentual"
          series={SERIE}
          agrupar={AGRUPAR}
          categorias={sistemas(13).map((c) => ({
            ...c,
            total: 10,
            contagens: { n: 10 },
            valores: { n: 100 },
          }))}
        />
      </ModoTabelaContext.Provider>,
    )
    expect(within(b.container).queryByRole('rowheader', { name: 'Total' })).toBeNull()
    expect(linhasDaTabela().length).toBeGreaterThan(13)
  })
})

describe('largura do rótulo em tela estreita (CA-19)', () => {
  it('abaixo de 640 px o rótulo fica em até 40% e a barra com pelo menos 120 px', () => {
    for (const largura of [639, 480, 375, 360, 320]) {
      const rotulo = larguraRotulosEfetiva(220, largura, 40)
      expect(rotulo).toBeLessThanOrEqual(Math.floor(largura * 0.4))
      expect(largura - rotulo - 4 - 40).toBeGreaterThanOrEqual(120)
    }
  })

  it('de 640 px para cima vale a largura informada, e uma largura menor nunca cresce', () => {
    expect(larguraRotulosEfetiva(220, 640, 40)).toBe(220)
    expect(larguraRotulosEfetiva(220, undefined, 40)).toBe(220)
    expect(larguraRotulosEfetiva(100, 600, 40)).toBe(100)
  })

  it('o gráfico desenhado numa área de 360 px quebra o rótulo para caber em 40%', () => {
    simulado.largura = 360
    const longo = 'Sistema de Gestão Integrada de Atendimento ao Cliente Final'
    desenhar([{ rotulo: longo, valores: { n: 5 } }], { larguraRotulos: 220 })
    const texto = [...screen.getByRole('figure').querySelectorAll('text')].find(
      (t) => t.querySelector('title')?.textContent === longo,
    )
    // 40% de 360 = 144 px: cada linha tem no máximo 22 caracteres (6,5 px cada), em vez dos 33 de 220 px (K-688: o rótulo quebra em duas linhas).
    const linhas = [...(texto?.querySelectorAll('tspan') ?? [])].map((t) => t.textContent)
    expect(linhas.length).toBeGreaterThan(0)
    for (const l of linhas) expect(l.length).toBeLessThanOrEqual(22)
  })
})

describe('margem do valor no fim da barra (UX A2)', () => {
  it('cresce com o maior texto: "1.234,5" (7 caracteres) cabe, "9" fica no mínimo de 40 px', () => {
    expect(margemDoValor(1)).toBe(40)
    expect(margemDoValor(3)).toBe(40)
    // 7 caracteres x 7 px + 16 = 65 px: a margem fixa antiga de 40 px cortaria o número.
    expect(margemDoValor('1.234,5'.length)).toBe(65)
    expect(margemDoValor('1.234,5'.length)).toBeGreaterThan(margemDoValor('9'.length))
  })
})

describe('rótulos do eixo com pouco espaço por linha (CA-6)', () => {
  const rotulosDoEixo = (container: HTMLElement) =>
    container.querySelectorAll('.recharts-yAxis .recharts-cartesian-axis-tick').length

  it('com 24 px ou mais por linha mostra todos; abaixo disso pula rótulos em vez de sobrepor', () => {
    const folgado = desenhar(sistemas(12), { altura: 600 })
    const todos = rotulosDoEixo(folgado.container)
    folgado.unmount()
    // 12 linhas em 200 px: 12 px por linha, metade do mínimo de 24 px, então um rótulo sim, outro não.
    const apertado = desenhar(sistemas(12), { altura: 200 })
    expect(todos).toBe(12)
    expect(rotulosDoEixo(apertado.container)).toBe(6)
  })

  it('com rótulos de duas linhas (K-688) o mínimo sobe para 28 px: a 26 px por linha pula rótulos', () => {
    const longos = Array.from({ length: 10 }, (_, i) => ({
      rotulo: `Fila de análise do sistema ${i + 1}`,
      valores: { n: 10 - i },
    }))
    // 10 linhas a 26 px: 56 + 260 = 316 px. Com 24 px de mínimo mostraria todos; duas linhas (uns 25 px) encostam.
    const r = desenhar(longos, { altura: 316 })
    expect(rotulosDoEixo(r.container)).toBeLessThan(10)
  })
})
