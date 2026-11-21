import { test, expect, rodarAxe } from '../fixtures/base'

// F13 do K-074: "Compartilhar" abre a folha nativa no toque quando navigator.share existe.
const VIEWPORTS = [
  { nome: '1280x800', width: 1280, height: 800 },
  { nome: '375x667', width: 375, height: 667 },
] as const

for (const v of VIEWPORTS) {
  test.describe(`F13 em ${v.nome}`, () => {
    test.use({ viewport: { width: v.width, height: v.height }, hasTouch: true })

    test(`MOB-CA-22 toque em Compartilhar abre a folha com a URL sem mock (${v.nome})`, async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const w = window as unknown as { __chamadas: unknown[] }
        w.__chamadas = []
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          value: (dados: unknown) => {
            w.__chamadas.push(dados)
            return Promise.resolve()
          },
        })
      })
      await page.goto('/operacional?cadencia=semanal&mock=sem-calibracao')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const botao = page.getByRole('button', { name: 'Compartilhar' })
      await expect(botao).toBeVisible()
      await botao.tap()
      const chamadas = await page.evaluate(
        () => (window as unknown as { __chamadas: { url: string }[] }).__chamadas,
      )
      expect(chamadas).toHaveLength(1)
      expect(new URL(chamadas[0]!.url).searchParams.has('mock')).toBe(false)
      expect(new URL(chamadas[0]!.url).searchParams.get('cadencia')).toBe('semanal')
      const axe = await rodarAxe(page)
      expect(axe.bloqueantes).toEqual([])
    })

    test(`MOB-CA-22 cancelar a folha não mostra erro (${v.nome})`, async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          value: () => Promise.reject(new DOMException('cancelado', 'AbortError')),
        })
      })
      await page.goto('/operacional?cadencia=semanal')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.getByRole('button', { name: 'Compartilhar' }).tap()
      await expect(page.getByRole('alert')).toHaveCount(0)
      await expect(page.getByLabel('Copie o endereço desta visão:')).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Compartilhar' })).toBeVisible()
    })

    test(`MOB-CA-22 sem navigator.share fica Copiar link e o botão mostra Link copiado por 5 s (${v.nome})`, async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
      })
      await page.goto('/operacional?cadencia=semanal')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Compartilhar' })).toHaveCount(0)
      const botao = page.getByTestId('copiar-link')
      await expect(botao).toContainText('Copiar link')
      await botao.tap()
      await expect(botao).toHaveText(/Link copiado/)
      await expect(botao).toContainText('Copiar link', { timeout: 8000 })
      const axe = await rodarAxe(page)
      expect(axe.bloqueantes).toEqual([])
    })
  })
}

test.describe('F13 no mouse, 1280x800 sem toque', () => {
  test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false })

  test('MOB-CA-22 com navigator.share mas sem toque, fica Copiar link', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: () => Promise.resolve(),
      })
    })
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Compartilhar' })).toHaveCount(0)
    await expect(page.getByTestId('copiar-link')).toContainText('Copiar link')
  })
})

test.describe('F13 folha e clipboard falhando, 375x667 com toque', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })

  test('MOB-CA-22 mostra o aviso, o campo focado e o Fechar o dispensa', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: () => Promise.reject(new Error('falhou')),
      })
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('negado')) },
      })
    })
    await page.goto('/operacional?cadencia=semanal&mock=sem-calibracao')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('button', { name: 'Compartilhar' }).tap()
    await expect(page.getByText('Não foi possível copiar. Copie o endereço abaixo.')).toBeVisible()
    const campo = page.getByLabel('Copie o endereço desta visão:')
    await expect(campo).toBeFocused()
    expect(await campo.inputValue()).not.toContain('mock')
    const axe = await rodarAxe(page)
    expect(axe.bloqueantes).toEqual([])
    await page.getByRole('button', { name: 'Fechar' }).tap()
    await expect(campo).toHaveCount(0)
  })
})
