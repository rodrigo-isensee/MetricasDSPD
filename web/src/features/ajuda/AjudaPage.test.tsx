import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TERMOS, termo } from '@/content/termos'
import { renderizarApp } from '@/test/helpers'

describe('Ajuda: termos autoexplicativos', () => {
  it('CA-4/CA-6: o glossário gera uma entrada com âncora e o texto da fonte para cada termo', async () => {
    renderizarApp('/ajuda')
    const glossario = (await screen.findByRole('heading', { name: 'Glossário' })).closest(
      'section',
    ) as HTMLElement
    for (const t of TERMOS) {
      const ancora = glossario.querySelector(`#termo-${t.id}`)
      expect(ancora, t.id).not.toBeNull()
      expect(ancora).toHaveTextContent(t.rotulo)
    }
    expect(within(glossario).getByText(termo('p85').curto, { exact: false })).toBeInTheDocument()
  })

  it('CA-5: a seção "Percentis, em linguagem simples" traz o exemplo das 100 entregas antes do glossário', async () => {
    renderizarApp('/ajuda')
    const h = await screen.findByRole('heading', { name: 'Percentis, em linguagem simples' })
    expect(h.closest('section')).toHaveTextContent(/100 entregas/)
    const gl = screen.getByRole('heading', { name: 'Glossário' })
    expect(h.compareDocumentPosition(gl) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByText(/desvio|distribuição|quantil/i)).toBeNull()
  })

  it('CA-7: a âncora de um termo recebe o foco ao abrir /ajuda#termo-percentil', async () => {
    renderizarApp('/ajuda#termo-percentil')
    await waitFor(() => expect(document.getElementById('termo-percentil')).toHaveFocus())
  })
})
