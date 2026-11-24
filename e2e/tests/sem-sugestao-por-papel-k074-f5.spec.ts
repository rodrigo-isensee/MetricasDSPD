import { test, expect, rodarAxe } from '../fixtures/base'
import type { Page } from '@playwright/test'

// K-074 F5 (E2.655): sai "Aplicar sugestão do meu papel"; "Restaurar padrão" e "Mostrar todas" pedem confirmação
// que nomeia o que muda e deixam um Desfazer persistente, sem prazo, na própria tela.
// Fatia: docs/ux/110-k074-k075-fatias.md, linha F5, U4. Decisão do desfazer: docs/ux/110-k446-desfazer-e-mostrar.md.
const CHAVE = 'metricas-dspd:preferencias:v1'
const TELAS = [
  { nome: '1280x800', width: 1280, height: 800 },
  { nome: '375x667', width: 375, height: 667 },
] as const

const guardar = (page: Page, paineis: Record<string, string[]>) =>
  page.addInitScript(
    ([c, o]) => {
      if (!localStorage.getItem(c as string))
        localStorage.setItem(
          c as string,
          JSON.stringify({
            versao: 1,
            paineis: Object.fromEntries(
              Object.entries(o as Record<string, string[]>).map(([k, v]) => [k, { ocultar: v }]),
            ),
            atualizadoEm: '2026-10-10T00:00:00.000Z',
          }),
        )
    },
    [CHAVE, paineis] as const,
  )
const padrao = async (page: Page) =>
  JSON.parse((await page.evaluate((c) => localStorage.getItem(c), CHAVE)) ?? '{}')
    .paineis as Record<string, { ocultar: string[] }>
const semRolagemHorizontal = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

for (const tela of TELAS) {
  test.describe(`F5 sem sugestão por papel a ${tela.nome}`, () => {
    test.use({ viewport: { width: tela.width, height: tela.height } })

    test(`F5-U4a (CA da fatia F5, U4) /preferencias não oferece sugestão por papel e começa com tudo visível [${tela.nome}]`, async ({
      page,
    }) => {
      await page.goto('/preferencias')
      await expect(page.getByTestId('grupo-operacional')).toBeVisible()
      await expect(page.getByText(/sugestão do meu papel/i)).toHaveCount(0)
      await expect(page.getByRole('button', { name: /sugestão do papel/i })).toHaveCount(0)
      const caixas = page.getByRole('checkbox')
      const n = await caixas.count()
      expect(n).toBeGreaterThan(0)
      for (let i = 0; i < n; i++) await expect(caixas.nth(i)).toBeChecked()
      await expect(page.getByRole('button', { name: 'Restaurar padrão' })).toBeDisabled()
      const r = await rodarAxe(page)
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
      expect(await semRolagemHorizontal(page)).toBe(true)
    })

    test(`F5-U4b (CA da fatia F5, U4) Restaurar padrão confirma nomeando o que muda; Desfazer persistente, sem prazo, devolve o padrão [${tela.nome}]`, async ({
      page,
    }) => {
      // Há uma espera de 12 s (o Desfazer não tem prazo) e várias confirmações: o limite padrão de 30 s é curto.
      test.setTimeout(60_000)
      await guardar(page, { operacional: ['o9'], tatico: ['t5'] })
      await page.goto('/preferencias')
      await expect(page.getByTestId('grupo-operacional')).toBeVisible()
      await expect(page.getByRole('button', { name: /Desfazer/ })).toHaveCount(0)
      await page.getByRole('button', { name: 'Restaurar padrão' }).click()
      const dlg = page.getByRole('dialog', { name: 'Restaurar o padrão?' })
      await expect(dlg).toContainText(
        'As 2 métricas ocultas (Os três relógios do pedido (O9), Demanda de falha (T5)) voltam a aparecer',
      )
      await expect(dlg).toContainText('desfazer logo depois, sem prazo')
      const r = await rodarAxe(page)
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
      // Cancelar não muda nada.
      await dlg.getByRole('button', { name: 'Cancelar' }).click()
      expect((await padrao(page)).operacional?.ocultar).toEqual(['o9'])
      await page.getByRole('button', { name: 'Restaurar padrão' }).click()
      await dlg.getByRole('button', { name: 'Restaurar', exact: true }).click()
      expect(await padrao(page)).toEqual({})
      const desfazer = page.getByRole('button', {
        name: 'Desfazer: voltar a ocultar Os três relógios do pedido (O9), Demanda de falha (T5)',
      })
      await expect(desfazer).toBeFocused()
      const r2 = await rodarAxe(page)
      expect(r2.bloqueantes, JSON.stringify(r2.bloqueantes)).toEqual([])
      expect(await semRolagemHorizontal(page)).toBe(true)
      // Sem prazo: o botão segue lá depois de uma espera bem maior que os 10 s do aviso antigo.
      await page.waitForTimeout(12_000)
      await expect(desfazer).toBeVisible()
      await desfazer.click()
      expect(await padrao(page)).toEqual({
        operacional: { ocultar: ['o9'] },
        tatico: { ocultar: ['t5'] },
      })
      await expect(page.getByRole('button', { name: /Desfazer/ })).toHaveCount(0)
      await page.reload()
      await expect(page.getByTestId('contador-operacional')).toContainText('11 de 12 do núcleo')
      // Outra mudança depois do Restaurar tira o Desfazer (ele apagaria a mudança).
      await page.getByRole('button', { name: 'Restaurar padrão' }).click()
      await dlg.getByRole('button', { name: 'Restaurar', exact: true }).click()
      await expect(page.getByRole('button', { name: /Desfazer/ })).toBeVisible()
      await page
        .getByTestId('grupo-operacional')
        .getByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ })
        .uncheck()
      await expect(page.getByRole('button', { name: /Desfazer/ })).toHaveCount(0)
      expect((await padrao(page)).operacional?.ocultar).toEqual(['o3'])
    })

    test(`F5-U4c (CA da fatia F5, U4) Mostrar todas confirma nomeando o que muda, não mexe no padrão e tem Desfazer persistente [${tela.nome}]`, async ({
      page,
    }) => {
      // Há uma espera de 12 s (o Desfazer não tem prazo) e várias confirmações: o limite padrão de 30 s é curto.
      test.setTimeout(60_000)
      await guardar(page, { operacional: ['o9', 'o3'] })
      await page.goto('/operacional?cadencia=semanal')
      const faixa = page.getByTestId('faixa-ocultas')
      await expect(faixa).toContainText(
        '2 métricas ocultas: Tempo de ciclo (O3), Os três relógios do pedido (O9)',
      )
      await faixa.getByRole('button', { name: 'Mostrar todas' }).click()
      const dlg = page.getByRole('dialog', { name: 'Mostrar todas as métricas?' })
      await expect(dlg).toContainText(
        'As 2 métricas ocultas (Tempo de ciclo (O3), Os três relógios do pedido (O9)) passam a aparecer nesta visita',
      )
      await expect(dlg).toContainText('Seu padrão salvo não muda')
      const r = await rodarAxe(page)
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
      await dlg.getByRole('button', { name: 'Cancelar' }).click()
      await expect(faixa).toBeVisible()
      await faixa.getByRole('button', { name: 'Mostrar todas' }).click()
      await dlg.getByRole('button', { name: 'Mostrar', exact: true }).click()
      await expect(page.getByTestId('metrica-O9')).toBeVisible()
      expect((await padrao(page)).operacional?.ocultar).toEqual(['o9', 'o3'])
      const desfazer = page.getByRole('button', {
        name: 'Desfazer: voltar a ocultar Tempo de ciclo (O3), Os três relógios do pedido (O9)',
      })
      await expect(desfazer).toBeFocused()
      const r2 = await rodarAxe(page)
      expect(r2.bloqueantes, JSON.stringify(r2.bloqueantes)).toEqual([])
      expect(await semRolagemHorizontal(page)).toBe(true)
      await page.waitForTimeout(12_000)
      await expect(desfazer).toBeVisible()
      await desfazer.click()
      await expect(page.getByTestId('faixa-ocultas')).toContainText('2 métricas ocultas')
      await expect(page.getByTestId('metrica-O9')).toHaveCount(0)
      await expect(page.getByRole('button', { name: /Desfazer/ })).toHaveCount(0)
      // Mostrar todas de novo e depois mudar o recorte por outro caminho: o Desfazer some e não volta.
      await expect(page.getByRole('button', { name: 'Mostrar todas' }).first()).toBeFocused()
      await faixa.getByRole('button', { name: 'Mostrar todas' }).click()
      await dlg.getByRole('button', { name: 'Mostrar', exact: true }).click()
      await expect(page.getByRole('button', { name: /Desfazer/ })).toBeVisible()
      await page.getByRole('button', { name: 'Ocultar esta métrica O3' }).click()
      await expect(page.getByRole('button', { name: /Desfazer/ })).toHaveCount(0)
      expect((await padrao(page)).operacional?.ocultar).toEqual(['o9', 'o3'])
    })

    test(`F5-U4d (CA da fatia F5, U4) Mostrar todas na folha de métricas confirma e o Desfazer fica na folha [${tela.nome}]`, async ({
      page,
    }) => {
      await guardar(page, { operacional: ['o9'] })
      await page.goto('/operacional?cadencia=semanal')
      await page.getByRole('button', { name: 'Métricas: 11 de 12' }).click()
      const folha = page.getByTestId('popover-metricas')
      await folha.getByRole('button', { name: 'Mostrar todas' }).click()
      const dlg = page.getByRole('dialog', { name: 'Mostrar todas as métricas?' })
      await expect(dlg).toContainText(
        'A métrica oculta (Os três relógios do pedido (O9)) passa a aparecer nesta visita',
      )
      await dlg.getByRole('button', { name: 'Mostrar', exact: true }).click()
      const desfazer = folha.getByRole('button', {
        name: 'Desfazer: voltar a ocultar Os três relógios do pedido (O9)',
      })
      await expect(desfazer).toBeFocused()
      const r = await rodarAxe(page)
      expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
      await desfazer.click()
      await expect(page.getByTestId('botao-metricas')).toContainText('Métricas: 11 de 12')
    })
  })
}
