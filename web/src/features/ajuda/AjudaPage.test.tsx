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
    // O catálogo (F6b) cita a pergunta de cada métrica, com a linguagem do próprio painel; a regra vale para o texto da Ajuda.
    const catalogo = document.getElementById('catalogo') as HTMLElement
    expect(
      screen.queryAllByText(/desvio|distribuição|quantil/i).filter((n) => !catalogo.contains(n)),
    ).toEqual([])
  })

  it('CA-7: a âncora de um termo recebe o foco ao abrir /ajuda#termo-percentil', async () => {
    renderizarApp('/ajuda#termo-percentil')
    await waitFor(() => expect(document.getElementById('termo-percentil')).toHaveFocus())
  })

  it('o índice "Nesta página" aponta para o catálogo e para as mudanças de critério', async () => {
    renderizarApp('/ajuda')
    const indice = await screen.findByRole('navigation', { name: 'Nesta página' })
    expect(within(indice).getByRole('link', { name: 'Catálogo de métricas' })).toHaveAttribute(
      'href',
      '/ajuda#catalogo',
    )
    expect(within(indice).getByRole('link', { name: 'Mudanças de critério' })).toHaveAttribute(
      'href',
      '/ajuda#criterios',
    )
    expect(screen.getByRole('region', { name: 'Catálogo de métricas' })).toBeInTheDocument()
  })

  it('o rodapé tem um link para o catálogo na Ajuda', async () => {
    renderizarApp('/ajuda')
    const rodape = await screen.findByTestId('rodape')
    expect(within(rodape).getByRole('link', { name: 'Catálogo de métricas' })).toHaveAttribute(
      'href',
      '/ajuda#catalogo',
    )
    // K-444: os três links do rodapé são links sozinhos, com alvo de toque
    for (const nome of ['Ajuda', 'Regras de uso', 'Catálogo de métricas'])
      expect(within(rodape).getByRole('link', { name: nome })).toHaveClass('alvo')
  })

  it('K-444: as âncoras dentro da frase "Usamos P50..." levam o marcador data-link-em-frase', async () => {
    renderizarApp('/ajuda')
    const ancora = (await screen.findAllByRole('link', { name: 'P50' })).find((a) =>
      a.getAttribute('href')?.includes('#termo-p50'),
    )
    expect(ancora).toHaveAttribute('data-link-em-frase')
    expect(ancora).not.toHaveClass('alvo')
  })

  it('o texto da Ajuda e o termo de amostra pequena (curto e rótulo) não citam mínimo nem 20 itens', async () => {
    renderizarApp('/ajuda')
    const como = (
      await screen.findByRole('heading', { name: 'Como lemos os números', level: 2 })
    ).closest('section') as HTMLElement
    expect(como).toHaveTextContent('aviso de amostra pequena')
    expect(como.textContent).not.toMatch(/mínimo|20 itens/i)
    const entrada = document.getElementById('termo-minimo-20') as HTMLElement
    expect(entrada).toHaveTextContent('Amostra pequena')
    expect(entrada.textContent).not.toMatch(/mínimo|20 itens/i)
    expect(termo('minimo-20').rotulo).not.toMatch(/mínimo|20/i)
    expect(termo('minimo-20').curto).not.toMatch(/mínimo|20 itens/i)
    const resumo = (await screen.findByText(/O Resumo é a primeira tela/)).closest(
      'section',
    ) as HTMLElement
    expect(resumo.textContent).not.toMatch(/mínimo|20 itens/i)
  })
})
