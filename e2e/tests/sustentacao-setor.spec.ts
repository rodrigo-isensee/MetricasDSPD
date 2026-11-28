import { test, expect } from '../fixtures/base'

// K-887 (116, K-664 F1): aba Sustentação com Setor escolhido. O mock fictício do Acelerato traz 2 setores
// (Plataformas: SSSC SENIOR e SSSC FLUIG; Sistemas Corporativos: SSSC TOTVS), só do Acelerato.
const idsDe = (page: import('@playwright/test').Page, filtro: string) =>
  page
    .locator(`[data-testid^="${filtro}-opcao-"]`)
    .evaluateAll(
      (es, f) => es.map((e) => e.getAttribute('data-testid')!.replace(`${f}-opcao-`, '')),
      [filtro],
    )

test.describe('K-887 Sustentação com Setor', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('SET-01 o Setor traz só os setores do Acelerato e, escolhido, reduz a lista de equipes', async ({
    page,
    painel,
  }) => {
    await painel.ir('/operacional?cadencia=sustentacao')
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)

    await page.getByTestId('filtro-equipe').click()
    expect((await idsDe(page, 'equipe')).sort()).toEqual([
      'sssc-fluig',
      'sssc-senior',
      'sssc-totvs',
    ])
    await page.keyboard.press('Escape')

    await page.getByTestId('filtro-setor').click()
    expect(await idsDe(page, 'setor')).toEqual(['plataformas', 'sistemas-corporativos'])
    await page.getByTestId('setor-opcao-plataformas').click()
    await page.keyboard.press('Escape')
    expect(new URL(page.url()).searchParams.get('sust_setor')).toBe('plataformas')

    await page.getByTestId('filtro-equipe').click()
    await expect
      .poll(async () => (await idsDe(page, 'equipe')).sort())
      .toEqual(['sssc-fluig', 'sssc-senior'])
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('filtro-prioridade')).toBeVisible()
  })
})
