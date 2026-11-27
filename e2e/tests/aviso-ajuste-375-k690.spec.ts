import { test, expect } from '../fixtures/base'

// K-690 (N12, S1-26): em 375 px o texto do aviso "Período de ajuste" não pode virar coluna estreita (era 57 px) ao lado do link.
test.use({ viewport: { width: 375, height: 667 } })

test('K-690 o texto do aviso Período de ajuste ocupa largura legível em 375 px', async ({
  page,
}) => {
  await page.goto('/operacional?cadencia=sustentacao')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
  const texto = page.getByTestId('aviso-ajuste-texto').first()
  await expect(texto).toBeVisible()
  const caixa = await texto.boundingBox()
  // 14rem = 224 px de mínimo; a coluna de 57 px da S1-26 reprova com folga
  expect(caixa?.width ?? 0).toBeGreaterThanOrEqual(200)
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(sobra).toBeLessThanOrEqual(0)
})
