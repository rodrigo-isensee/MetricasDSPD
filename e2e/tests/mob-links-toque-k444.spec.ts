import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { test, expect } from '../fixtures/base'

// K-444 (F9 do K-074): link sozinho tem 44 px no toque; link dentro de frase fica isento e leva data-link-em-frase.
// Toque emulado como no PREF-18: isMobile + hasTouch (any-pointer: coarse).
const comToque = { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true }

const APONTAMENTO = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as { base: unknown }

async function pronto(page: Page, painel: { ir(r: string): Promise<void> }, rota: string) {
  await painel.ir(rota)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
}

test.describe('K-444 links sozinhos com toque @movel', () => {
  test.use(comToque)

  test('links do rodapé têm 44 px de altura e largura com toque', async ({ page, painel }) => {
    await pronto(page, painel, '/ajuda')
    expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
    for (const nome of ['Ajuda', 'Regras de uso', 'Catálogo de métricas']) {
      const caixa = await page
        .getByTestId('rodape')
        .getByRole('link', { name: nome, exact: true })
        .boundingBox()
      expect(caixa, nome).not.toBeNull()
      expect(caixa!.height, `${nome} altura`).toBeGreaterThanOrEqual(43.99)
      expect(caixa!.width, `${nome} largura`).toBeGreaterThanOrEqual(43.99)
    }
  })

  test('link da página não encontrada tem 44 px com toque', async ({ page, painel }) => {
    await painel.ir('/rota-que-nao-existe')
    const caixa = await page.getByRole('link', { name: 'Ir para a Visão geral' }).boundingBox()
    expect(caixa).not.toBeNull()
    expect(caixa!.height).toBeGreaterThanOrEqual(43.99)
  })

  // K-543 (A2 do review E1.206, A1 do QA E1.207): os painéis também medem 44 px nos links sozinhos.
  for (const rota of [
    '/',
    '/tatico',
    '/operacional',
    '/operacional?cadencia=semanal',
    '/estrategico',
    '/sustentacao',
    '/operacional/apontamento',
  ]) {
    test('links sozinhos de ' + rota + ' têm 44 px com toque', async ({ page, painel }) => {
      // K-561 (A4): o build mock não tem fonte para o Apontamento; sem a fixture a aba mede só a tela de erro (6 de 12 links).
      if (rota === '/operacional/apontamento')
        await page.route(/\/api\/apontamento\?/, (route) =>
          route.fulfill({
            contentType: 'application/json',
            body: JSON.stringify(APONTAMENTO.base),
          }),
        )
      await pronto(page, painel, rota)
      if (rota === '/operacional/apontamento')
        await expect(page.getByTestId('periodo-dos-dados')).toBeVisible()
      // K-561: a rota errada cai na página não encontrada e mede o link dela; a guarda falha antes de medir.
      await expect(page.getByTestId('pagina-404'), rota + ' é a página não encontrada').toHaveCount(
        0,
      )
      // A2: o Resumo é a visão padrão de /operacional; se o padrão mudar, o caso avisa em vez de medir outra visão.
      if (rota === '/operacional') await expect(page.locator('#resumo-fluxo')).toBeVisible()
      expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
      const medidas = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main a')]
          .filter((a) => !a.hasAttribute('data-link-em-frase') && a.offsetParent !== null)
          .map((a) => {
            const r = a.getBoundingClientRect()
            return { nome: a.textContent?.trim().slice(0, 30) ?? '', w: r.width, h: r.height }
          })
          .filter((m) => m.w > 0),
      )
      expect(medidas.length).toBeGreaterThan(0)
      const pequenos = medidas.filter((m) => m.h < 43.99 || m.w < 43.99)
      expect(pequenos.map((m) => m.nome + ' ' + Math.round(m.w) + 'x' + Math.round(m.h))).toEqual(
        [],
      )
    })
  }

  test('A11Y-13: todo link marcado data-link-em-frase está dentro de frase', async ({
    page,
    painel,
  }) => {
    await pronto(page, painel, '/ajuda')
    const estrutura = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[data-link-em-frase]')].map((a) => {
        const pai = a.parentElement
        const texto = [...(pai?.childNodes ?? [])]
          .filter((n) => n !== a)
          .map((n) => n.textContent ?? '')
          .join('')
          .trim()
        return {
          pai: pai?.tagName,
          display: getComputedStyle(a).display,
          texto: texto.length,
          nome: a.textContent,
        }
      }),
    )
    expect(estrutura.length).toBeGreaterThan(0)
    for (const e of estrutura) {
      expect(['P', 'LI', 'DD'], e.nome ?? '').toContain(e.pai)
      expect(e.display, e.nome ?? '').toBe('inline')
      expect(e.texto, e.nome ?? '').toBeGreaterThan(0)
    }
  })

  test('A11Y-13: link sem marcador no conteúdo tem 44 px com toque', async ({ page, painel }) => {
    await pronto(page, painel, '/ajuda')
    const pequenos = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main a, footer a')]
        .filter((a) => !a.hasAttribute('data-link-em-frase') && a.offsetParent !== null)
        .filter((a) => {
          const r = a.getBoundingClientRect()
          return r.width > 0 && (r.height < 43.99 || r.width < 43.99)
        })
        .map(
          (a) =>
            `${a.textContent?.trim().slice(0, 30)} ${Math.round(a.getBoundingClientRect().height)}`,
        ),
    )
    expect(pequenos).toEqual([])
  })
})
