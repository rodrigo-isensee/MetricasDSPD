import { test, expect, rodarAxe } from '../fixtures/base'

// F7b do K-074: avisos de contexto agrupados em "N avisos sobre estes dados" e "Entenda" vira "Detalhes da coleta".
// Sustentação tem calibração vigente no mock (um aviso recolhível); o fluxo semanal tem falha de coleta (fixa).
const VIEWPORTS = [
  { nome: '1280x800', width: 1280, height: 800 },
  { nome: '375x667', width: 375, height: 667 },
] as const

for (const v of VIEWPORTS) {
  test.describe(`F7b em ${v.nome}`, () => {
    test.use({ viewport: { width: v.width, height: v.height } })

    test(`CA-F7b-1 calibração de uma fonte direta e alcançável, sem rolagem horizontal (${v.nome})`, async ({
      page,
    }) => {
      await page.goto('/operacional?cadencia=sustentacao')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
      // Uma só fonte em calibração: a faixa aparece direto, sem botão de grupo.
      await expect(page.getByTestId('grupo-avisos-botao')).toHaveCount(0)
      await expect(page.getByTestId('faixa-calibracao-acelerato')).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Saiba mais sobre o período de ajuste' }),
      ).toBeVisible()
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(sobra).toBeLessThanOrEqual(0)
      const axe = await rodarAxe(page)
      expect(axe.bloqueantes).toEqual([])
    })

    test(`CA-F7b-2 Dados fictícios e falha de coleta não recolhem (${v.nome})`, async ({
      page,
    }) => {
      await page.goto('/operacional?cadencia=semanal')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
      await expect(page.getByTestId('aviso-dados-ficticios')).toBeVisible()
      await expect(page.getByTestId('falha-coleta-businessmap')).toBeVisible()
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(sobra).toBeLessThanOrEqual(0)
      const axe = await rodarAxe(page)
      expect(axe.bloqueantes).toEqual([])
    })

    test(`CA-F7b-3 "Entenda" vira "Detalhes da coleta" (${v.nome})`, async ({ page }) => {
      await page.goto('/operacional?cadencia=semanal')
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
      await expect(
        page.getByRole('link', { name: 'Detalhes da coleta (página Dados): BusinessMap' }),
      ).toBeVisible()
      await expect(page.getByRole('link', { name: /Entenda/ })).toHaveCount(0)
    })
  })
}
