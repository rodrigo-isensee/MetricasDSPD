import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO2 } from '@/features/operacional/components/CartaoO2'
import { CartaoO3 } from '@/features/operacional/components/CartaoO3'
import { CartaoO4 } from '@/features/operacional/components/CartaoO4'
import { CartaoO9 } from '@/features/operacional/components/CartaoO9'
import { CartaoO10 } from '@/features/operacional/components/CartaoO10'
import { CartaoT4 } from '@/features/tatico/components/CartaoT4'

vi.setConfig({ testTimeout: 60000 })

// K-824 (A3 do review e A1 do QA do W4-12): cada cartão que usa o aviso de amostra pequena passa
// `base.unidade` ao AmostraInsuficiente. Com a unidade trocada para 'cards' e n = 1, o aviso diz
// "1 card", nunca "1 item"; com n = 3, "3 cards". O AP já tem o seu teste (apontamento.test.tsx,
// k824-unidade-distribuicao.test.tsx).

const insuf = (n: number) => ({ status: 'insuficiente', n, minimo: 20, janela: null })
const comUnidade = (r: never) => {
  ;(r as unknown as { base: { unidade: string } }).base.unidade = 'cards'
}

async function aviso(codigo: string, el: React.ReactElement, fonte: FonteAjustada) {
  renderizarCartao(el, { fonte })
  const cartao = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return screen.findByTestId(`amostra-insuficiente-${codigo}`)
}

const diz = (el: HTMLElement, n: number, palavra: string) => {
  expect(el).toHaveTextContent(`Amostra pequena: ${n} ${palavra}`)
  expect(el.textContent).not.toMatch(/itens?\b/)
}

describe.each([1, 3])('K-824: o aviso de amostra pequena diz a unidade da base (n = %i)', (n) => {
  const palavra = n === 1 ? 'card' : 'cards'

  it('O2: linhas de percentil do tipo', async () => {
    const fonte = new FonteAjustada({
      O2: (r: never) => {
        comUnidade(r)
        for (const t of (r as unknown as { tipos: { referencia: unknown }[] }).tipos)
          t.referencia = insuf(n)
      },
    })
    diz(await aviso('O2', <CartaoO2 filtros={FILTROS_FLUXO} />, fonte), n, palavra)
  })

  it('O3: percentis do tipo', async () => {
    const fonte = new FonteAjustada({
      O3: (r: never) => {
        comUnidade(r)
        for (const c of (
          r as unknown as { classes: { n: number; estatistica: unknown; variacaoP85?: unknown }[] }
        ).classes) {
          c.n = n
          c.estatistica = insuf(n)
        }
      },
    })
    diz(await aviso('O3', <CartaoO3 filtros={FILTROS_FLUXO} />, fonte), n, palavra)
  })

  it('O4: faixa e mediana', async () => {
    const fonte = new FonteAjustada({
      O4: (r: never) => {
        comUnidade(r)
        ;(r as unknown as { faixa: unknown }).faixa = insuf(n)
      },
    })
    diz(await aviso('O4', <CartaoO4 filtros={FILTROS_FLUXO} />, fonte), n, palavra)
  })

  it('O9: percentis e histogramas da classe', async () => {
    const fonte = new FonteAjustada({
      O9: (r: never) => {
        comUnidade(r)
        for (const c of (r as unknown as { classes: { n: number; relogios: unknown }[] }).classes) {
          c.n = n
          c.relogios = insuf(n)
        }
      },
    })
    diz(await aviso('O9', <CartaoO9 filtros={FILTROS_FLUXO} />, fonte), n, palavra)
  })

  it('O10: histograma e evolução do backlog', async () => {
    const fonte = new FonteAjustada({
      O10: (r: never) => {
        comUnidade(r)
        ;(r as unknown as { time: { histograma: unknown } }).time.histograma = insuf(n)
      },
    })
    renderizarCartao(<CartaoO10 filtros={FILTROS_FLUXO} />, { fonte })
    const cartao = await screen.findByTestId('metrica-O10')
    await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
    diz(await screen.findByTestId('amostra-insuficiente-O10-time'), n, palavra)
    diz(await screen.findByTestId('amostra-insuficiente-O10-evolucao'), n, palavra)
  })

  it('T4: razão e faixas da prioridade', async () => {
    const fonte = new FonteAjustada({
      T4: (r: never) => {
        comUnidade(r)
        for (const c of (r as unknown as { classes: { estatistica: unknown }[] }).classes)
          c.estatistica = insuf(n)
      },
    })
    diz(await aviso('T4', <CartaoT4 filtros={FILTROS_FLUXO} />, fonte), n, palavra)
  })
})
