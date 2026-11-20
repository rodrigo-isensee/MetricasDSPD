import { test, expect, rodarAxe } from '../fixtures/base'

// K-177 B-3 (E2.470): axe WCAG 2.2 AA na T14 com projeto oculto, no mock embutido (grupo @mock).
// Dado determinístico do mock: equipe=plataforma-5g e equipe=fluig têm projetos com outros times ocultos (a equipe
// erp-protheus não tem). Obrigações: CA-45 (linha oculta sem total, sem % e sem outros times), K-177 B-1 (aviso na linha).
for (const tela of [
  { nome: '1280', width: 1280, height: 800 },
  { nome: '375', width: 375, height: 812 },
]) {
  test.describe(`T14 com projeto oculto a ${tela.nome} px`, () => {
    test.use({ viewport: { width: tela.width, height: tela.height } })

    for (const equipe of ['plataforma-5g', 'fluig']) {
      test(`K177-AXE ${equipe}: linha oculta anunciada e zero violações crítica ou séria`, async ({
        page,
        painel,
        problemas,
      }) => {
        await painel.ir(`/tatico?equipe=${equipe}`)
        await painel.esperarPronto()
        await page.getByTestId('mais-metricas').locator('summary').click()
        const t14 = page.getByTestId('metrica-T14')
        await expect(t14).toHaveAttribute('data-estado', 'ok')
        await painel.esperarPronto()
        // Há linha oculta: o aviso está na própria linha e nenhuma fração nem % dela aparece.
        const avisos = t14.locator('[data-testid^="t14-fatia-aviso-"]')
        expect(
          await avisos.count(),
          'o mock deve ter projeto oculto para esta equipe',
        ).toBeGreaterThan(0)
        await expect(avisos.first()).toHaveText('(restante do projeto não exibido)')
        const linha = avisos.first().locator('xpath=ancestor::li[1]')
        expect(await linha.innerText()).not.toMatch(/%|\d+ de \d+|sem time informado/i)
        await expect(t14.getByTestId('t14-oculto')).toBeVisible() // recorte misto: o aviso do total fica
        const r = await rodarAxe(page, { incluir: '[data-testid="metrica-T14"]' })
        expect(r.bloqueantes, JSON.stringify(r.bloqueantes)).toEqual([])
        const pagina = await rodarAxe(page)
        expect(pagina.bloqueantes, JSON.stringify(pagina.bloqueantes)).toEqual([])
        expect(problemas).toEqual([])
      })
    }
  })
}
