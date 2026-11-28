import { waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

/** K-850 (QA A1): o mock padrão devolve `setores`, então o setor da URL não é descartado como valor inexistente. */
describe('setor da URL com a fonte padrão do mock', () => {
  it.each(['/tatico', '/operacional'])(
    '%s mantém ?setor=plataformas depois que as opções carregam',
    async (rota) => {
      const { roteador } = renderizarApp(`${rota}?setor=plataformas`)
      await new Promise((r) => setTimeout(r, 1500))
      await waitFor(() => expect(roteador.state.location.search).toContain('setor=plataformas'))
    },
  )
})
