import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-792: os dois links do fim do bloco do fluxo são links sozinhos (não estão em frase) e usam a classe `alvo`,
// que dá 24 px sem toque e 44 px com toque (tokens.css; medido no e2e mob-links-toque-k444).
describe('K-792: links "Abrir a aba" do bloco do fluxo no Resumo', () => {
  it.each(['Semanal: prazos e entregas em detalhe', 'Diária: o que pede atenção hoje'])(
    'o link "Abrir a aba %s" tem a classe de alvo de toque e não é link em frase',
    async (resto) => {
      renderizarApp('/operacional')
      const fluxo = await screen.findByTestId('resumo-fluxo', undefined, {
        timeout: limiteEspera(8000),
      })
      const link = await within(fluxo).findByRole('link', { name: `Abrir a aba ${resto}` })
      expect(link).toHaveClass('alvo', 'inline-flex', 'items-center')
      expect(link).not.toHaveAttribute('data-link-em-frase')
    },
  )

  it('o link da aba Diária tem 44 px de altura mínima e respiro vertical, sempre (não só com toque)', async () => {
    renderizarApp('/operacional')
    const fluxo = await screen.findByTestId('resumo-fluxo', undefined, {
      timeout: limiteEspera(8000),
    })
    const link = await within(fluxo).findByRole('link', {
      name: 'Abrir a aba Diária: o que pede atenção hoje',
    })
    expect(link).toHaveClass('min-h-11', 'py-1.5')
  })
})
