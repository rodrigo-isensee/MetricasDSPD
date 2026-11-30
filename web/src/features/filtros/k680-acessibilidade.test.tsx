import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { limiteEspera } from '@/test/espera'
import { renderizarBarra } from '@/test/helpers'
import { ChipsFiltros } from './ChipsFiltros'
import { FiltroPeriodo } from './FiltroPeriodo'

// K-680 (exploratório 118, S1-29): campos De/Até com nome acessível e foco previsível ao remover chip.
describe('K-680: filtros acessíveis', () => {
  it('os campos De e Até têm nome acessível igual ao texto visível', async () => {
    render(
      <FiltroPeriodo
        periodo={{ tipo: 'custom', de: '2026-03-01', ate: '2026-04-01' }}
        historico={{ inicio: '2026-01-01', fim: '2026-06-30' }}
        onChange={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /01\/03\/2026 a 01\/04\/2026/ }))
    // O nome vem só do <label> associado (htmlFor/id), sem aria-label.
    const de = screen.getByLabelText('De')
    const ate = screen.getByLabelText('Até')
    expect(de).not.toHaveAttribute('aria-label')
    expect(ate).not.toHaveAttribute('aria-label')
    expect(de).toHaveAttribute('type', 'date')
    expect(ate).toHaveAttribute('type', 'date')
  })

  it('o teclado percorre De, Até e Aplicar período e aplica o período', async () => {
    const onChange = vi.fn()
    render(
      <FiltroPeriodo
        periodo={{ tipo: 'custom', de: '2026-03-01', ate: '2026-04-01' }}
        historico={{ inicio: '2026-01-01', fim: '2026-06-30' }}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /01\/03\/2026 a 01\/04\/2026/ }))
    screen.getByLabelText('De').focus()
    await userEvent.tab()
    expect(screen.getByLabelText('Até')).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Aplicar período' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith(
      { tipo: 'custom', de: '2026-03-01', ate: '2026-04-01' },
      false,
    )
  })

  it('remover o primeiro chip leva o foco ao chip seguinte', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador&equipe=Fluig')
    const chips = await screen.findAllByRole(
      'button',
      { name: /^Remover filtro/ },
      { timeout: limiteEspera(8000) },
    )
    expect(chips.length).toBeGreaterThanOrEqual(2)
    const segundo = chips[1]?.getAttribute('aria-label')
    chips[0]?.focus()
    await userEvent.keyboard('{Enter}')
    // A URL muda de forma assíncrona (navigate) e o foco vai no efeito seguinte: espera, sem afrouxar o alvo.
    await waitFor(() => expect(screen.getByRole('button', { name: segundo ?? '' })).toHaveFocus(), {
      timeout: limiteEspera(8000),
    })
  })

  it('remover o último chip leva o foco ao anterior', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador&equipe=Fluig')
    const chips = await screen.findAllByRole(
      'button',
      { name: /^Remover filtro/ },
      { timeout: limiteEspera(8000) },
    )
    expect(chips.length).toBeGreaterThanOrEqual(2)
    const ultimo = chips[chips.length - 1]
    const anterior = chips[chips.length - 2]?.closest('li')?.getAttribute('data-chip')
    ultimo?.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(
      () => expect(document.activeElement?.closest('li')?.getAttribute('data-chip')).toBe(anterior),
      { timeout: limiteEspera(8000) },
    )
    expect(screen.getByText(/^Filtro removido:/)).toBeInTheDocument()
  })

  it('remover um chip do meio leva o foco ao seguinte', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador&equipe=Fluig&periodo=6m')
    const chips = await screen.findAllByRole(
      'button',
      { name: /^Remover filtro/ },
      { timeout: limiteEspera(8000) },
    )
    expect(chips.length).toBeGreaterThanOrEqual(3)
    const seguinte = chips[2]?.closest('li')?.getAttribute('data-chip')
    chips[1]?.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(
      () => expect(document.activeElement?.closest('li')?.getAttribute('data-chip')).toBe(seguinte),
      { timeout: limiteEspera(8000) },
    )
  })

  it('no mobile, sem chip restante, o foco vai ao botão Filtros', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador')
    const chip = await screen.findByRole(
      'button',
      { name: 'Remover filtro Tipo de demanda: Habilitador' },
      { timeout: limiteEspera(8000) },
    )
    // jsdom não aplica o CSS: os controles do desktop (ocultos no mobile) viram não focáveis.
    for (const b of screen
      .getByTestId('barra-filtros')
      .querySelectorAll<HTMLButtonElement>('[role="group"] button')) {
      b.disabled = true
    }
    chip.focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByTestId('abrir-filtros')).toHaveFocus()
  })

  it('remover o único chip leva o foco a um controle de filtro, não ao corpo da página', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador')
    const chip = await screen.findByRole(
      'button',
      { name: 'Remover filtro Tipo de demanda: Habilitador' },
      { timeout: limiteEspera(8000) },
    )
    chip.focus()
    await userEvent.keyboard('{Enter}')
    expect(document.body).not.toHaveFocus()
    expect(screen.getByTestId('barra-filtros')).toContainElement(
      document.activeElement as HTMLElement,
    )
  })

  it('sem a barra de filtros na página, remover o único chip não quebra nem tira o foco do corpo', async () => {
    const chip = {
      chave: 'tipo',
      rotulo: 'Tipo de demanda',
      valor: 'Habilitador',
      valorId: null,
    } as unknown as Parameters<typeof ChipsFiltros>[0]['chips'][number]
    const onRemover = vi.fn()
    const { rerender } = render(<ChipsFiltros chips={[chip]} onRemover={onRemover} />)
    screen.getByRole('button', { name: 'Remover filtro Tipo de demanda: Habilitador' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onRemover).toHaveBeenCalledWith('tipo', undefined)
    // O pai tira o chip; sem barra no documento não há controle para receber o foco.
    rerender(<ChipsFiltros chips={[]} onRemover={onRemover} />)
    expect(screen.getByText('Filtro removido: Tipo de demanda: Habilitador')).toBeInTheDocument()
  })
  describe('K-719: o recuo de foco do último chip é de quem hospeda os chips', () => {
    const chip = (valor: string, valorId: string) =>
      ({ chave: 'tipo', rotulo: 'Tipo de demanda', valor, valorId }) as unknown as Parameters<
        typeof ChipsFiltros
      >[0]['chips'][number]
    const A = chip('Habilitador', 'a')
    const B = chip('Melhoria', 'b')

    it('sem chip restante e com o foco perdido, chama recuarFoco uma vez', async () => {
      const recuarFoco = vi.fn()
      const { rerender } = render(
        <ChipsFiltros chips={[A]} onRemover={vi.fn()} recuarFoco={recuarFoco} />,
      )
      screen.getByRole('button', { name: /^Remover filtro/ }).focus()
      await userEvent.keyboard('{Enter}')
      rerender(<ChipsFiltros chips={[]} onRemover={vi.fn()} recuarFoco={recuarFoco} />)
      expect(recuarFoco).toHaveBeenCalledTimes(1)
    })

    it('com outro chip restante, o foco vai a ele e recuarFoco não é chamado', async () => {
      const recuarFoco = vi.fn()
      const { rerender } = render(
        <ChipsFiltros chips={[A, B]} onRemover={vi.fn()} recuarFoco={recuarFoco} />,
      )
      screen.getByRole('button', { name: 'Remover filtro Tipo de demanda: Habilitador' }).focus()
      await userEvent.keyboard('{Enter}')
      rerender(<ChipsFiltros chips={[B]} onRemover={vi.fn()} recuarFoco={recuarFoco} />)
      expect(screen.getByRole('button', { name: /Melhoria/ })).toHaveFocus()
      expect(recuarFoco).not.toHaveBeenCalled()
    })

    it('122 K-680: chips recalculados antes da remoção chegar (opções que carregam) não perdem o pedido de foco', async () => {
      const C = chip('Correção', 'c')
      const { rerender } = render(<ChipsFiltros chips={[A, B, C]} onRemover={vi.fn()} />)
      screen.getByRole('button', { name: 'Remover filtro Tipo de demanda: Melhoria' }).focus()
      await userEvent.keyboard('{Enter}')
      // Novo array com os mesmos chips (rótulos das opções chegaram): o chip clicado ainda existe.
      rerender(<ChipsFiltros chips={[A, B, C].map((c) => ({ ...c }))} onRemover={vi.fn()} />)
      // Só agora a remoção chega: o foco vai ao seguinte.
      rerender(<ChipsFiltros chips={[A, C]} onRemover={vi.fn()} />)
      expect(screen.getByRole('button', { name: /Correção/ })).toHaveFocus()
    })

    it('foco que já está em outro controle não é tirado de lá', async () => {
      const recuarFoco = vi.fn()
      const { rerender } = render(
        <>
          <button type="button">Fora</button>
          <ChipsFiltros chips={[A]} onRemover={vi.fn()} recuarFoco={recuarFoco} />
        </>,
      )
      await userEvent.click(screen.getByRole('button', { name: /^Remover filtro/ }))
      screen.getByRole('button', { name: 'Fora' }).focus()
      rerender(
        <>
          <button type="button">Fora</button>
          <ChipsFiltros chips={[]} onRemover={vi.fn()} recuarFoco={recuarFoco} />
        </>,
      )
      expect(recuarFoco).not.toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Fora' })).toHaveFocus()
    })
  })

  it('MOB-CA-23: o rodapé da folha de Filtros fica fora da área que rola', async () => {
    renderizarBarra('/operacional?cadencia=diaria&tipo=habilitador')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const ver = await screen.findByRole('button', { name: 'Ver resultados' })
    expect(screen.getByTestId('filtros-corpo')).not.toContainElement(ver)
    expect(screen.getByTestId('filtros-rodape')).toContainElement(ver)
  })
})
