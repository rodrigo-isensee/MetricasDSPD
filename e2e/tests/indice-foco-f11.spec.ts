import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { test, expect } from '../fixtures/base'

// F11 do K-074 (K-533): o "Ir para" move o foco para o título da seção (CA-F11-1 a 3). Spec próprio: o
// b12-fluxo.spec.ts segue com o OP-22 (hash da URL).
const PACOTE = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as { base: unknown }

const titulo = (page: Page, id: string) => page.locator(`#${id}-titulo`)

// O shell refoca o alvo do hash num efeito do React, depois do handler do Ir para, e focar quem já tem foco não emite
// evento nem muda o DOM: sem sinal, o spec esperava um tempo fixo e, sob carga, o refoco caía depois do blur (A3 do
// QA, 1 rodada em 16). A chamada a focus() é o sinal: este registro conta cada uma, e o spec espera por condição.
async function registrarFocos(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __focos: string[] }
    w.__focos = []
    const original = HTMLElement.prototype.focus
    HTMLElement.prototype.focus = function (this: HTMLElement, ...args: [FocusOptions?]) {
      w.__focos.push(this.id || this.tagName)
      return original.apply(this, args)
    }
  })
}
const zerarFocos = (page: Page) =>
  page.evaluate(() => {
    ;(window as unknown as { __focos: string[] }).__focos.length = 0
  })
/** Espera o handler e o shell terem focado (2 chamadas): depois disso nada mais move o foco por conta do hash. */
const esperarFocos = (page: Page) =>
  page.waitForFunction(() => (window as unknown as { __focos: string[] }).__focos.length >= 2)

for (const [nome, rota, ids] of [
  ['Semanal', '/operacional?cadencia=semanal', ['tempo', 'fluxo', 'backlog']],
  ['Sustentação', '/operacional?cadencia=sustentacao', null],
] as const) {
  test.describe(`F11 a 375x667 no ${nome}`, () => {
    test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })

    test(`CA-F11-1 e 2: tocar uma seção foca o título dela, no topo, com o hash; tocar de novo foca de novo`, async ({
      painel,
      page,
    }) => {
      await registrarFocos(page)
      await painel.ir(rota)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-testid^="metrica-"][aria-busy="true"]')).toHaveCount(0)
      const nav = page.getByRole('navigation', { name: 'Ir para' })
      // O nav só é preenchido depois dos dados (QA A1): sem o primeiro link visível o evaluateAll lê a lista vazia.
      await expect(nav.locator('a[href^="#"]').first()).toBeVisible()
      const alvos =
        ids ??
        (await nav
          .locator('a[href^="#"]')
          .evaluateAll((as) => as.map((a) => (a.getAttribute('href') ?? '').slice(1))))
      expect(alvos.length).toBeGreaterThan(0)
      for (const id of alvos.slice(0, 3)) {
        const link = nav.locator(`a[href="#${id}"]`)
        await zerarFocos(page)
        await link.tap()
        await expect(page).toHaveURL(new RegExp(`#${id}$`))
        await expect(titulo(page, id)).toBeFocused()
        const y = (await titulo(page, id).boundingBox())?.y ?? -1
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThan(667)
        // CA-F11-2: o hash já é o da seção. Espera o shell terminar o refoco dele (2 focus(): handler e shell), tira
        // o foco e toca de novo: nada mais refoca por conta do primeiro toque.
        await esperarFocos(page)
        await expect(titulo(page, id)).toBeFocused()
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await expect(titulo(page, id)).not.toBeFocused()
        await link.tap()
        await expect(titulo(page, id)).toBeFocused()
      }
    })

    test('M1: tocar Mais métricas recolhido foca a summary dela, com o hash', async ({
      painel,
      page,
    }) => {
      await painel.ir(rota)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-testid^="metrica-"][aria-busy="true"]')).toHaveCount(0)
      const link = page
        .getByRole('navigation', { name: 'Ir para' })
        .getByRole('link', { name: 'Mais métricas' })
      await link.tap()
      await expect(page).toHaveURL(/#mais-metricas$/)
      await expect(page.locator('#mais-metricas > summary')).toBeFocused()
    })

    test('A5: Mais métricas aberto, o primeiro toque foca a summary e o shell não a tira de lá', async ({
      painel,
      page,
    }) => {
      await registrarFocos(page)
      await painel.ir(rota)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-testid^="metrica-"][aria-busy="true"]')).toHaveCount(0)
      const resumo = page.locator('#mais-metricas > summary')
      await resumo.tap()
      await expect(page.locator('#mais-metricas')).toHaveJSProperty('open', true)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      const link = page
        .getByRole('navigation', { name: 'Ir para' })
        .getByRole('link', { name: 'Mais métricas' })
      await zerarFocos(page)
      await link.tap()
      await expect(page).toHaveURL(/#mais-metricas$/)
      // O shell reage ao hash num efeito depois do handler: com os dois já focados, o foco tem de estar na summary,
      // não na 1ª subseção (A5 do review).
      await esperarFocos(page)
      await expect(resumo).toBeFocused()
    })
  })
}

test.describe('F11 a 1280x800 no Apontamento (índice fixo)', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('CA-F11-3: o título focado fica abaixo do cabeçalho e do índice', async ({ page }) => {
    await page.route(/\/api\/apontamento\?/, (route) =>
      route.fulfill({ contentType: 'application/json', body: JSON.stringify(PACOTE.base) }),
    )
    await page.goto('/operacional/apontamento')
    await expect(page.getByRole('heading', { level: 1, name: 'Apontamento' })).toBeVisible()
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
    const link = page
      .getByRole('navigation', { name: 'Ir para' })
      .getByRole('link', { name: 'Dia a dia' })
    await link.click()
    const t = page.locator('#secao-diario-titulo')
    await expect(t).toBeFocused()
    const fixoAte = await page.evaluate(() => {
      const base = (s: string) => document.querySelector(s)?.getBoundingClientRect().bottom ?? 0
      return Math.max(base('header'), base('nav[aria-label="Ir para"]'))
    })
    expect((await t.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(fixoAte)
  })
})
