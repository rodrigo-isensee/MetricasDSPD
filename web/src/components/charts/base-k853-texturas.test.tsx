import { render } from '@testing-library/react'
import { cloneElement, useEffect, type ComponentProps, type ReactElement } from 'react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { AreaEmpilhada, Histograma } from '.'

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
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const envolver = (n: ReactElement) => (
  <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>{n}</ModoTabelaContext.Provider>
)

describe('K-853: série sem papel é sólida (UX 121-k605-l5-cores, critério 4)', () => {
  it('CFD: nenhuma faixa ganha textura sorteada', () => {
    const series = ['a', 'b', 'c', 'd', 'e'].map((chave) => ({ chave, rotulo: chave }))
    const pontos = ['2026-01', '2026-02', '2026-03'].map((x) => ({
      x,
      valores: { a: 5, b: 4, c: 3, d: 2, e: 1 },
    }))
    const { container } = render(
      envolver(
        <AreaEmpilhada
          pontos={pontos}
          series={series}
          formatarX={(x) => x}
          unidade="itens"
          descricao="Fluxo acumulado"
        />,
      ),
    )
    const fills = [...container.querySelectorAll('.recharts-area-area')].map((n) =>
      n.getAttribute('fill'),
    )
    expect(fills.length).toBe(5)
    for (const f of fills) expect(f).not.toMatch(/^url\(/)
  })

  it('Histograma empilhado: nenhuma classe ganha textura sorteada', () => {
    const faixas = [
      {
        rotulo: '1-2',
        contagem: 5,
        empilhado: [
          { classe: 'A', contagem: 2 },
          { classe: 'B', contagem: 2 },
          { classe: 'C', contagem: 1 },
        ],
      },
      {
        rotulo: '3-4',
        contagem: 3,
        empilhado: [
          { classe: 'A', contagem: 1 },
          { classe: 'B', contagem: 1 },
          { classe: 'C', contagem: 1 },
        ],
      },
    ] as unknown as ComponentProps<typeof Histograma>['faixas']
    const { container } = render(
      envolver(<Histograma faixas={faixas} unidadeX="dias úteis" descricao="Tempo" />),
    )
    const fills = [
      ...container.querySelectorAll('.recharts-bar-rectangle path, .recharts-bar-rectangle rect'),
    ].map((n) => n.getAttribute('fill'))
    expect(fills.length).toBeGreaterThan(0)
    for (const f of fills) expect(f).not.toMatch(/^url\(/)
  })
})

describe('K-605 CA-9: contraste dos tokens (WCAG 1.4.11, 3:1; valores do tokens.css)', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')
  const iEscuro = css.indexOf("[data-theme='dark'] {")
  const temas = { claro: css.slice(css.indexOf(':root'), iEscuro), escuro: css.slice(iEscuro) }
  const token = (bloco: string, nome: string) => {
    const m = new RegExp(`${nome}:\\s*(#[0-9a-f]{6})`, 'i').exec(bloco)
    if (!m) throw new Error(`token ${nome} ausente`)
    return m[1] as string
  }
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const razao = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number]
    return (x + 0.05) / (y + 0.05)
  }

  for (const [tema, bloco] of Object.entries(temas)) {
    const sup = () => token(bloco, '--superficie')
    it(`${tema}: alerta e borda da neutra contra a superfície, 3:1 ou mais`, () => {
      expect(razao(token(bloco, '--serie-alerta'), sup())).toBeGreaterThanOrEqual(3)
      expect(razao(token(bloco, '--serie-neutra-borda'), sup())).toBeGreaterThanOrEqual(3)
    })
    it(`${tema}: neutra contra alerta (par que se toca na pilha), 3:1 ou mais`, () => {
      expect(
        razao(token(bloco, '--serie-neutra'), token(bloco, '--serie-alerta')),
      ).toBeGreaterThanOrEqual(3)
    })
    it(`${tema}: a neutra sem a borda reprova contra a superfície (a borda é obrigatória)`, () => {
      expect(razao(token(bloco, '--serie-neutra'), sup())).toBeLessThan(3)
    })
  }

  // CA-12 (tritanopia, matiz próximo): serie-alerta (vermelho) e serie-2 (laranja) não dividem gráfico.
  // O alerta só entra em pilha de estado (neutra + alerta); serie-2 só em gráfico por tipo.
  it('CA-12: o mapa de cores por tipo não usa serie-alerta', () => {
    const tema = readFileSync(resolve(process.cwd(), 'src/components/charts/tema.ts'), 'utf8')
    const marca = tema.slice(tema.indexOf('marcaDoTipo'))
    expect(marca).not.toMatch(/serie-alerta/)
  })
})
