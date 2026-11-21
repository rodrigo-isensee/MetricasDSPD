import { test, expect, rodarAxe } from '../fixtures/base'

// F10a do K-074 (MOB-CA-9, 10 e 11): cabeçalho de uma linha e gaveta do Menu no celular.
// O seletor de Visão em grade 2x2 (MOB-CA-12) fica para a F10b.
const ROTA = '/operacional?cadencia=semanal'

async function cabecalho(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const h = document.querySelector('header')!.getBoundingClientRect()
    return {
      altura: h.height,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }
  })
}

for (const tela of [
  { nome: '375x667', width: 375, height: 667 },
  { nome: '800x600', width: 800, height: 600 },
]) {
  test.describe(`${tela.nome}`, () => {
    test.use({ viewport: { width: tela.width, height: tela.height } })

    test(`MOB-CA-9: cabeçalho de uma linha de até 56 px, selo curto e sem tema em ${tela.nome}`, async ({
      page,
      painel,
    }) => {
      await painel.ir(ROTA)
      const m = await cabecalho(page)
      expect(m.altura).toBeLessThanOrEqual(56)
      expect(m.sw).toBeLessThanOrEqual(m.cw)
      await expect(page.getByTestId('aviso-dados-ficticios')).toBeVisible()
      await expect(page.getByTestId('aviso-dados-ficticios')).toHaveText('Fictícios', {
        useInnerText: true,
      })
      await expect(page.getByTestId('aviso-dados-ficticios')).toHaveAccessibleName(
        'Dados fictícios',
      )
      await expect(page.getByTestId('seletor-tema')).toBeHidden()
      await expect(page.locator('header').first().getByRole('link', { name: 'Ajuda' })).toBeHidden()
      await expect(
        page.locator('header').first().getByRole('link', { name: 'Preferências' }),
      ).toBeHidden()
    })

    test(`MOB-CA-9 e MOB-CA-11: tema, Preferências e Ajuda dentro da gaveta, Fechar de 44 px em ${tela.nome}`, async ({
      page,
      painel,
    }) => {
      await painel.ir(ROTA)
      await page.getByTestId('abrir-menu').click()
      const gaveta = page.getByRole('dialog', { name: 'Menu' })
      await expect(gaveta).toBeVisible()
      const fechar = gaveta.getByRole('button', { name: 'Fechar' })
      const caixa = (await fechar.boundingBox())!
      expect(caixa.height).toBeGreaterThanOrEqual(44)
      expect(caixa.width).toBeGreaterThanOrEqual(44)
      await expect(gaveta.getByRole('link', { name: 'Preferências' })).toBeVisible()
      await expect(gaveta.getByRole('link', { name: 'Ajuda' })).toBeVisible()
      await gaveta.getByLabel('Tema:').selectOption('escuro')
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await gaveta.getByLabel('Tema:').selectOption('claro')
      await fechar.click()
      await expect(gaveta).toBeHidden()
      await expect(page.getByTestId('abrir-menu')).toBeFocused()
    })

    test(`MOB-CA-11: ao navegar pela gaveta ela fecha e o foco vai ao h1 em ${tela.nome}`, async ({
      page,
      painel,
    }) => {
      await painel.ir(ROTA)
      await page.getByTestId('abrir-menu').click()
      await page
        .getByRole('dialog', { name: 'Menu' })
        .getByRole('link', { name: 'Tático', exact: true })
        .click()
      await expect(page).toHaveURL(/\/tatico/)
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.locator('main h1')).toBeFocused()
      // Mesmo destino da página atual: o foco também vai ao h1.
      await page.getByTestId('abrir-menu').click()
      await page
        .getByRole('dialog', { name: 'Menu' })
        .getByRole('link', { name: 'Tático', exact: true })
        .click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.locator('main h1')).toBeFocused()
    })

    test(`MOB-CA-9 e MOB-CA-11: axe com a gaveta fechada e aberta em ${tela.nome}`, async ({
      page,
      painel,
    }) => {
      await painel.ir(ROTA)
      const fechada = await rodarAxe(page)
      expect(fechada.bloqueantes, JSON.stringify(fechada.bloqueantes)).toEqual([])
      await page.getByTestId('abrir-menu').click()
      await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
      const aberta = await rodarAxe(page, { incluir: '[role="dialog"]' })
      expect(aberta.bloqueantes, JSON.stringify(aberta.bloqueantes)).toEqual([])
    })
  })
}

async function umaLinha(
  page: import('@playwright/test').Page,
  painel: { cabecalho: { destinos(): Promise<string[]> } },
) {
  const m = await cabecalho(page)
  expect(m.altura).toBeLessThanOrEqual(64)
  expect(m.sw).toBeLessThanOrEqual(m.cw)
  await expect(page.getByTestId('abrir-menu')).toBeHidden()
  expect(await painel.cabecalho.destinos()).toEqual([
    'Visão geral',
    'Operacional',
    'Tático',
    'Estratégico',
    'Dados e coletas',
  ])
  const topos = await page
    .locator('header')
    .first()
    .locator('a, button')
    .evaluateAll((els) =>
      els
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => Math.round(r.top + r.height / 2)),
    )
  expect(
    Math.max(...topos) - Math.min(...topos),
    'todos os itens na mesma linha',
  ).toBeLessThanOrEqual(8)
}

test.describe('1280x800', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('MOB-CA-10: todos os destinos em uma linha, cabeçalho de até 64 px, sem Menu', async ({
    page,
    painel,
  }) => {
    await painel.ir(ROTA)
    await umaLinha(page, painel)
    await expect(page.getByTestId('aviso-dados-ficticios')).toHaveText('Fictícios', {
      useInnerText: true,
    })
    await expect(page.getByTestId('abrir-mais')).toBeVisible()
  })

  test('MOB-CA-10: tema, Preferências e Ajuda continuam alcançáveis pelo botão "Mais opções"', async ({
    page,
    painel,
  }) => {
    await painel.ir(ROTA)
    await page.getByTestId('abrir-mais').click()
    const gaveta = page.getByRole('dialog', { name: 'Mais opções' })
    await expect(gaveta.getByLabel('Tema:')).toBeVisible()
    await expect(gaveta.getByRole('link', { name: 'Preferências' })).toBeVisible()
    await gaveta.getByRole('link', { name: 'Ajuda' }).click()
    await expect(page).toHaveURL(/\/ajuda/)
    await expect(page.locator('main h1')).toBeFocused()
  })

  test('MOB-CA-10: axe do cabeçalho e da gaveta Mais opções', async ({ page, painel }) => {
    await painel.ir(ROTA)
    const r = await rodarAxe(page, { incluir: 'header' })
    expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
    await page.getByTestId('abrir-mais').click()
    const g = await rodarAxe(page, { incluir: '[role="dialog"]' })
    expect(g.bloqueantes, JSON.stringify(g.bloqueantes)).toEqual([])
  })
})

for (const largura of [1024, 1359, 1440]) {
  test(`MOB-CA-10: a ${largura} px a navegação completa cabe em uma linha de até 64 px`, async ({
    page,
    painel,
  }) => {
    await page.setViewportSize({ width: largura, height: 800 })
    await painel.ir(ROTA)
    await umaLinha(page, painel)
    if (largura >= 1360) {
      await expect(page.getByTestId('seletor-tema')).toBeVisible()
      await expect(
        page.locator('header').first().getByRole('link', { name: 'Ajuda' }),
      ).toBeVisible()
      await expect(
        page.locator('header').first().getByRole('link', { name: 'Preferências' }),
      ).toBeVisible()
      await expect(page.getByTestId('abrir-mais')).toBeHidden()
    } else {
      await expect(page.getByTestId('abrir-mais')).toBeVisible()
    }
  })
}
