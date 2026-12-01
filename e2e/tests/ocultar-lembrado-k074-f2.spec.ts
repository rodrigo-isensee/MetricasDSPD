import { test, expect } from '../fixtures/base'

// K-074 F2 (E2.587): o "Ocultar" do painel fica lembrado no padrão da pessoa (neste navegador) até ela mandar
// mostrar; a métrica some sem marca e a faixa do topo conta e deixa mostrar. Fatia: docs/ux/110-k074-k075-fatias.md, linha F2, U1.
const CHAVE = 'metricas-dspd:preferencias:v1'
const TELAS = [
  { nome: '1280x800', width: 1280, height: 800 },
  { nome: '375x667', width: 375, height: 667 },
] as const

for (const tela of TELAS) {
  test.describe(`F2 ocultar lembrado a ${tela.nome}`, () => {
    test.use({ viewport: { width: tela.width, height: tela.height } })

    test(`F2-U1 (CA da fatia F2, U1) oculta sem deixar marca, recarrega e continua oculta, e a faixa do topo conta e deixa mostrar [${tela.nome}]`, async ({
      page,
    }) => {
      await page.goto('/operacional?cadencia=semanal')
      await expect(page.getByTestId('metrica-O3')).toBeVisible()
      await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
      await expect(page.getByTestId('metrica-O3')).toHaveCount(0)
      await expect(page.getByTestId('marcador-oculta-O3')).toHaveCount(0)
      await expect(page.getByTestId('faixa-ocultas')).toContainText(
        '1 métrica oculta por você: Tempo de ciclo (O3)',
      )
      expect(
        JSON.parse((await page.evaluate((c) => localStorage.getItem(c), CHAVE)) ?? '{}').paineis,
      ).toEqual({ operacional: { ocultar: ['o3'] } })

      await page.reload()
      await expect(page.getByTestId('faixa-ocultas')).toContainText(
        '1 métrica oculta por você: Tempo de ciclo (O3)',
      )
      await expect(page.getByTestId('metrica-O3')).toHaveCount(0)
      await expect(page.getByTestId('marcador-oculta-O3')).toHaveCount(0)

      await page.getByRole('button', { name: 'Mostrar todas' }).click()
      await page
        .getByRole('dialog', { name: 'Mostrar todas as métricas?' })
        .getByRole('button', { name: 'Mostrar', exact: true })
        .click()
      await expect(page.getByTestId('metrica-O3')).toBeVisible()
      await expect(page.getByTestId('faixa-ocultas')).toHaveCount(0)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true)
    })
  })
}

// A2 do QA da F2: perda e promoção provadas no navegador, com recarga.
test.describe('F2 padrão da pessoa: sem perda e sem promoção', () => {
  const guardar = (page: import('@playwright/test').Page, ocultar: string[]) =>
    page.addInitScript(
      ([c, o]) => {
        if (!localStorage.getItem(c as string))
          localStorage.setItem(
            c as string,
            JSON.stringify({
              versao: 1,
              paineis: { operacional: { ocultar: o } },
              atualizadoEm: '2026-10-10T00:00:00.000Z',
            }),
          )
      },
      [CHAVE, ocultar],
    )
  const padrao = async (page: import('@playwright/test').Page) =>
    JSON.parse((await page.evaluate((c) => localStorage.getItem(c), CHAVE)) ?? '{}').paineis
      ?.operacional?.ocultar as string[]

  test('F2-A1 (perda) Mostrar todas na visita e ocultar O3 não apaga do padrão o O5 oculto antes; a recarga volta com os dois ocultos', async ({
    page,
  }) => {
    await guardar(page, ['o5'])
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('faixa-ocultas')).toContainText(
      '1 métrica oculta por você: Eficiência de fluxo (O5)',
    )
    // F5: "Mostrar todas" pede confirmação que nomeia o que muda; a faixa só some depois do "Mostrar".
    await page.getByRole('button', { name: 'Mostrar todas' }).click()
    await page
      .getByRole('dialog', { name: 'Mostrar todas as métricas?' })
      .getByRole('button', { name: 'Mostrar', exact: true })
      .click()
    await expect(page.getByTestId('faixa-ocultas')).toHaveCount(0)
    await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
    expect(await padrao(page)).toEqual(['o5', 'o3'])
    await page.reload()
    await expect(page.getByTestId('faixa-ocultas')).toContainText(
      '2 métricas ocultas por você: Tempo de ciclo (O3), Eficiência de fluxo (O5)',
    )
    await expect(page.getByTestId('metrica-O3')).toHaveCount(0)
  })

  test('F2-A2 (promoção) esconder O9 só na visita e ocultar O3 não promove o O9 ao padrão; a recarga mostra o O9', async ({
    page,
  }) => {
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('metrica-O9')).toBeVisible()
    await page.getByRole('button', { name: /Métricas:/ }).click()
    await page.getByRole('checkbox', { name: /O9/ }).uncheck()
    await expect(page.getByTestId('metrica-O9')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
    expect(await padrao(page)).toEqual(['o3'])
    await page.reload()
    await expect(page.getByTestId('faixa-ocultas')).toContainText(
      '1 métrica oculta por você: Tempo de ciclo (O3)',
    )
    await expect(page.getByTestId('metrica-O3')).toHaveCount(0)
    await expect(page.getByTestId('metrica-O9')).toBeVisible()
  })
})
