import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { test, expect, rodarAxe } from '../fixtures/base'

// F9b do K-074 (MOB-CA-5 e MOB-CA-20): nada fica fixo com altura menor que 600 px, e a explicação de
// "amostra insuficiente" é uma nota escrita sob a tabela, não um title.
const PACOTE = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as Record<string, unknown>

async function abrir(page: Page, rota: string) {
  await page.goto(rota)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
}
const posicaoDoCabecalho = (page: Page) =>
  page
    .locator('header')
    .first()
    .evaluate((e) => getComputedStyle(e).position)

test.describe('MOB-CA-5 viewport baixo 800x500', () => {
  test.use({ viewport: { width: 800, height: 500 } })
  test('MOB-CA-5: o cabeçalho rola com a página @movel', async ({ page }) => {
    await abrir(page, '/')
    expect(await posicaoDoCabecalho(page)).not.toBe('sticky')
    await page.evaluate(() => window.scrollBy(0, 400))
    // a rolagem é assíncrona: espera o scrollY assentar antes de medir
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise<number>((resolve) => {
              const antes = window.scrollY
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(window.scrollY === antes ? antes : -1)),
              )
            }),
        ),
      )
      .toBeGreaterThan(0)
    const topo = await page
      .locator('header')
      .first()
      .evaluate((e) => e.getBoundingClientRect().bottom)
    expect(topo).toBeLessThanOrEqual(0)
  })
})

test.describe('MOB-CA-5 viewport alto 800x800', () => {
  test.use({ viewport: { width: 800, height: 800 } })
  test('MOB-CA-5: o cabeçalho segue fixo no topo @movel', async ({ page }) => {
    await abrir(page, '/')
    expect(await posicaoDoCabecalho(page)).toBe('sticky')
  })
})

for (const altura of [500, 800]) {
  test.describe(`MOB-CA-20 nota da amostra insuficiente em 1024x${altura}`, () => {
    test.use({ viewport: { width: 1024, height: altura } })
    test(`MOB-CA-20: nota sob a tabela, lida pelo leitor de tela, sem title e sem violação do axe (${altura}) @movel`, async ({
      page,
    }) => {
      await page.route(/\/api\/apontamento\?/, (route) =>
        route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify(PACOTE.insuficiente),
        }),
      )
      await abrir(page, '/operacional/apontamento')
      const nota = page.getByTestId('nota-amostra-insuficiente').first()
      await expect(nota).toBeVisible()
      await expect(nota).toContainText(
        'o servidor ainda não calculou esta estatística com tão poucos itens',
      )
      const idNota = await nota.getAttribute('id')
      const tabela = page.locator(`table[aria-describedby~="${idNota}"]`)
      await expect(tabela).toHaveCount(1)
      await expect(page.locator('abbr[title*="Menos de 20"]')).toHaveCount(0)
      const r = await rodarAxe(page)
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
    })
  })
}
