import type { Page } from '@playwright/test'
import { test, expect, rodarAxe } from '../fixtures/base'

// K-568 F1 (docs/ux/112-k568-fora-do-recorte-textos.md): o "Como ler" dos cartões do BusinessMap traz o texto
// de "fora do recorte"; os da Sustentação (Acelerato) não. CA-1, CA-2, CA-4 de ponta a ponta, a 375 px.
const TEXTO = 'Cards fora do recorte não entram nesta conta.'
const comToque = { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true }

async function abrirNota(page: Page, codigo: string) {
  const cartao = page.getByTestId(`metrica-${codigo}`)
  await cartao.scrollIntoViewIfNeeded()
  await cartao.getByRole('button', { name: 'Como ler e como é calculado' }).click()
  const bloco = page.getByTestId(`nota-${codigo}`)
  await expect(bloco).toBeVisible()
  return bloco
}

test.describe('K-568 Como ler: fora do recorte @movel', () => {
  test.use(comToque)

  test('CA-1 e CA-4: O3 (BusinessMap, fala de descartado) traz o texto e a frase "Não confunda"; sem rolagem horizontal a 375 px; leitor de tela o lê', async ({
    page,
    painel,
  }) => {
    await painel.ir('/operacional?cadencia=semanal')
    await painel.esperarPronto()
    const bloco = await abrirNota(page, 'O3')
    const como = bloco.locator('section', { has: page.getByRole('heading', { name: 'Como ler' }) })
    await expect(como).toContainText(TEXTO)
    await expect(como).toContainText('Não confunda com descartado')
    // leitor de tela: o texto está na árvore de acessibilidade, dentro da seção cujo título é "Como ler"
    await expect(page.getByRole('heading', { name: 'Como ler', level: 4 }).first()).toBeVisible()
    expect(await como.getAttribute('aria-hidden')).toBeNull()
    expect(await bloco.evaluate((e) => e.closest('[aria-hidden="true"]') === null)).toBe(true)
    // 375 px: nem o bloco nem a página estouram a largura
    const m = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      vp: document.documentElement.clientWidth,
    }))
    expect(m.doc).toBeLessThanOrEqual(m.vp)
    const caixa = await bloco.boundingBox()
    expect(caixa!.x).toBeGreaterThanOrEqual(0)
    expect(caixa!.x + caixa!.width).toBeLessThanOrEqual(m.vp + 0.5)
    expect(await bloco.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
    const axe = await rodarAxe(page, { incluir: '[data-testid="nota-O3"]' })
    expect(axe.bloqueantes).toEqual([])
  })

  test('CA-1: o texto sai igual em O1 (Operacional), T1 (Tático) e E1 (Estratégico)', async ({
    page,
    painel,
  }) => {
    const vistos: string[] = []
    for (const [rota, cod] of [
      ['/operacional?cadencia=diaria', 'O1'],
      ['/tatico', 'T1'],
      ['/estrategico', 'E1'],
    ] as const) {
      await painel.ir(rota)
      await painel.esperarPronto()
      const bloco = await abrirNota(page, cod)
      const txt = (await bloco.innerText()).replace(/\s+/g, ' ')
      expect(txt, cod).toContain(TEXTO)
      vistos.push(cod)
    }
    expect(vistos).toHaveLength(3)
  })

  test('CA-2: S1 da Sustentação (Acelerato) não traz o texto de fora do recorte', async ({
    page,
    painel,
  }) => {
    await painel.ir('/operacional?cadencia=sustentacao')
    await painel.esperarPronto()
    const cartao = page.getByTestId('metrica-S1')
    await cartao.scrollIntoViewIfNeeded()
    if ((await page.getByTestId('recolher-S1').getAttribute('aria-expanded')) === 'false')
      await page.getByTestId('recolher-S1').click()
    const bloco = await abrirNota(page, 'S1')
    await expect(bloco).toContainText('Como ler')
    await expect(bloco).not.toContainText('fora do recorte')
  })
})
