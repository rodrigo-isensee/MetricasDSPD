import { render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SeloAmostraPequena } from '@/components/ui'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO3 } from '@/features/operacional/components/CartaoO3'
import { CartaoT1 } from '@/features/tatico/components/CartaoT1'
import { CartaoT2 } from '@/features/tatico/components/CartaoT2'

vi.setConfig({ testTimeout: 60000 })

// QA K-826 (E1.117), do pedido: CA-1 a CA-8 do selo com n = 1, 2 e 19 e unidade ausente (a unidade
// livre e o singular), e CA-4: no O3, T1 e T2 o selo diz a mesma palavra do BadgeBase do cartao.

describe('QA K-826: selo isolado, n = 1, 2 e 19', () => {
  it.each([
    [1, 'cards', 'Amostra pequena: 1 card. Use com cuidado.'],
    [2, 'cards', 'Amostra pequena: 2 cards. Use com cuidado.'],
    [19, 'cards', 'Amostra pequena: 19 cards. Use com cuidado.'],
    [1, 'itens concluídos', 'Amostra pequena: 1 item concluído. Use com cuidado.'],
    [2, 'itens concluídos', 'Amostra pequena: 2 itens concluídos. Use com cuidado.'],
    [19, 'itens concluídos', 'Amostra pequena: 19 itens concluídos. Use com cuidado.'],
    [1, undefined, 'Amostra pequena: 1 item. Use com cuidado.'],
    [2, undefined, 'Amostra pequena: 2 itens. Use com cuidado.'],
    [19, undefined, 'Amostra pequena: 19 itens. Use com cuidado.'],
    [1, '', 'Amostra pequena: 1 item. Use com cuidado.'],
  ])('n = %i, unidade %j', (n, unidade, texto) => {
    render(<SeloAmostraPequena n={n} unidade={unidade} />)
    const el = screen.getByTestId('selo-amostra-pequena')
    expect(el).toHaveTextContent(texto)
    expect(el.textContent).not.toMatch(/mínimo de 20/)
  })
})

const palavraDoSelo = (selo: HTMLElement) =>
  /Amostra pequena: \d+ (.+?)\. /.exec(selo.textContent)?.[1] ?? ''

async function cartaoPronto(codigo: string) {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return el
}

describe('QA K-826 CA-4: a palavra do selo e a do badge no mesmo cartao', () => {
  const UNIDADE = 'zorros do teste'
  const base = (r: never) => {
    ;(r as unknown as { base: { unidade: string } }).base.unidade = UNIDADE
  }
  const conferir = async (codigo: string) => {
    const cartao = await cartaoPronto(codigo)
    const selos = await within(cartao).findAllByTestId('selo-amostra-pequena')
    const badge = within(cartao).getByTestId(`base-${codigo}`)
    for (const s of selos) {
      expect(palavraDoSelo(s)).toBe(UNIDADE)
      expect(s.textContent).not.toMatch(/itens/)
    }
    expect(badge).toHaveTextContent(UNIDADE)
  }

  it('O3', async () => {
    const fonte = new FonteAjustada({
      O3: (r: never) => {
        base(r)
        for (const c of (
          r as unknown as { classes: { n: number; estatistica: Record<string, unknown> }[] }
        ).classes) {
          c.n = 5
          c.estatistica = { ...c.estatistica, status: 'insuficiente', n: 5, minimo: 20 }
        }
      },
    })
    renderizarCartao(<CartaoO3 filtros={FILTROS_FLUXO} />, { fonte })
    await conferir('O3')
  })

  it('T1', async () => {
    const fonte = new FonteAjustada({
      T1: (r: never) => {
        base(r)
        for (const c of (
          r as unknown as { classes: { n: number; estatistica: Record<string, unknown> }[] }
        ).classes) {
          c.n = 5
          c.estatistica = { ...c.estatistica, status: 'insuficiente', n: 5, minimo: 20 }
        }
      },
    })
    renderizarCartao(<CartaoT1 filtros={FILTROS_FLUXO} />, { fonte })
    await conferir('T1')
  })

  it('T2', async () => {
    const fonte = new FonteAjustada({
      T2: (r: never) => {
        base(r)
        for (const c of (r as unknown as { classes: { dentroDoSle?: Record<string, unknown> }[] })
          .classes) {
          if (c.dentroDoSle) c.dentroDoSle = { ...c.dentroDoSle, status: 'insuficiente', n: 5 }
        }
      },
    })
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, { fonte })
    await conferir('T2')
  })

  it('O3 histograma sem percentil (selo do HistogramaO3)', async () => {
    const fonte = new FonteAjustada({
      O3: (r: never) => {
        base(r)
        for (const c of (r as unknown as { classes: Record<string, unknown>[] }).classes) {
          const faixas = c.faixasDias ?? []
          c.n = 5
          c.estatistica = { status: 'insuficiente', n: 5, minimo: 20, janela: null }
          c.faixasDias = undefined
          c.faixasDiasAmostraPequena = { n: 5, valor: faixas }
        }
      },
    })
    renderizarCartao(<CartaoO3 filtros={FILTROS_FLUXO} />, { fonte })
    await conferir('O3')
  })
})
