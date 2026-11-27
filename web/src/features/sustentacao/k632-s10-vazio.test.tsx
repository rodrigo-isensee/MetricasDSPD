import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CartaoS10 } from '@/features/complementares/sustentacao'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-632: S10 com todas as prioridades vazias abre na primeira, não publica percentil e troca de prioridade por teclado.
type Dto = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function montarVazio() {
  renderizarCartao(<CartaoS10 filtros={FILTROS_SUSTENTACAO} />, {
    fonte: new FonteAjustada({
      S10: (r: Dto) => {
        r.prioridades.forEach((p: Dto) => {
          p.n = 0
          p.estatistica = { status: 'insuficiente', n: 0 }
          p.histograma = null
        })
      },
    }),
  })
  const cartao = await screen.findByTestId('metrica-S10')
  await waitFor(() => expect(within(cartao).getByRole('tablist')).toBeInTheDocument(), {
    timeout: limiteEspera(8000),
  })
  return cartao
}

describe('K-632: S10 com todas as prioridades vazias', () => {
  it('abre em P1, resume 0 em cada prioridade e não publica percentil nem histograma', async () => {
    const cartao = await montarVazio()
    const abas = within(cartao).getAllByRole('tab')
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    expect(within(cartao).getByTestId('resumo-S10')).toHaveTextContent(/P1 0 · P2 0 · P3 0/)
    expect(within(cartao).queryByTestId('percentis-S10')).toBeNull()
    for (const aba of abas) expect(aba).toHaveTextContent('(amostra pequena)')
  })

  it('setas, Home e End trocam de prioridade e levam o foco junto; só a aba ativa entra na ordem do Tab', async () => {
    const cartao = await montarVazio()
    const u = userEvent.setup()
    const abas = within(cartao).getAllByRole('tab')
    const ultima = abas.length - 1
    abas[0]?.focus()
    await u.keyboard('{ArrowRight}')
    expect(abas[1]).toHaveAttribute('aria-selected', 'true')
    expect(abas[1]).toHaveFocus()
    expect(abas[1]).toHaveAttribute('tabindex', '0')
    expect(abas[0]).toHaveAttribute('tabindex', '-1')
    await u.keyboard('{ArrowLeft}')
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    expect(abas[0]).toHaveFocus()
    await u.keyboard('{ArrowLeft}')
    expect(abas[ultima]).toHaveAttribute('aria-selected', 'true')
    expect(abas[ultima]).toHaveFocus()
    await u.keyboard('{Home}')
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    await u.keyboard('{End}')
    expect(abas[ultima]).toHaveAttribute('aria-selected', 'true')
    expect(within(cartao).queryByTestId('percentis-S10')).toBeNull()
  })
})
