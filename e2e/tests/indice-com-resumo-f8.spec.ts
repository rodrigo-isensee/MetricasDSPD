import { test, expect, rodarAxe } from '../fixtures/base'
import type { Page } from '@playwright/test'

// F8 do K-074 (U3): o índice "Ir para" com o resumo por seção, só com o que o "Pede atenção" já publica, e os pares
// compactos (O10/O7, O15/O18) em 2 colunas só a partir de 1280 px. A fixação do índice não muda (D-1 = a).
const ROTA = '/operacional?cadencia=semanal'
const NOMES = [
  'Tempo',
  'Fluxo',
  'Compromissos',
  'Backlog',
  'Qualidade',
  'Espera invisível',
  'Mais métricas',
]
const CONTAGEM = '\\d+ métricas? (?:pedem? atenção|ocultas?)'
// Nome de uma seção conhecida, sozinho ou seguido do resumo entre parênteses (partes separadas por vírgula).
const RESUMO = new RegExp(`^(?:${NOMES.join('|')})(?: \\(${CONTAGEM}(?:, ${CONTAGEM})?\\))?$`)

async function abrir(
  page: Page,
  painel: { ir: (rota: string) => Promise<unknown> },
  w: number,
  h: number,
) {
  await page.setViewportSize({ width: w, height: h })
  await painel.ir(ROTA)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[data-testid^="metrica-"][aria-busy="true"]')).toHaveCount(0)
}

const sobraHorizontal = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

for (const [w, h] of [
  [1280, 800],
  [375, 667],
] as const) {
  test.describe(`CA-F8-1 índice com resumo a ${w}x${h}`, () => {
    test(`CA-F8-1 cada link do índice traz o resumo da seção, sem rolagem horizontal e sem axe sério a ${w} px`, async ({
      page,
      painel,
    }) => {
      await abrir(page, painel, w, h)
      const nav = page.getByRole('navigation', { name: 'Ir para' })
      const links = nav.getByRole('link')
      await expect(links.first()).toBeVisible()
      // O resumo espera o "Pede atenção" carregar: aguarda até algum link trazer a contagem.
      await expect(nav.getByRole('link', { name: /\(\d+ métricas? / }).first()).toBeVisible()
      const textos = await links.allTextContents()
      for (const t of textos) expect(t, t).toMatch(RESUMO)
      // Só contagem: nenhuma nota, percentual ou nome de equipe no índice.
      expect(textos.join(' ')).not.toMatch(/nota|%|equipe/i)
      expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
      const r = await rodarAxe(page, { incluir: 'nav[aria-label="Ir para"]' })
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
    })
  })
}

test.describe('CA-F8-2 pares compactos em 2 colunas só a partir de 1280 px', () => {
  const pares = [
    ['O10', 'O7'],
    ['O15', 'O18'],
  ] as const

  test('CA-F8-2 a 1280 px cada par fica lado a lado, sem rolagem horizontal', async ({
    page,
    painel,
  }) => {
    await abrir(page, painel, 1280, 800)
    for (const [a, b] of pares) {
      const ca = await page.getByTestId(`metrica-${a}`).boundingBox()
      const cb = await page.getByTestId(`metrica-${b}`).boundingBox()
      expect(ca && cb, `${a} e ${b} visíveis`).toBeTruthy()
      expect(Math.abs(ca!.y - cb!.y), `${a} e ${b} na mesma linha`).toBeLessThanOrEqual(1)
      expect(cb!.x, `${b} à direita de ${a}`).toBeGreaterThan(ca!.x + ca!.width - 1)
    }
    expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
  })

  for (const w of [1024, 375]) {
    test(`CA-F8-2 a ${w} px cada par empilha (uma coluna), sem rolagem horizontal`, async ({
      page,
      painel,
    }) => {
      await abrir(page, painel, w, w === 375 ? 667 : 800)
      for (const [a, b] of pares) {
        const ca = await page.getByTestId(`metrica-${a}`).boundingBox()
        const cb = await page.getByTestId(`metrica-${b}`).boundingBox()
        expect(ca && cb, `${a} e ${b} visíveis`).toBeTruthy()
        expect(cb!.y, `${b} abaixo de ${a}`).toBeGreaterThanOrEqual(ca!.y + ca!.height - 1)
      }
      expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0)
    })
  }
})

test('CA-F8-3 a fixação do índice não muda: no Operacional o índice rola com a página', async ({
  page,
  painel,
}) => {
  await abrir(page, painel, 1280, 800)
  const nav = page.getByRole('navigation', { name: 'Ir para' })
  expect(await nav.evaluate((e) => getComputedStyle(e).position)).not.toBe('sticky')
})
