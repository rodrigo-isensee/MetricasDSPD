import { screen, waitFor, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ResultadoDe } from '@metricas-dspd/contratos'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada, insuf } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO2 } from '@/features/operacional/components/CartaoO2'
import { CartaoT7 } from '@/features/tatico/components/CartaoT7'
import { CartaoE1 } from '@/features/estrategico/components/CartaoE1'
import { CartaoE6, CartaoE9 } from './estrategicas'

vi.setConfig({ testTimeout: 45000 })

// A faixa de leitura (onde mora o aviso) só aparece em tela de toque.
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))
afterEach(() => vi.unstubAllGlobals())
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('any-pointer: coarse'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
})

async function abrir(codigo: string, ui: React.ReactElement, fonte: FonteAjustada) {
  renderizarCartao(ui, { fonte })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

describe('K-533 F12d: o aviso de poucos itens usa o n e o status da API', () => {
  it('O2: referência insuficiente com n=12 mostra "Poucos itens (n=12)"', async () => {
    const fonte = new FonteAjustada({
      O2: (r: ResultadoDe<'O2'>) => {
        for (const t of r.tipos) t.referencia = insuf(12)
      },
    })
    const el = await abrir('O2', <CartaoO2 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(el).findByText(/Poucos itens \(n=12\)/)).toBeInTheDocument()
  })

  it('T7: referência insuficiente com n=13 mostra "Poucos itens (n=13)"', async () => {
    const fonte = new FonteAjustada({
      T7: (r: ResultadoDe<'T7'>) => {
        r.referencia = insuf(13)
      },
    })
    const el = await abrir('T7', <CartaoT7 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(el).findByText(/Poucos itens \(n=13\)/)).toBeInTheDocument()
  })

  it('E1: estatística insuficiente com n=14 mostra "Poucos itens (n=14)"', async () => {
    const fonte = new FonteAjustada({
      E1: (r: ResultadoDe<'E1'>) => {
        const seg = r.segmentos[0]
        if (seg) seg.estatistica = insuf(14)
      },
    })
    const el = await abrir('E1', <CartaoE1 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(el).findByText(/Poucos itens \(n=14\)/)).toBeInTheDocument()
  })

  it('E9: referência insuficiente com n=11 mostra "Poucos itens (n=11)"', async () => {
    const fonte = new FonteAjustada({
      E9: (r: ResultadoDe<'E9'>) => {
        r.referenciaP85 = insuf(11)
      },
    })
    const el = await abrir('E9', <CartaoE9 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(el).findByText(/Poucos itens \(n=11\)/)).toBeInTheDocument()
  })

  it('E6: percentual insuficiente com n=9 mostra "Poucos itens (n=9)"', async () => {
    const fonte = new FonteAjustada({
      E6: (r: ResultadoDe<'E6'>) => {
        r.naData = { status: 'insuficiente', k: 3, n: 9, minimo: 20 } as never
      },
    })
    const el = await abrir('E6', <CartaoE6 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(el).findByText(/Poucos itens \(n=9\)/)).toBeInTheDocument()
  })
})
