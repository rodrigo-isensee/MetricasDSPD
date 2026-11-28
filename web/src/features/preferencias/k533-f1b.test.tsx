import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHAVE_PREFERENCIAS } from '@metricas-dspd/contratos'
import { renderizarApp } from '@/test/helpers'

// K-533 F1b (docs/ux/121-k533-fatias-restantes.md): o que faltava do "ocultar no lugar" da F1 do K-074.
// F1b-CA-2 (texto "oculta nesta visita") não vale: a F2 já entregue grava no padrão da pessoa e o anúncio diz
// "Fica assim nas próximas visitas"; aqui se prova só a parte que continua verdadeira (sem a palavra Desfazer).

function guardar(ocultar: string[]) {
  window.localStorage.setItem(
    CHAVE_PREFERENCIAS,
    JSON.stringify({
      versao: 1,
      paineis: { operacional: { ocultar } },
      atualizadoEm: '2026-10-10T00:00:00.000Z',
    }),
  )
}

afterEach(() => {
  vi.useRealTimers()
})

describe('K-533 F1b', () => {
  it('F1b-CA-1: nenhum aviso some por tempo; o Mostrar do marcador segue na tela depois de 60 s', async () => {
    const u = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    const anuncio = screen.getByTestId('anuncio-preferencias').textContent
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(within(screen.getByTestId('marcador-oculta-O3')).getByRole('button')).toBeVisible()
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
    expect(anuncio).toHaveTextContent('Use Mostrar no lugar do cartão para voltar.')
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

  it('F1b-CA-4: o resumo "N de M métricas visíveis" aparece em texto na faixa, só com o núcleo, e o da seção em cada título', async () => {
    guardar(['o3'])
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      '11 de 12 métricas visíveis',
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
    guardar(['o10'])
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O7')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O7' }))
    const botao = within(await screen.findByTestId('secao-oculta')).getByRole('button')
    expect(botao).toHaveAccessibleName(/^Mostrar métricas da seção/)
    expect(botao).toHaveFocus()
  })
})
