import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test, expect, rodarAxe } from '../fixtures/base'

// QA do K-668 (121, E1.586, Q1): o AP-PROJETO mostra todos os projetos, sem corte em 10 nem botão "Ver todos" (F1).
// Começou como QA do K-299 (097, E4.39), que cobria o estado cortado; o F1 tirou o corte e a spec segue a regra atual.
// Só mock: a rota GET /api/apontamento devolve a fixture com 13 projetos fictícios (três a mais que o antigo corte de 10).
const ABA = '/operacional/apontamento'
const PACOTE = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as { base: { distribuicao: { porProjeto: Record<string, unknown>[] } } }

function com13() {
  const r = structuredClone(PACOTE.base)
  const modelo = r.distribuicao.porProjeto[0]!
  r.distribuicao.porProjeto = Array.from({ length: 13 }, (_, i) => ({
    ...modelo,
    id: `p${i}`,
    rotulo: `Iniciativa fictícia ${i + 1}`,
    segundos: (14 - i) * 36000,
  }))
  return r
}

const REGIAO = 'Todos os projetos, com rolagem'

for (const tema of ['claro', 'escuro'] as const) {
  test(`AP-PROJETO com 13 projetos, tema ${tema}: todos na região, sem corte e axe`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: tema === 'escuro' ? 'dark' : 'light' })
    await page.addInitScript((t) => localStorage.setItem('metricas-dspd:tema', t), tema)
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.route(/\/api\/apontamento\?/, (route) =>
      route.fulfill({ contentType: 'application/json', body: JSON.stringify(com13()) }),
    )
    await page.goto(ABA)
    await expect(page.getByTestId('periodo-dos-dados')).toBeVisible()
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      tema === 'escuro' ? 'dark' : 'light',
    )
    const cartao = page.getByTestId('metrica-AP-PROJETO')
    await cartao.scrollIntoViewIfNeeded()
    const regiao = cartao.getByRole('region', { name: REGIAO })
    await expect(regiao).toBeVisible()
    await regiao.focus()
    await expect(regiao).toBeFocused()
    for (let i = 1; i <= 13; i++) {
      await expect(regiao).toContainText(`Iniciativa fictícia ${i}`)
    }
    await expect(cartao.getByText(/Mostrando os 10/)).toHaveCount(0)
    await expect(cartao.getByRole('button', { name: /Ver todos/ })).toHaveCount(0)
    await expect(cartao.getByRole('button', { name: /Ver só os 10/ })).toHaveCount(0)
    const noCartao = await rodarAxe(page, { incluir: '[data-testid="metrica-AP-PROJETO"]' })
    expect(noCartao.bloqueantes, JSON.stringify(noCartao.bloqueantes)).toEqual([])
    const pagina = await rodarAxe(page)
    expect(pagina.bloqueantes, JSON.stringify(pagina.bloqueantes)).toEqual([])
  })
}
