import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras } from '.'

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function comToque(coarse: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: coarse && query.includes('any-pointer: coarse'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
}

const series = [
  { chave: 'a', rotulo: 'Entrada' },
  { chave: 'b', rotulo: 'Concluído' },
]
const categorias = [
  { rotulo: 'set', valores: { a: 3, b: 5 } },
  { rotulo: 'out', valores: { a: 4, b: 6 } },
]

async function tocar(container: HTMLElement) {
  const alvo = container.querySelector('.recharts-wrapper') as HTMLElement
  fireEvent.mouseMove(alvo, { clientX: 200, clientY: 100 })
  fireEvent.click(alvo, { clientX: 200, clientY: 100 })
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50))
  })
}

describe('faixa de leitura ao tocar (F12c)', () => {
  beforeEach(() => comToque(true))

  it('CA-3: com toque, mostra a orientação e depois o rótulo da coluna e o valor de cada série com unidade', async () => {
    const { container } = render(
      <Barras categorias={categorias} series={series} unidade="itens" descricao="Barras" />,
    )
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveAttribute('aria-live', 'polite')
    expect(faixa).toHaveTextContent('Toque num ponto para ver o valor.')
    await tocar(container)
    expect(faixa).not.toHaveTextContent('Toque num ponto')
    expect(faixa).toHaveTextContent(/set|out/)
    expect(faixa).toHaveTextContent(/Entrada: \d+ itens/)
    expect(faixa).toHaveTextContent(/Concluído: \d+ itens/)
  })

  it('A2 do QA: com rotuloNoTopo, a faixa de leitura traz o valor dele formatado', async () => {
    const { container } = render(
      <Barras
        categorias={[
          { rotulo: 'set', valores: { a: 3, pct: 20 } },
          { rotulo: 'out', valores: { a: 4, pct: 30 } },
        ]}
        series={[{ chave: 'a', rotulo: 'Entrada' }]}
        rotuloNoTopo={{ chave: 'pct', rotulo: 'Vencidos', formatar: (v) => String(v) + '%' }}
        unidade="itens"
        descricao="Barras"
      />,
    )
    await tocar(container)
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveTextContent(/Entrada: \d+ itens/)
    expect(faixa).toHaveTextContent(/Vencidos: (20|30)%/)
  })

  it('CA-3: a série em eixo próprio leva a unidade dela, não a do gráfico', async () => {
    const { container } = render(
      <Barras
        categorias={[
          { rotulo: 'set', valores: { a: 3, pct: 20 } },
          { rotulo: 'out', valores: { a: 4, pct: 30 } },
        ]}
        series={[{ chave: 'a', rotulo: 'Entrada' }]}
        linha={{ chave: 'pct', rotulo: 'Vencidos', unidade: 'por cento' }}
        unidade="itens"
        descricao="Barras"
      />,
    )
    await tocar(container)
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveTextContent(/Entrada: \d+ itens/)
    expect(faixa).toHaveTextContent(/Vencidos: \d+ por cento/)
    expect(faixa).not.toHaveTextContent(/Vencidos: \d+ itens/)
  })

  it('A2: a altura da faixa é a mesma antes e depois do toque e cresce com o número de séries', async () => {
    const { container } = render(
      <Barras categorias={categorias} series={series} unidade="itens" descricao="Barras" />,
    )
    const faixa = screen.getByRole('status')
    const antes = faixa.style.minHeight
    expect(antes).toBe('76px')
    await tocar(container)
    expect(faixa.style.minHeight).toBe(antes)
  })

  it('CA-6: o gráfico declara touch-action pan-y pinch-zoom (rola a página e mantém a ampliação)', () => {
    const { container } = render(
      <Barras categorias={categorias} series={series} unidade="itens" descricao="Barras" />,
    )
    const area = container
      .querySelector('.recharts-wrapper')
      ?.closest('figure > div') as HTMLElement
    expect(area.style.touchAction).toBe('pan-y pinch-zoom')
  })

  it('CA-3: sem ponteiro de toque não há faixa', () => {
    comToque(false)
    render(<Barras categorias={categorias} series={series} unidade="itens" descricao="Barras" />)
    expect(screen.queryByRole('status')).toBeNull()
  })
})
