import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO11, CartaoO13, CartaoO14, CartaoO16 } from './fluxo'

vi.setConfig({ testTimeout: 60000 })

// K-658 L12a (decisão 11a): de 1 a 19 o valor do servidor aparece com "amostra pequena" e o n; nada é calculado no front.
async function abrir(codigo: string, el: React.ReactElement, fonte: MockFonteMetricas) {
  renderizarCartao(el, { fonte })
  const c = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}

describe('K-658 L12a: O11, O13, O14 e O16 com 1 a 19', () => {
  it('O11: as semanas de backlog pronto do irmão vêm com o selo e o n', async () => {
    const fonte = new FonteAjustada({
      O11: (r: never) => {
        const d = r as Record<string, unknown>
        d.semanasDeBacklogPronto = null
        d.semanasDeBacklogProntoAmostraPequena = { n: 9, valor: 2.5 }
      },
    })
    const c = await abrir('O11', <CartaoO11 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('semanas-backlog')).toHaveTextContent(
      'Semanas de backlog pronto: 2,5.',
    )
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('9 itens')
  })

  it('O13: o mês de 1 a 19 mostra o percentual do servidor com "amostra pequena" e o n', async () => {
    const fonte = new FonteAjustada({
      O13: (r: never) => {
        const d = r as { meses: { pct: unknown }[] }
        d.meses[0]!.pct = { status: 'insuficiente', k: 3, n: 14, minimo: 20, pct: 21.4 }
      },
    })
    const c = await abrir('O13', <CartaoO13 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('lista-insuficientes')).toHaveTextContent(
      /21,4%, amostra pequena \(14 entregas\)/,
    )
  })

  it('O14: o ranking de itensAmostraPequena aparece com o selo e o n; "itens" segue vazio', async () => {
    const fonte = new FonteAjustada({
      O14: (r: never) => {
        const d = r as { porOrigem: Record<string, unknown> }
        const linha = { nome: 'Cliente', entregues: 5, criados: 6, porTipo: [] }
        d.porOrigem.itens = []
        d.porOrigem.itensAmostraPequena = { n: 5, valor: [linha] }
      },
    })
    const c = await abrir('O14', <CartaoO14 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('5 demandas')
    expect(within(c).getByTestId('leitura-O14')).toHaveTextContent(
      'Cliente é a origem com mais entregas: 5.',
    )
  })

  it('O16: a densidade do mês de 1 a 19 entregas vem do servidor com o n', async () => {
    const fonte = new FonteAjustada({
      O16: (r: never) => {
        const d = r as { meses: Record<string, unknown>[] }
        d.meses[0]!.densidade = null
        d.meses[0]!.densidadeAmostraPequena = { n: 12, valor: 0.25 }
      },
    })
    const c = await abrir('O16', <CartaoO16 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('tabela-O16-densidade')).toHaveTextContent(
      '0,25 (amostra pequena: 12 entregas)',
    )
  })
})
