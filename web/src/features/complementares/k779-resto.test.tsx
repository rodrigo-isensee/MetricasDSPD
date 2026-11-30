import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO9 } from '@/features/operacional/components/CartaoO9'
import { CartaoT2 } from '@/features/tatico/components/CartaoT2'
import { CartaoT7 } from '@/features/tatico/components/CartaoT7'

vi.setConfig({ testTimeout: 60000 })

// K-778 A1 / K-779 A2 (volta do W4-12): leitura e aviso de amostra pequena dizem a unidade da base.

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return el
}
const unidade = (r: never) => {
  ;(r as unknown as { base: { unidade: string } }).base.unidade = 'cards'
}

describe('K-778/K-779: o resto dos cartões diz a unidade da base', () => {
  it('O9: a leitura da classe com amostra pequena diz "1 card", não "1 item"', async () => {
    const fonte = new FonteAjustada({
      O9: (r: never) => {
        unidade(r)
        for (const c of (r as unknown as { classes: { n: number; relogios: unknown }[] }).classes) {
          c.n = 1
          c.relogios = { status: 'insuficiente', n: 1, minimo: 20, janela: null }
        }
      },
    })
    renderizarCartao(<CartaoO9 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await pronto('O9')
    const leitura = within(c).getByTestId('leitura-O9')
    expect(leitura).toHaveTextContent('amostra pequena, 1 card. Use com cuidado')
    expect(leitura.textContent).not.toMatch(/itens?\./)
  })

  it('T2: "SLE não definido para esta prioridade (3 cards)"', async () => {
    const fonte = new FonteAjustada({
      T2: (r: never) => {
        unidade(r)
        for (const c of (r as unknown as { classes: { n: number; dentroDoSle: unknown }[] })
          .classes) {
          c.n = 3
          c.dentroDoSle = null
        }
      },
    })
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await pronto('T2')
    for (const li of within(c).getAllByTestId(/^t2-/)) {
      expect(li).toHaveTextContent(
        'Prazo combinado (SLE) não definido para esta prioridade (3 cards).',
      )
      expect(li.textContent).not.toMatch(/itens/)
    }
  })

  it('T7 (variante lenta): o aviso diz "2 cards", não "2 itens"', async () => {
    const fonte = new FonteAjustada({
      T7: (r: never) => {
        unidade(r)
        const d = r as unknown as { referencia: unknown; histograma: unknown }
        d.referencia = { status: 'insuficiente', n: 2, minimo: 20, janela: null }
        d.histograma = { status: 'insuficiente', n: 2, minimo: 20, janela: null }
      },
    })
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await pronto('T7')
    const aviso = within(c).getByTestId('amostra-insuficiente-T7')
    expect(aviso).toHaveTextContent('Amostra pequena: 2 cards')
    expect(aviso.textContent).not.toMatch(/itens/)
  })
})
