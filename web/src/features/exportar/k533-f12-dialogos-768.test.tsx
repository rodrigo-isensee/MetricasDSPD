import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-533 F12 (MOB-CA-21): o diálogo de exportação e o popover "Métricas" viram diálogo/popover a partir de 768 px (md), não só de 1024 (lg), com no máximo 100vw - 48 px.
// jsdom não mede viewport: a prova é a classe de breakpoint do conteúdo (a folha inferior continua abaixo de md).
describe('Exportar e Métricas viram diálogo a partir de 768 px (K-533 F12)', () => {
  it('o diálogo de exportação posiciona-se como diálogo em md e cabe em 768 px', async () => {
    renderizarApp('/tatico')
    await userEvent.click(
      await screen.findByTestId('botao-exportar', undefined, { timeout: limiteEspera(8000) }),
    )
    const c = await screen.findByTestId('dialogo-exportar')
    expect(c.className).toContain('md:left-1/2')
    expect(c.className).toContain('md:w-[min(52rem,calc(100vw-3rem))]')
    expect(c.className).not.toMatch(/(^|\s)lg:(inset-auto|left-1\/2|w-\[52rem\])/)
  })

  it('o popover Métricas posiciona-se como popover em md', async () => {
    renderizarApp('/tatico')
    await userEvent.click(
      await screen.findByTestId('botao-metricas', undefined, { timeout: limiteEspera(8000) }),
    )
    const c = await screen.findByTestId('popover-metricas')
    expect(c.className).toContain('md:right-6')
    expect(c.className).not.toMatch(/(^|\s)lg:right-6/)
  })

  it('MOB-CA-23: o rodapé de Métricas fica fora da área que rola', async () => {
    renderizarApp('/tatico')
    await userEvent.click(
      await screen.findByTestId('botao-metricas', undefined, { timeout: limiteEspera(8000) }),
    )
    const dlg = await screen.findByTestId('popover-metricas')
    const fechar = within(dlg).getByRole('button', { name: 'Fechar' })
    expect(within(dlg).getByTestId('metricas-corpo')).not.toContainElement(fechar)
    expect(within(dlg).getByTestId('metricas-rodape')).toContainElement(fechar)
    expect(dlg.className).toContain('overflow-hidden')
  })
})
