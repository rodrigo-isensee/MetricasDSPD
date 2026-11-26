import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { termo } from '@/content/termos'
import { LegendaPercentis } from './LegendaPercentis'
import { TermoDica } from './TermoDica'

describe('TermoDica', () => {
  it('CA-1/CA-8: gatilho "O que é Prazo seguro?" abre o texto padrão e Esc fecha mantendo o foco', async () => {
    render(<TermoDica id="p85" />)
    const gatilho = await screen.findByRole('button', { name: 'O que é Prazo seguro?' })
    await userEvent.click(gatilho)
    expect(await screen.findByRole('note')).toHaveTextContent(termo('p85').curto)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('note')).toBeNull())
    expect(gatilho).toHaveFocus()
  })

  it('A1: P85 das tabelas de previsão explica simulação (prazo e quantidade), não tempo de ciclo', async () => {
    const { unmount } = render(<TermoDica id="prev-p85" />)
    await userEvent.click(
      await screen.findByRole('button', { name: 'O que é P85 da previsão de prazo?' }),
    )
    const nota = await screen.findByRole('note')
    expect(nota).toHaveTextContent(termo('prev-p85').curto)
    expect(nota).toHaveTextContent(/85 de cada 100 simulações/)
    expect(nota).not.toHaveTextContent(/itens terminaram/)
    unmount()
    render(<TermoDica id="prev-itens-p85" />)
    await userEvent.click(
      await screen.findByRole('button', { name: 'O que é P85 da previsão de quantidade?' }),
    )
    expect(await screen.findByRole('note')).toHaveTextContent(/cabem pelo menos tantos itens/)
  })

  it('A2/CA-8: só com teclado, Enter no gatilho abre a dica', async () => {
    render(<TermoDica id="p85" />)
    const gatilho = await screen.findByRole('button', { name: 'O que é Prazo seguro?' })
    gatilho.focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('note')).toHaveTextContent(termo('p85').curto)
  })

  it('A6: com a dica aberta, o gatilho é descrito pelo texto', async () => {
    render(<TermoDica id="p85" />)
    const gatilho = await screen.findByRole('button', { name: 'O que é Prazo seguro?' })
    await userEvent.click(gatilho)
    await screen.findByRole('note')
    expect(gatilho).toHaveAccessibleDescription(termo('p85').curto)
  })

  it('CA-9: termo do glossário atual também tem dica com o texto da fonte', async () => {
    render(<TermoDica id="wip" />)
    await userEvent.click(await screen.findByRole('button', { name: 'O que é WIP?' }))
    expect(await screen.findByRole('note')).toHaveTextContent(termo('wip').curto)
  })
})

describe('LegendaPercentis', () => {
  const ver = (p: readonly string[]) =>
    render(
      <MemoryRouter>
        <LegendaPercentis percentis={p as never} />
      </MemoryRouter>,
    )

  it('CA-2/CA-3: mostra só os percentis presentes, com a janela do parâmetro e sem mínimo', () => {
    ver(['p50', 'p95'])
    expect(screen.getByText(termo('p50').curto)).toBeInTheDocument()
    expect(screen.getByText(termo('p95').curto)).toBeInTheDocument()
    expect(screen.queryByText(termo('p85').curto)).toBeNull()
    expect(screen.getByText(/Últimas 12 semanas/)).not.toHaveTextContent(/mínimo|20 itens/)
  })

  it('K-444: "O que é percentil?" vem depois de um ponto médio, sozinho: alvo de toque e inline-flex', () => {
    ver(['p50'])
    expect(screen.getByRole('link', { name: 'O que é percentil?' })).toHaveClass(
      'alvo',
      'inline-flex',
      'items-center',
    )
  })

  it('A2: a janela vem da prop do cartão', () => {
    render(
      <MemoryRouter>
        <LegendaPercentis percentis={['p85']} janela={{ unidade: 'meses', quantidade: 6 }} />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Últimos 6 meses/)).toBeInTheDocument()
  })

  it('CA-7: o link "O que é percentil?" leva à seção com o exemplo das 100 entregas', () => {
    ver(['p85'])
    expect(screen.getByRole('link', { name: 'O que é percentil?' })).toHaveAttribute(
      'href',
      '/ajuda#percentis',
    )
  })

  it('CA-14: percentil fora de 50/85/95 não é renderizado', () => {
    ver(['p85', 'p90'])
    expect(screen.queryByText(/P90/)).toBeNull()
    expect(screen.getByText(termo('p85').curto)).toBeInTheDocument()
  })

  it('CA-14: sem nenhum percentil publicável, não renderiza legenda', () => {
    const { container } = ver(['p90'])
    expect(container).toBeEmptyDOMElement()
  })
})
