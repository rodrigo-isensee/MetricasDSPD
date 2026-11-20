import { test, expect } from '../fixtures/base'

// F9a do K-074 (MOB-CA-1, 2, 3 e 24): o alvo de 44 px e o campo de 16 px valem por ponteiro de toque
// (any-pointer: coarse), em qualquer largura; sem toque o desktop fica como era (24 px).
const ROTAS = ['/', '/metricas']

async function medir(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const alvos = [...document.querySelectorAll<HTMLElement>('.alvo')].filter(
      (e) => e.offsetParent !== null,
    )
    const campos = [
      ...document.querySelectorAll<HTMLElement>(
        'input:not([type=checkbox]):not([type=radio]), select, textarea',
      ),
    ].filter((e) => e.offsetParent !== null)
    return {
      alvos: alvos.map((e) => {
        const r = e.getBoundingClientRect()
        return { h: r.height, w: r.width }
      }),
      fontes: campos.map((e) => parseFloat(getComputedStyle(e).fontSize)),
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }
  })
}

async function abrir(
  page: import('@playwright/test').Page,
  painel: { ir(r: string): Promise<void> },
  rota: string,
) {
  await painel.ir(rota)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
}

const TAMANHOS = [
  { nome: '375x667', width: 375, height: 667 },
  { nome: '1280x800', width: 1280, height: 800 },
]

for (const t of TAMANHOS) {
  test.describe(`com toque em ${t.nome}`, () => {
    test.use({ viewport: { width: t.width, height: t.height }, hasTouch: true })

    for (const rota of ROTAS) {
      test(`MOB-CA-1, MOB-CA-3 e MOB-CA-24: alvos de 44 px, campos de 16 px, sem rolagem horizontal em ${rota} @movel`, async ({
        page,
        painel,
      }) => {
        await abrir(page, painel, rota)
        expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
        const m = await medir(page)
        expect(m.alvos.length).toBeGreaterThan(0)
        for (const a of m.alvos) {
          expect(a.h).toBeGreaterThanOrEqual(43.99)
          expect(a.w).toBeGreaterThanOrEqual(43.99)
        }
        for (const f of m.fontes) expect(f).toBeGreaterThanOrEqual(16)
        expect(m.sw, 'rolagem horizontal').toBeLessThanOrEqual(m.cw)
      })
    }
  })

  test.describe(`sem toque em ${t.nome}`, () => {
    test.use({ viewport: { width: t.width, height: t.height }, hasTouch: false })

    for (const rota of ROTAS) {
      test(`MOB-CA-2 e MOB-CA-24: alvos de 24 px, sem rolagem horizontal em ${rota}`, async ({
        page,
        painel,
      }) => {
        await abrir(page, painel, rota)
        expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(false)
        const m = await medir(page)
        expect(m.alvos.length).toBeGreaterThan(0)
        for (const a of m.alvos) {
          expect(a.h).toBeGreaterThanOrEqual(23.99)
          expect(a.w).toBeGreaterThanOrEqual(23.99)
        }
        // o desktop não ganha 44 px: ao menos um alvo comum fica abaixo disso
        expect(m.alvos.some((a) => a.h < 44)).toBe(true)
        expect(m.sw, 'rolagem horizontal').toBeLessThanOrEqual(m.cw)
      })
    }
  })
}
