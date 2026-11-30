import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from './filaDeGraficos'
import { Dispersao } from '.'

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('any-pointer: coarse'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
})

function pontos(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    id: 'A-' + String(i + 1),
    x: 20000 + i * 10,
    y: 2 + (i % 7) * 3,
    rotulo: 'Item ' + String(i + 1),
  }))
}

function desenhar(n: number, poucosItens?: number) {
  return render(
    <Dispersao
      pontos={pontos(n)}
      {...(poucosItens !== undefined ? { poucosItens } : {})}
      eixoX={{ tipo: 'data', formatar: (x) => 'dia ' + String(x) }}
      rotuloY="Tempo de ciclo (dias úteis)"
      descricao="Entregas"
    />,
  )
}

async function tocarA(container: HTMLElement, deslocamento: number) {
  const ponto = container.querySelectorAll('.recharts-scatter circle')[3] as Element
  const cx = Number(ponto.getAttribute('cx'))
  const cy = Number(ponto.getAttribute('cy'))
  const alvo = container.querySelector('.recharts-wrapper') as HTMLElement
  fireEvent.click(alvo, { clientX: cx + deslocamento, clientY: cy })
  await act(async () => {
    await new Promise((r) => setTimeout(r, 30))
  })
}

describe('faixa de leitura na dispersão (F12d)', () => {
  it('CA-4: um toque a até 24 px de um ponto mostra o rótulo e o valor dele na faixa', async () => {
    const { container } = desenhar(20)
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveTextContent('Toque num ponto para ver o valor.')
    await tocarA(container, 24)
    expect(faixa).toHaveTextContent('Item 4')
    expect(faixa).toHaveTextContent('Tempo de ciclo (dias úteis): 11')
    expect(faixa).not.toHaveTextContent('Toque num ponto')
  })

  it('CA-4: um toque além de 24 px do ponto não lê nada', async () => {
    const { container } = desenhar(20)
    await tocarA(container, 25)
    expect(screen.getByRole('status')).toHaveTextContent('Toque num ponto para ver o valor.')
  })

  it('CA-5: com a estatística insuficiente (n=19 da API) a faixa avisa e o valor do ponto tocado continua', async () => {
    const { container } = desenhar(25, 19)
    const faixa = screen.getByRole('status')
    expect(faixa).toHaveTextContent('Poucos itens (n=19). Estatística não publicada.')
    await tocarA(container, 0)
    expect(faixa).toHaveTextContent('Poucos itens (n=19). Estatística não publicada.')
    expect(faixa).toHaveTextContent('Item 4')
    expect(faixa).toHaveTextContent('Tempo de ciclo (dias úteis): 11')
  })

  it('CA-5: o aviso segue o n da API, não a contagem de pontos (7 pontos, estatística ok: sem aviso)', () => {
    desenhar(7)
    expect(screen.getByRole('status')).not.toHaveTextContent('Poucos itens')
  })

  it('CA-5: sem poucosItens (n=20 da API) o aviso não aparece e o valor é publicado', async () => {
    const { container } = desenhar(20)
    const faixa = screen.getByRole('status')
    expect(faixa).not.toHaveTextContent('Poucos itens')
    await tocarA(container, 0)
    expect(faixa).toHaveTextContent('Item 4')
  })
})
