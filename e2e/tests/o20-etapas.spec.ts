import { test, expect, rodarAxe } from '../fixtures/base'

// Pedido 113 (E18.119): O20 com etapas marcáveis. Axe no cartão, com todas visíveis e com uma escondida.
const TEMAS = ['light', 'dark'] as const

for (const tema of TEMAS) {
  test.describe(`O20 etapas marcáveis (${tema})`, () => {
    test.use({ viewport: { width: 1280, height: 800 } })

    test(`axe AA, teclado e lembrança só na aba, tema ${tema}`, async ({ page, painel }) => {
      await page.addInitScript((t) => {
        localStorage.setItem('metricas-dspd:tema', t === 'dark' ? 'escuro' : 'claro')
      }, tema)
      await painel.ir('/operacional?cadencia=semanal')
      await painel.esperarPronto()
      const abrirSecao = async () => {
        const det = page.locator('details', { hasText: /Mais métricas/ }).first()
        if ((await det.getAttribute('open')) === null) await det.locator('summary').click()
        await expect(page.getByTestId('metrica-O20')).toHaveAttribute('data-estado', 'ok')
      }
      await abrirSecao()
      const cartao = page.getByTestId('metrica-O20')
      await cartao.scrollIntoViewIfNeeded()
      const grupo = cartao.getByRole('group', { name: 'Etapas no gráfico' })
      await expect(grupo).toBeVisible()
      const caixas = grupo.getByRole('checkbox')
      const total = await caixas.count()
      expect(total).toBeGreaterThan(1)

      let r = await rodarAxe(page, { incluir: '[data-testid="metrica-O20"]' })
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])

      await caixas.first().focus()
      await page.keyboard.press('Space')
      await expect(caixas.first()).not.toBeChecked()
      await expect(caixas.first()).toBeFocused()
      await expect(cartao.getByRole('status')).toHaveText(
        `Mostrando ${total - 1} de ${total} etapas.`,
      )
      r = await rodarAxe(page, { incluir: '[data-testid="metrica-O20"]' })
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])

      await page.reload()
      await painel.esperarPronto()
      await abrirSecao()
      await expect(
        page
          .getByTestId('metrica-O20')
          .getByRole('group', { name: 'Etapas no gráfico' })
          .getByRole('checkbox')
          .first(),
      ).not.toBeChecked()
      expect(await page.evaluate(() => localStorage.getItem('metricas-dspd:o20'))).toBeNull()
    })
  })
}
