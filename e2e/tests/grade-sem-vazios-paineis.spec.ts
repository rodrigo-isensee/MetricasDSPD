import { test, expect } from '../fixtures/base'

// Pedido 113, E18.265 (K-625): nenhum cartão com mais de 1/3 da linha em branco ao lado, em todos os painéis, a 1280 px;
// a 375 px a página não rola para os lados.
const ROTAS = [
  '/operacional?cadencia=diaria',
  '/operacional?cadencia=semanal',
  '/operacional?cadencia=sustentacao',
  '/tatico',
  '/estrategico',
  '/operacional/apontamento',
]

test.describe('RESP K-625 todos os painéis a 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 900 } })
  for (const rota of ROTAS) {
    test(`${rota}: nenhum cartão com mais de 1/3 em branco ao lado`, async ({ page }) => {
      await page.goto(rota)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
      const r = await page.evaluate(() => {
        const todos = Array.from(
          document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]'),
        ).filter((c) => c.getBoundingClientRect().width > 0)
        const diretos = todos.filter((c) => c.parentElement?.classList.contains('grid'))
        const piores = diretos
          .map((c) => {
            const b = c.getBoundingClientRect()
            const grade = c.parentElement!.getBoundingClientRect()
            const faixa = diretos.filter((o) => {
              const ob = o.getBoundingClientRect()
              return (
                o.parentElement === c.parentElement &&
                ob.top < b.bottom - 1 &&
                ob.bottom > b.top + 1
              )
            })
            const esq = Math.min(...faixa.map((o) => o.getBoundingClientRect().left))
            const dir = Math.max(...faixa.map((o) => o.getBoundingClientRect().right))
            return { id: c.dataset.testid, branco: (grade.width - (dir - esq)) / grade.width }
          })
          .filter((x) => x.branco > 1 / 3)
        return { n: diretos.length, piores }
      })
      expect(r.n, 'cartões medidos').toBeGreaterThan(0)
      expect(r.piores).toEqual([])
    })
  }
})

test.describe('RESP K-625 todos os painéis a 375 px', () => {
  test.use({ viewport: { width: 375, height: 800 } })
  for (const rota of ROTAS) {
    test(`${rota}: sem rolagem horizontal da página`, async ({ page }) => {
      await page.goto(rota)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0)
    })
  }
})
