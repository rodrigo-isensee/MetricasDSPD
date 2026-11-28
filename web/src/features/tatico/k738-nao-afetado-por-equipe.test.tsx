import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aplicaveisDe } from '@/features/painel/propsCartao'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

// O aviso do Setor num cartão onde ele não atua já é coberto em componentes.test.tsx (CartaoMetrica).
describe('K-738: T7, T9 e EI-FL2 não recortam por equipe nem por setor', () => {
  it.each(['T7', 'T9', 'EI_FL2'] as const)('%s não declara equipe nem setor como filtro', (id) => {
    expect(aplicaveisDe(id)).not.toContain('equipe')
    expect(aplicaveisDe(id)).not.toContain('setor')
  })

  it.each(['T7', 'T9', 'EI-FL2'])(
    '%s com equipe escolhida diz "Não afetado por: Equipe"',
    async (c) => {
      renderizarApp('/tatico?equipe=fluig')
      const el = await cartao(c)
      expect(
        await within(el).findByText(/Não afetado por:/, undefined, { timeout: limiteEspera(8000) }),
      ).toHaveTextContent(/Equipe/)
    },
  )
})
