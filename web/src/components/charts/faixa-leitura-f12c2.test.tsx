import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from './filaDeGraficos'
import { AreaEmpilhada, SerieLinhas } from '.'

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
beforeEach(() =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('any-pointer: coarse'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })),
)

const pontos = [
  { x: '2026-09-01', valores: { a: 3, b: 5 } },
  { x: '2026-09-08', valores: { a: 4, b: 6 } },
]
const series = [
  { chave: 'a', rotulo: 'Entrada' },
  { chave: 'b', rotulo: 'Concluído' },
]

async function tocar(container: HTMLElement) {
  const alvo = container.querySelector('.recharts-wrapper') as HTMLElement
  fireEvent.mouseMove(alvo, { clientX: 200, clientY: 100 })
  fireEvent.click(alvo, { clientX: 200, clientY: 100 })
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50))
  })
}

const graficos: Record<string, () => React.ReactElement> = {
  linhas: () => (
    <SerieLinhas
      pontos={pontos}
      series={series}
      formatarX={(x) => x.slice(5)}
      unidade="itens"
      descricao="Linhas"
    />
  ),
  areas: () => (
    <AreaEmpilhada
      pontos={pontos}
      series={series}
      formatarX={(x) => x.slice(5)}
      unidade="itens"
      descricao="Areas"
    />
  ),
}

describe('faixa de leitura ao tocar nas linhas e nas áreas (F12c2)', () => {
  for (const [nome, desenhar] of Object.entries(graficos)) {
    it(`CA-3: ${nome}, mostra a orientação e depois o rótulo e o valor de cada série com unidade`, async () => {
      const { container } = render(desenhar())
      const faixa = screen.getByRole('status')
      expect(faixa).toHaveTextContent('Toque num ponto para ver o valor.')
      const antes = faixa.style.minHeight
      await tocar(container)
      expect(faixa).not.toHaveTextContent('Toque num ponto')
      expect(faixa).toHaveTextContent(/09-0[18]/)
      expect(faixa).toHaveTextContent(/Entrada: \d+ itens/)
      expect(faixa).toHaveTextContent(/Concluído: \d+ itens/)
      expect(faixa.style.minHeight).toBe(antes)
    })

    it(`CA-6: ${nome}, o gráfico declara touch-action pan-y pinch-zoom`, () => {
      const { container } = render(desenhar())
      const area = container
        .querySelector('.recharts-wrapper')
        ?.closest('figure > div') as HTMLElement
      expect(area.style.touchAction).toBe('pan-y pinch-zoom')
    })
  }

  it('CA-3: a série do eixo da direita leva a unidade dela, não a do gráfico', async () => {
    const { container } = render(
      <SerieLinhas
        pontos={[
          { x: '2026-09-01', valores: { a: 3, pct: 20 } },
          { x: '2026-09-08', valores: { a: 4, pct: 30 } },
        ]}
        series={[
          { chave: 'a', rotulo: 'Entrada' },
          { chave: 'pct', rotulo: 'Vencidos', eixoDireito: true },
        ]}
        formatarX={(x) => x.slice(5)}
        unidade="itens"
        unidadeDireita="por cento"
        descricao="Linhas"
      />,
    )
    await tocar(container)
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveTextContent(/Vencidos: \d+ por cento/)
    expect(faixa).not.toHaveTextContent(/Vencidos: \d+ itens/)
  })

  it('A4: ponto em andamento leva "(em andamento)" no rótulo da faixa, como a tabela', async () => {
    const { container } = render(
      <SerieLinhas
        pontos={pontos.map((p) => ({ ...p, emAndamento: true }))}
        series={series}
        formatarX={(x) => x.slice(5)}
        unidade="itens"
        descricao="Linhas"
      />,
    )
    await tocar(container)
    expect(screen.getByRole('status')).toHaveTextContent(/09-0[18] \(em andamento\)/)
  })
})
