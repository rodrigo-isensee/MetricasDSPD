import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test, expect } from '../fixtures/base'

const PACOTE_APONTAMENTO = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as { base: unknown }

const ROTAS = [
  '/',
  '/operacional?cadencia=diaria',
  '/tatico',
  '/estrategico',
  '/operacional?cadencia=sustentacao',
  '/ajuda',
]

for (const w of [320, 375, 640, 768, 1024, 1180, 1280, 1920]) {
  test(`RESP-01 sem rolagem horizontal da página em ${w} px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 })
    for (const r of ROTAS) {
      await page.goto(r)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      // a visão Sustentação é carregada sob demanda (chunk + dados): mede só depois que o conteúdo da visão está na tela (mutação M3 do QA: sem esta espera o teste media o esqueleto)
      if (r.includes('cadencia=sustentacao'))
        await expect(page.getByTestId('recorte-sustentacao')).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(sobra, `${r} @${w}`).toBeLessThanOrEqual(0)
    }
  })
}

test('RESP-05 largura máxima de 1440 px centralizada em 1920', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 })
  await page.goto('/operacional?cadencia=diaria')
  const larg = await page.getByRole('main').evaluate((e) => e.getBoundingClientRect().width)
  expect(larg).toBeLessThanOrEqual(1440)
})

// A7 (UX): cabeçalho não pode quebrar a ponto de cobrir a barra de filtros, que rola com o conteúdo (048-03), entre 1024 e 1200 px.
for (const w of [1024, 1100, 1180, 1200]) {
  test(`A7 cabeçalho e barra de filtros (que rola) sem sobreposição em ${w} px`, async ({
    painel,
    page,
  }) => {
    await page.setViewportSize({ width: w, height: 700 })
    await painel.ir('/operacional?cadencia=semanal')
    await painel.cartao('O4').esperarPronto()
    const g = await page.evaluate(() => {
      const h = document.querySelector('header')!.getBoundingClientRect()
      const barra = document.querySelector('[data-testid="barra-filtros"]')!
      const b = barra.getBoundingClientRect()
      const css = getComputedStyle(document.documentElement)
      return {
        hTop: h.top,
        hBottom: h.bottom,
        bTop: b.top,
        bBottom: b.bottom,
        hVar: css.getPropertyValue('--h-cabecalho'),
        posicao: getComputedStyle(barra).position,
      }
    })
    test.info().annotations.push({ type: 'geometria', description: JSON.stringify(g) })
    expect(g.posicao, 'a barra de filtros rola com o conteúdo, sem fixação (048-03)').not.toBe(
      'sticky',
    )
    expect(g.bTop, 'a barra começa abaixo do fim do cabeçalho').toBeGreaterThanOrEqual(
      g.hBottom - 1,
    )
    // rola a página (a barra sai da tela, pois não é fixa) e volta a ela por foco: o scroll-padding-top tem de
    // tirar o botão de trás do cabeçalho fixo e do índice (2.4.11)
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    await painel.filtros.botao('periodo').focus()
    const foco = await page.evaluate(() => {
      const ativo = document.activeElement!
      const r = ativo.getBoundingClientRect()
      const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      const fixos = ['header', 'nav[aria-label="Ir para"]']
        .map((sel) => document.querySelector(sel))
        .filter((e): e is Element => !!e && getComputedStyle(e).position === 'sticky')
        .map((e) => e.getBoundingClientRect().bottom)
      return {
        coberto: !(topo === ativo || ativo.contains(topo)),
        top: r.top,
        fimDosFixos: Math.max(...fixos, 0),
      }
    })
    expect(foco.coberto, 'o foco não fica sob o cabeçalho nem sob o índice').toBe(false)
    expect(foco.top).toBeGreaterThanOrEqual(foco.fimDosFixos - 1)
  })
}

// 048-03: a barra rola com a página e só o cabeçalho (e, no Apontamento, o índice) ficam fixos.
for (const w of [1280, 375]) {
  test(`048-03 a barra de filtros rola com a página em ${w} px`, async ({ painel, page }) => {
    await page.setViewportSize({ width: w, height: 700 })
    await painel.ir('/operacional?cadencia=semanal')
    await painel.cartao('O4').esperarPronto()
    const barra = page.getByTestId('barra-filtros')
    const antes = (await barra.boundingBox())!
    await page.mouse.wheel(0, 900)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    const depois = (await barra.boundingBox())!
    expect(await barra.evaluate((e) => getComputedStyle(e).position)).not.toBe('sticky')
    expect(depois.y + depois.height, 'a barra saiu da tela com a rolagem').toBeLessThan(
      antes.y + antes.height,
    )
    expect(depois.y + depois.height).toBeLessThanOrEqual(0)
  })
}

test('048-03 no Apontamento a 1280 px o índice fica fixo logo abaixo do cabeçalho', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 700 })
  await page.route(/\/api\/apontamento\?/, (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(PACOTE_APONTAMENTO.base),
    }),
  )
  await page.goto('/operacional/apontamento')
  await expect(page.getByRole('heading', { level: 1, name: 'Apontamento' })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.mouse.wheel(0, 1500)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  const g = await page.evaluate(() => {
    const h = document.querySelector('header')!
    const nav = document.querySelector('nav[aria-label="Ir para"]')!
    return {
      posicao: getComputedStyle(nav).position,
      navTop: nav.getBoundingClientRect().top,
      hBottom: h.getBoundingClientRect().bottom,
    }
  })
  expect(g.posicao).toBe('sticky')
  expect(Math.abs(g.navTop - g.hBottom)).toBeLessThanOrEqual(1)
})

// M6 (UX): rótulos do eixo X do O4 a 320 px não podem colidir.
test('M6 rótulos do eixo X do O4 a 320 px sem sobreposição e sem rolagem horizontal', async ({
  painel,
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await painel.ir('/operacional?cadencia=semanal')
  const o4 = painel.cartao('O4')
  await o4.esperarPronto()
  await o4.rolarAte()
  const ticks = o4.raiz.locator('svg text').filter({ hasText: /^\d{2}\/\d{2}$/ })
  await expect(ticks.first()).toBeAttached()
  const caixas = await ticks.evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect()
      return { l: r.left, r: r.right, t: e.textContent }
    }),
  )
  test.info().annotations.push({ type: 'ticks', description: JSON.stringify(caixas) })
  const ord = caixas.filter((c) => c.r > c.l).sort((a, b) => a.l - b.l)
  for (let i = 1; i < ord.length; i++)
    expect(ord[i]!.l, `${ord[i - 1]!.t} x ${ord[i]!.t}`).toBeGreaterThanOrEqual(ord[i - 1]!.r - 0.5)
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(sobra).toBeLessThanOrEqual(0)
})

/** Alvos do shell e dos filtros menores que `min` px na largura `w` (WCAG 2.5.8). */
async function alvosPequenos(
  painel: { ir: (rota: string) => Promise<unknown> },
  page: import('@playwright/test').Page,
  w: number,
  min: number,
): Promise<string[]> {
  await page.setViewportSize({ width: w, height: 800 })
  await painel.ir('/operacional?cadencia=diaria')
  return page
    .locator('header button, header a, header select, [data-testid="barra-filtros"] button')
    .evaluateAll(
      (els, m) =>
        els
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return r.width > 0 && (r.width < m || r.height < m)
          })
          .map(
            (e) =>
              `${e.textContent?.trim().slice(0, 20)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`,
          ),
      min,
    )
}

// O alvo de 44 px vale com ponteiro de toque (any-pointer: coarse), em qualquer largura; sem toque, vale 24 px (MOB-CA-1 e 2).
test.describe('A11Y-13 alvos de toque', () => {
  test.describe('com toque', () => {
    test.use({ hasTouch: true })

    for (const w of [375, 1280]) {
      test(`A11Y-13 alvos >= 44 px com toque a ${w} px`, async ({ painel, page }) => {
        await page.setViewportSize({ width: w, height: 800 })
        await painel.ir('/operacional?cadencia=diaria')
        // garante que o critério medido é o de toque, não o de largura
        expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
        expect(await alvosPequenos(painel, page, w, 44), `@${w} toque`).toEqual([])
      })
    }
  })

  test.describe('sem toque', () => {
    test.use({ hasTouch: false })

    for (const w of [375, 1280]) {
      test(`A11Y-13 alvos >= 24 px sem toque a ${w} px`, async ({ painel, page }) => {
        await page.setViewportSize({ width: w, height: 800 })
        await painel.ir('/operacional?cadencia=diaria')
        expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(false)
        expect(await alvosPequenos(painel, page, w, 24), `@${w} sem toque`).toEqual([])
      })
    }
  })
})
