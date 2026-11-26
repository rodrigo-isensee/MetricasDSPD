import { test, expect, rodarAxe } from '../fixtures/base'

// QA 113 (E18.148): CA-9 a CA-21 do O20 no navegador: 375 px, nova aba, última etapa, Mostrar todas, tabela.
for (const tema of ['light', 'dark'] as const) {
  test(`QA O20: 375 px, nova aba, ultima etapa e tabela, tema ${tema}`, async ({
    page,
    painel,
    context,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.addInitScript((t) => {
      localStorage.setItem('metricas-dspd:tema', t === 'dark' ? 'escuro' : 'claro')
    }, tema)
    await painel.ir('/operacional?cadencia=semanal')
    await painel.esperarPronto()
    const abrir = async (p: typeof page) => {
      const det = p.locator('details', { hasText: /Mais métricas/ }).first()
      if ((await det.getAttribute('open')) === null) await det.locator('summary').click()
      await expect(p.getByTestId('metrica-O20')).toHaveAttribute('data-estado', 'ok')
    }
    await abrir(page)
    const cartao = page.getByTestId('metrica-O20')
    await cartao.scrollIntoViewIfNeeded()
    const caixas = cartao.getByRole('group', { name: 'Etapas no gráfico' }).getByRole('checkbox')
    const total = await caixas.count()
    const todas = cartao.getByRole('button', { name: 'Mostrar todas' })
    await expect(todas).toBeDisabled()
    // sem rolagem horizontal da página
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    let r = await rodarAxe(page, { incluir: '[data-testid="metrica-O20"]' })
    expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
    // esconde todas menos a última por teclado
    for (let i = 0; i < total - 1; i++) {
      await caixas.nth(i).focus()
      await page.keyboard.press('Space')
    }
    await expect(cartao.getByRole('status')).toHaveText(`Mostrando 1 de ${total} etapas.`)
    const ultima = caixas.nth(total - 1)
    await expect(ultima).toBeChecked()
    await expect(ultima).toHaveAttribute('aria-disabled', 'true')
    await ultima.focus()
    await page.keyboard.press('Space')
    await expect(ultima).toBeChecked()
    await expect(cartao.getByText('Pelo menos uma etapa precisa ficar no gráfico.')).toBeVisible()
    r = await rodarAxe(page, { incluir: '[data-testid="metrica-O20"]' })
    expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    // nova aba do mesmo contexto: sessionStorage vazio, tudo visível
    const outra = await context.newPage()
    await outra.setViewportSize({ width: 375, height: 812 })
    await outra.goto(page.url())
    await abrir(outra)
    const c2 = outra
      .getByTestId('metrica-O20')
      .getByRole('group', { name: 'Etapas no gráfico' })
      .getByRole('checkbox')
    for (let i = 0; i < total; i++) await expect(c2.nth(i)).toBeChecked()
    await outra.close()
    // Mostrar todas
    await todas.click()
    for (let i = 0; i < total; i++) await expect(caixas.nth(i)).toBeChecked()
    await expect(todas).toBeDisabled()
    await expect(cartao.getByRole('status')).toHaveText(`Mostrando ${total} de ${total} etapas.`)
    expect(await page.evaluate(() => window.localStorage.length)).toBeLessThanOrEqual(1) // só o tema
    expect(new URL(page.url()).search).not.toMatch(/etapa/i)
  })
}
