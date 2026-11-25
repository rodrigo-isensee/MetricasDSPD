import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'

vi.setConfig({ testTimeout: 45000 })

async function abrir(codigo: string, el: React.ReactElement) {
  renderizarCartao(el)
  const cartao = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'))
  return cartao
}

describe('K-605 L4: O5, O6 e O8 para leigos', () => {
  it('O5: pergunta e unidade em palavras, uma só medida no gráfico e a razão agregada na tabela', async () => {
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Que parte do tempo o item está de fato sendo trabalhado?')
    expect(c).toHaveTextContent('% do tempo em execução')
    expect(c).toHaveTextContent(/o item típico passa \d+% do tempo sendo trabalhado/)
    expect(c).toHaveTextContent(/Razão agregada/)
    const tabela = within(c)
      .getAllByRole('table')
      .find((t) => /Razão agregada/.test(t.textContent))
    expect(tabela).toBeDefined()
    expect(within(c).getByText(/quanto do tempo de todos os itens do tipo/)).toBeInTheDocument()
  })

  it('O6: unidade "vezes", pergunta nova e frase com prazo seguro contra tempo típico', async () => {
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Quanto o prazo seguro é maior que o tempo típico?')
    expect(c).toHaveTextContent(/o prazo seguro é [\d,]+ vezes o tempo típico \(.+ contra .+\)/)
    expect(c.textContent).not.toMatch(/P85 ÷ P50 =/)
  })

  it('O8: barras por tamanho em cor sólida (sem hachura) e a média só na tabela', async () => {
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Tamanho P')
    expect(c).toHaveTextContent('Tamanho G')
    expect(c.querySelector('path[fill^="url("], rect[fill^="url("]')).toBeNull()
    const tabela = within(c).getAllByRole('table')[0] as HTMLElement
    expect(within(tabela).getByRole('columnheader', { name: /Média/ })).toBeInTheDocument()
  })
})
