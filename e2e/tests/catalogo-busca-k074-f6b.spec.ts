import type { Page } from '@playwright/test'
import { test, expect, rodarAxe } from '../fixtures/base'

// F6b do K-074 (P11 reduzida a busca por nome e pergunta; T10): busca dentro da seção do catálogo na Ajuda e, abaixo de 640 px,
// cada métrica vira cartão de lista. Matriz: 1280x800 e 375x667 (toque), sem rolagem horizontal.
const BUSCA = 'Buscar por nome ou pergunta'

async function abrir(page: Page, painel: { ir: (rota: string) => Promise<unknown> }) {
  await painel.ir('/ajuda#catalogo')
  await expect(page.getByRole('heading', { level: 2, name: 'Catálogo de métricas' })).toBeVisible()
}

const sobraHorizontal = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const contagem = async (page: Page) =>
  Number(/^(\d+) de/.exec((await page.getByTestId('contagem-catalogo').textContent()) ?? '')?.[1])

test.describe('F6b a 1280x800 (tabela)', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('CA-1: a busca por nome filtra a tabela, tem coluna Pergunta, e a página não rola de lado', async ({
    page,
    painel,
  }) => {
    await abrir(page, painel)
    const todas = await contagem(page)
    const tabela = page.getByRole('table', { name: /^Catálogo de métricas:/ })
    await expect(tabela.getByRole('columnheader', { name: 'Pergunta' })).toBeVisible()
    await page.getByRole('searchbox', { name: BUSCA }).fill('tempo de ciclo')
    await expect.poll(() => contagem(page)).toBeLessThan(todas)
    expect(await contagem(page)).toBeGreaterThan(0)
    await expect(tabela.getByRole('row').nth(1)).toContainText(/tempo de ciclo/i)
    expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
  })

  test('CA-2: a busca acha pela pergunta; sem resultado orienta e limpa', async ({
    page,
    painel,
  }) => {
    await abrir(page, painel)
    const caixa = page.getByRole('searchbox', { name: BUSCA })
    await caixa.fill('começando mais do que conseguimos')
    await expect(page.getByRole('table').getByRole('row', { name: /^O1 / })).toBeVisible()
    await caixa.fill('zzzxyz')
    await expect(page.getByTestId('catalogo-vazio')).toContainText('Nenhuma métrica encontrada')
    await page.getByRole('button', { name: 'Limpar busca e filtros' }).click()
    await expect(caixa).toHaveValue('')
    await expect(page.getByRole('table', { name: /^Catálogo de métricas:/ })).toBeVisible()
  })

  test('CA-3: sem violação séria de acessibilidade na seção (axe)', async ({ page, painel }) => {
    await abrir(page, painel)
    const r = await rodarAxe(page, { incluir: '#catalogo' })
    expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
  })
})

test.describe('F6b a 375x667 com toque (cartões) @movel', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true })

  test('CA-5 (T10): cada métrica é um cartão de lista, sem tabela e sem rolagem horizontal', async ({
    page,
    painel,
  }) => {
    await abrir(page, painel)
    await expect(page.getByRole('table', { name: /^Catálogo de métricas:/ })).toHaveCount(0)
    const cartoes = page.getByTestId('catalogo-cartao')
    expect(await cartoes.count()).toBe(await contagem(page))
    await expect(cartoes.first()).toBeVisible()
    await cartoes.first().scrollIntoViewIfNeeded()
    expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
    const cartao = page.getByTestId('catalogo-cartao').filter({ hasText: '(O1)' })
    await expect(cartao).toContainText('Estamos começando mais do que conseguimos terminar?')
  })

  test('CA-5 (T10): o link do cartão tem 44 px e a busca por toque filtra os cartões', async ({
    page,
    painel,
  }) => {
    await abrir(page, painel)
    expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
    const caixa = page.getByRole('searchbox', { name: BUSCA })
    await caixa.tap()
    await caixa.fill('idade')
    const cartoes = page.getByTestId('catalogo-cartao')
    await expect.poll(() => cartoes.count()).toBeGreaterThan(0)
    expect(await cartoes.count()).toBeLessThan(60)
    await expect(cartoes.first()).toContainText(/idade/i)
    const link = cartoes.first().getByRole('link')
    const area = await link.boundingBox()
    expect(area).not.toBeNull()
    expect(area!.height).toBeGreaterThanOrEqual(43.99)
    const campo = await caixa.boundingBox()
    expect(campo!.height).toBeGreaterThanOrEqual(43.99)
    expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
  })

  test('CA-5 (T10): tocar em "Ir ao painel" abre o painel da métrica', async ({ page, painel }) => {
    await abrir(page, painel)
    await page.getByRole('searchbox', { name: BUSCA }).fill('começando mais do que conseguimos')
    await page.getByTestId('catalogo-cartao').filter({ hasText: '(O1)' }).getByRole('link').tap()
    await expect(page).toHaveURL(/\/operacional/)
  })
})
