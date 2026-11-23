import { render } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra } from '.'

const contêiner = vi.hoisted(() => {
  const c: { largura: number | undefined } = { largura: 640 }
  return c
})

// jsdom não mede layout: o contêiner informa a largura escolhida pelo teste (ou nenhuma, antes da medição).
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
      useEffect(() => {
        if (contêiner.largura !== undefined) onResize?.(contêiner.largura, 300)
      }, [onResize])
      return cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: contêiner.largura ?? 640,
        height: 300,
      })
    },
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
beforeEach(() => {
  contêiner.largura = 640
})

const MESES = ['jan/2026', 'fev/2026', 'mar/2026']

const mesDe = (i: number): string => MESES[i % MESES.length] ?? ''

/** Entrada e saída por mês, como o O7 monta: E leva o mês, S só a letra. */
const meses = (n: number): CategoriaBarra[] =>
  Array.from({ length: n }, (_, i): CategoriaBarra[] => {
    const mes = mesDe(i)
    return [
      { rotulo: `${mes} ${i} entrada`, eixo: { curto: 'E', mes }, valores: { n: 1 } },
      { rotulo: `${mes} ${i} saída`, eixo: { curto: 'S' }, valores: { n: 1 } },
    ]
  }).flat()

function desenhar(categorias: CategoriaBarra[]) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Entrada e saída por mês"
        orientacao="vertical"
        unidade="cards"
        semLegenda
        series={[{ chave: 'n', rotulo: 'Cards' }]}
        categorias={categorias}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('eixo curto das colunas (O7-1)', () => {
  it('com espaço por barra, o mês aparece com o ano', () => {
    const { container } = desenhar(meses(2))
    const tspans = [...container.querySelectorAll('tspan')].map((t) => t.textContent)
    expect(tspans).toContain('jan/2026')
    expect(tspans).toContain('fev/2026')
  })

  it('com barras estreitas, o mês perde o ano para caber', () => {
    // 20 barras em 640 px: menos de 36 px por barra.
    const { container } = desenhar(meses(10))
    const tspans = [...container.querySelectorAll('tspan')].map((t) => t.textContent)
    expect(tspans).toContain('jan')
    expect(tspans).not.toContain('jan/2026')
  })

  it('antes de medir a largura, mantém o mês com o ano', () => {
    contêiner.largura = undefined
    const { container } = desenhar(meses(10))
    const tspans = [...container.querySelectorAll('tspan')].map((t) => t.textContent)
    expect(tspans).toContain('jan/2026')
    expect(tspans).not.toContain('jan')
  })

  it('categoria sem eixo curto mostra o seu próprio rótulo', () => {
    const { container } = desenhar([...meses(1), { rotulo: 'Sem eixo', valores: { n: 2 } }])
    const textos = [...container.querySelectorAll('text')].map((t) => t.textContent)
    expect(textos.some((t) => t.includes('Sem eixo'))).toBe(true)
  })
})
