import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

// K-851: o setor que chega na URL é mantido e aparece como filtro; T7, T9 e EI-FL2 dizem "Não afetado por: Setor".
// K-850 (fundido aqui, K-880): o mock padrão devolve `setores`; sem isso o chip não aparece e a URL perderia o setor.
// Espera-se pelo elemento (chip), nunca por tempo fixo.
describe('K-851: setor da URL no Tático e no Operacional', () => {
  it.each(['/tatico', '/operacional'])(
    '%s mantém ?setor=plataformas na URL e mostra o chip Setor depois das opções carregarem',
    async (rota) => {
      const { roteador } = renderizarApp(`${rota}?setor=plataformas`)
      expect(
        await screen.findByText('Plataformas', undefined, { timeout: limiteEspera(8000) }),
      ).toBeVisible()
      await waitFor(() => expect(roteador.state.location.search).toContain('setor=plataformas'))
    },
  )

  it.each(['T7', 'T9', 'EI-FL2'])(
    '%s com setor na URL diz "Não afetado por: Setor" (e não "Equipe")',
    async (c) => {
      const { roteador } = renderizarApp('/tatico?setor=plataformas')
      const el = await cartao(c)
      const aviso = await within(el).findByText(/Não afetado por:/, undefined, {
        timeout: limiteEspera(8000),
      })
      expect(aviso).toHaveTextContent(/Setor/)
      expect(aviso).not.toHaveTextContent(/Equipe/)
      expect(roteador.state.location.search).toContain('setor=plataformas')
    },
  )
})
