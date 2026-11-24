import { test, expect, rodarAxe } from '../fixtures/base'
import type { Page } from '@playwright/test'

// Pedido 007: preferências de métricas. Axe a 375 e 1280, nos dois temas; ocultar/desfazer; alerta de métrica oculta.
const CHAVE = 'metricas-dspd:preferencias:v1'
// Complementares do Operacional (O5 a O27 visíveis na visão semanal): o O27 fez 15; ao entrar outro cartão, muda aqui.
const N_COMPL_OPERACIONAL = 15
const TEMAS = ['light', 'dark'] as const
const TELAS = [
  { nome: '1280', width: 1280, height: 800 },
  { nome: '375', width: 375, height: 812 },
] as const

async function preparar(
  page: Page,
  tema: (typeof TEMAS)[number],
  ocultar: Record<string, string[]> = {},
) {
  await page.addInitScript(
    ([t, chave, o]) => {
      localStorage.setItem('metricas-dspd:tema', t === 'dark' ? 'escuro' : 'claro')
      if (Object.keys(o).length)
        localStorage.setItem(
          chave,
          JSON.stringify({
            versao: 1,
            paineis: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ocultar: v }])),
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        )
    },
    [tema, CHAVE, ocultar] as const,
  )
}

const semRolagemHorizontal = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

for (const tela of TELAS) {
  for (const tema of TEMAS) {
    test.describe(`${tela.nome} px, tema ${tema}`, () => {
      test.use({ viewport: { width: tela.width, height: tela.height } })

      test('PREF-01 axe em /preferencias, sem rolagem horizontal', async ({ page }) => {
        await preparar(page, tema)
        await page.goto('/preferencias')
        await expect(
          page.getByRole('heading', { level: 1, name: 'Preferências de métricas' }),
        ).toBeVisible()
        await expect(page.getByTestId('grupo-operacional')).toBeVisible()
        const r = await rodarAxe(page)
        expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
        expect(await semRolagemHorizontal(page)).toBe(true)
      })

      test('PREF-02 axe no painel com métricas ocultas, faixa e popover abertos', async ({
        page,
      }) => {
        await preparar(page, tema, { operacional: ['o9', 'o10'] })
        await page.goto('/operacional?cadencia=semanal')
        await expect(page.getByTestId('faixa-ocultas')).toContainText(
          '2 métricas ocultas: Os três relógios do pedido (O9), Envelhecimento do backlog (O10)',
        )
        await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
        let r = await rodarAxe(page)
        expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
        expect(await semRolagemHorizontal(page)).toBe(true)
        await page.getByRole('button', { name: 'Métricas: 10 de 12' }).click()
        const dlg = page.getByRole('dialog', { name: 'Métricas desta visão' })
        await expect(dlg).toBeVisible()
        r = await rodarAxe(page)
        expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
        expect(await semRolagemHorizontal(page)).toBe(true)
        await page.keyboard.press('Escape')
        await expect(page.getByTestId('botao-metricas')).toBeFocused()
      })

      test('PREF-03 painel com todas as métricas ocultas (estado vazio) passa no axe', async ({
        page,
      }) => {
        await preparar(page, tema)
        await page.goto('/preferencias')
        // Sem sugestão por papel (K-074 F5): o painel todo oculto vem de desmarcar as caixas do Operacional.
        const grupo = page.getByTestId('grupo-operacional')
        // A página mostra o esqueleto até carregar: sem esperar o grupo, `count()` volta 0 e nada é desmarcado.
        await expect(grupo).toBeVisible()
        const caixas = grupo.getByRole('checkbox')
        for (let i = (await caixas.count()) - 1; i >= 0; i--) await caixas.nth(i).uncheck()
        await expect(
          page.getByRole('status').filter({ hasText: 'Salvo neste navegador' }),
        ).toBeVisible()
        await page.goto('/operacional?cadencia=diaria')
        await expect(page.getByTestId('painel-oculto-vazio')).toBeVisible()
        await expect(page.getByTestId('faixa-atencao')).toBeVisible()
        const r = await rodarAxe(page)
        expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
      })
    })
  }
}

test.describe('fluxos', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('PREF-10 perfil aplica na hora, anuncia o salvamento e vale no painel', async ({ page }) => {
    await page.goto('/preferencias')
    await page
      .getByTestId('grupo-operacional')
      .getByRole('checkbox', { name: /Os três relógios do pedido \(O9\)/ })
      .uncheck()
    await expect(
      page.getByRole('status').filter({ hasText: 'Salvo neste navegador' }),
    ).toBeVisible()
    await expect(page.getByTestId('contador-operacional')).toHaveText(
      `11 de 12 do núcleo e ${N_COMPL_OPERACIONAL} de ${N_COMPL_OPERACIONAL} complementares visíveis`,
    )
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('metrica-O3')).toBeVisible()
    await expect(page.getByTestId('metrica-O9')).toHaveCount(0)
    await page.reload()
    await expect(page.getByTestId('metrica-O9')).toHaveCount(0)
  })

  test('PREF-11 (K-446 CA-1 a CA-4) ocultar no cartão, mostrar no marcador e foco, sem aviso Desfazer; nada vai para a URL (o padrão da pessoa é coberto na K-074 F2)', async ({
    page,
  }) => {
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('metrica-O3')).toBeVisible()
    await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
    await expect(page.getByTestId('metrica-O3')).toHaveCount(0)
    await expect(page.getByTestId('anuncio-preferencias')).toHaveText(
      'Tempo de ciclo (O3) oculta. 11 de 12 métricas visíveis. Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.',
    )
    await expect(
      page.getByTestId('marcador-oculta-O3').getByRole('button', { name: /Mostrar O3/ }),
    ).toBeFocused()
    expect(page.url()).not.toContain('ocultar')
    await expect(page.getByTestId('aviso-desfazer')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Desfazer' })).toHaveCount(0)
    await page
      .getByTestId('marcador-oculta-O3')
      .getByRole('button', { name: /Mostrar O3/ })
      .click()
    await expect(page.getByTestId('metrica-O3').getByRole('heading', { level: 3 })).toBeFocused()
    // O Mostrar do marcador devolve o padrão da pessoa ao vazio.
    const perfil = await page.evaluate(
      (c) =>
        JSON.parse(localStorage.getItem(c) ?? '{}') as {
          paineis?: { operacional?: { ocultar?: string[] } }
        },
      CHAVE,
    )
    expect(perfil.paineis?.operacional?.ocultar ?? []).toEqual([])
  })

  test('PREF-17 (K-516) teclado: Tab chega ao "Mostrar métricas da seção", Enter devolve os cartões e o foco vai ao título do primeiro', async ({
    page,
  }) => {
    await page.addInitScript(
      ([chave]) =>
        localStorage.setItem(
          chave as string,
          JSON.stringify({
            versao: 1,
            paineis: { operacional: { ocultar: ['o10', 'o7'] } },
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        ),
      [CHAVE],
    )
    await page.goto('/operacional?cadencia=semanal')
    const botao = page.getByRole('button', { name: 'Mostrar métricas da seção' })
    await expect(botao).toBeVisible()
    // Só o teclado, a partir do título da seção (o h2 aceita foco programático): um Tab alcança o botão da seção vazia.
    await page.getByRole('region', { name: 'Backlog' }).getByRole('heading', { level: 2 }).focus()
    await page.keyboard.press('Tab')
    await expect(botao).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('secao-oculta')).toHaveCount(0)
    await expect(page.getByTestId('metrica-O10').getByRole('heading', { level: 3 })).toBeFocused()
  })

  test('PREF-12 "Copiar link" leva só os filtros, nunca a seleção de métricas', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/operacional?cadencia=semanal')
    await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
    await page.getByRole('button', { name: /Copiar link/ }).click()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(link).toContain('/operacional?cadencia=semanal')
    expect(link.toLowerCase()).not.toContain('ocultar')
  })

  test('PREF-13 alerta de métrica oculta continua em "Pede atenção", com selo e "Mostrar nesta visita"', async ({
    page,
  }) => {
    await page.addInitScript(
      ([chave]) =>
        localStorage.setItem(
          chave as string,
          JSON.stringify({
            versao: 1,
            paineis: { operacional: { ocultar: ['o1', 'o2', 'bloqueados'] } },
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        ),
      [CHAVE],
    )
    await page.goto('/operacional?cadencia=diaria')
    const faixa = page.getByTestId('faixa-atencao')
    await expect(faixa.getByText('métrica oculta').first()).toBeVisible()
    await faixa
      .getByRole('button', { name: /^Mostrar .+ nesta visita$/ })
      .first()
      .click()
    await expect(page.getByTestId('faixa-ocultas')).toBeVisible()
  })

  test('PREF-14 Visão geral sempre completa e avisa que as preferências valem para os painéis', async ({
    page,
  }) => {
    await page.addInitScript(
      ([chave]) =>
        localStorage.setItem(
          chave as string,
          JSON.stringify({
            versao: 1,
            paineis: { operacional: { ocultar: ['o1', 'o2'] } },
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        ),
      [CHAVE],
    )
    await page.goto('/')
    await expect(page.getByTestId('preferencias-valem')).toContainText(
      'As preferências de métricas valem para os painéis',
    )
    await expect(page.getByRole('button', { name: /Ocultar esta métrica/ })).toHaveCount(0)
  })

  test('PREF-15 teclado: popover abre por Enter, caixa marca por Espaço, Esc devolve o foco', async ({
    page,
  }) => {
    await page.goto('/operacional?cadencia=diaria')
    await page.getByTestId('botao-metricas').focus()
    await page.keyboard.press('Enter')
    const dlg = page.getByRole('dialog', { name: 'Métricas desta visão' })
    await expect(dlg).toBeVisible()
    await dlg.getByRole('checkbox').first().focus()
    await page.keyboard.press('Space')
    await expect(page.getByTestId('botao-metricas')).toHaveText(/Métricas: 11 de 12/)
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('botao-metricas')).toBeFocused()
  })

  test('PREF-16 (K-445 U2) Esconder marcadores nas Preferências: o marcador some do painel e a faixa do topo segue contando', async ({
    page,
  }) => {
    await page.goto('/operacional?cadencia=semanal')
    await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
    await expect(page.getByTestId('marcador-oculta-O3')).toBeVisible()

    await page.goto('/preferencias')
    await expect(page.getByRole('radio', { name: 'Mostrar marcadores (padrão)' })).toBeChecked()
    await page.getByRole('radio', { name: 'Esconder marcadores' }).click()
    await expect(page.getByText('Salvo neste navegador')).toBeVisible()

    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('faixa-ocultas')).toContainText(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
    await expect(page.getByTestId('marcador-oculta-O3')).toHaveCount(0)
    await expect(page.getByTestId('metrica-O3')).toHaveCount(0)

    // Persistência: depois de recarregar, a escolha e a contagem continuam.
    await page.reload()
    await expect(page.getByTestId('faixa-ocultas')).toContainText(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
    await expect(page.getByTestId('marcador-oculta-O3')).toHaveCount(0)

    await page.goto('/preferencias')
    await page.getByRole('radio', { name: 'Mostrar marcadores (padrão)' }).click()
    await page.goto('/operacional?cadencia=semanal')
    await expect(page.getByTestId('marcador-oculta-O3')).toBeVisible()
  })
})

test.describe('toque emulado (K-516)', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test('PREF-18 com ponteiro grosseiro, "Mostrar métricas da seção" mede ao menos 44 x 44 px', async ({
    page,
  }) => {
    await page.addInitScript(
      ([chave]) =>
        localStorage.setItem(
          chave as string,
          JSON.stringify({
            versao: 1,
            paineis: { operacional: { ocultar: ['o10', 'o7'] } },
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        ),
      [CHAVE],
    )
    await page.goto('/operacional?cadencia=semanal')
    expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true)
    const caixa = await page
      .getByRole('button', { name: 'Mostrar métricas da seção' })
      .boundingBox()
    expect(caixa?.width).toBeGreaterThanOrEqual(44)
    expect(caixa?.height).toBeGreaterThanOrEqual(44)
  })
})
