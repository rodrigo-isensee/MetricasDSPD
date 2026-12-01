import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ocultarNaSessao, renderizarApp } from '@/test/helpers'

// K-533 F1b (docs/ux/121-k533-fatias-restantes.md): o que faltava do "ocultar no lugar" da F1 do K-074.
// Pedido 122 (P5 = 5a): o Ocultar vale só nesta visita e o anúncio termina em "Fica assim nas próximas visitas." (a métrica não deixa
// marca no painel). Aqui se prova a parte do anúncio que não depende do texto (região status, sem Desfazer).

afterEach(() => {
  vi.useRealTimers()
})

describe('K-533 F1b', () => {
  it('F1b-CA-1: nenhum aviso some por tempo; a faixa e o Mostrar todas seguem na tela depois de 60 s', async () => {
    const u = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    const anuncio = screen.getByTestId('anuncio-preferencias').textContent
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(screen.queryByTestId('marcador-oculta-O3')).not.toBeInTheDocument()
    expect(screen.getByTestId('faixa-ocultas')).toBeVisible()
    expect(screen.getByTestId('anuncio-preferencias').textContent).toBe(anuncio)
  })

  it('F1b-CA-2 (parte que vale): o anúncio fica em região status e não fala em Desfazer', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    const anuncio = screen.getByTestId('anuncio-preferencias')
    expect(anuncio).toHaveAttribute('role', 'status')
    expect(anuncio).toHaveTextContent(
      'Use a faixa de métricas ocultas no topo do painel para voltar.',
    )
    expect(anuncio).not.toHaveTextContent('Desfazer')
  })

  it('F1b-CA-3: o Ocultar é o último botão da linha de ações, com ícone, texto e rótulo com o código', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const botao = await screen.findByRole('button', { name: 'Ocultar esta métrica O3' })
    expect(botao).toHaveTextContent('Ocultar')
    expect(botao.querySelector('svg')).not.toBeNull()
    expect(botao).toHaveClass('alvo')
    const linha = botao.parentElement as HTMLElement
    expect(linha.lastElementChild).toBe(botao)
    // O alvo de toque vem da classe `alvo`; nenhuma margem de toque soma ao gap da linha (UX A2).
    expect(botao.className).not.toContain('ml-2')
  })

  it('F1b-CA-4: o resumo "N de M no painel visíveis" aparece em texto na faixa, e o da seção em cada título', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await ocultarNaSessao({ operacional: ['o3'] })
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      '11 de 12 no painel visíveis',
    )
    const resumos = screen.getAllByTestId('resumo-visiveis').map((e) => e.textContent)
    // Só a seção do O3 (2 métricas, 1 oculta) tem resumo: "N de M" com os números, não só o formato.
    expect(resumos).toEqual(['1 de 2 visíveis'])
  })

  it('F1b-CA-4: sem nada oculto não há faixa nem resumo de seção', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    expect(screen.queryByTestId('faixa-ocultas')).toBeNull()
    expect(screen.queryByTestId('resumo-visiveis')).toBeNull()
  })

  it('F1b-CA-5: ao ocultar a última métrica da seção o foco vai a "Mostrar métricas da seção"', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await ocultarNaSessao({ operacional: ['o10'] })
    await screen.findByTestId('metrica-O7')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O7' }))
    const botao = within(await screen.findByTestId('secao-oculta')).getByRole('button')
    expect(botao).toHaveAccessibleName(/^Mostrar métricas da seção/)
    expect(botao).toHaveFocus()
  })
})
