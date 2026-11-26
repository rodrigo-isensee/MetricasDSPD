import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { test, expect } from '../fixtures/base'

// Pedido 113, E18.101 (K-625): grade de cartões sem espaço em branco. Apontamento, "Onde o esforço foi gasto":
// o cartão Horas por subgrupo com tabela longa ocupa a largura toda e a tabela rola por dentro. Só mock da rota.
const PACOTE = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../fixtures/apontamento-respostas.json', import.meta.url)),
    'utf8',
  ),
) as {
  base: {
    distribuicao: { porSubgrupo: Record<string, unknown>[] }
    capacidade: { porPessoa: { pessoaRef: string; realizadoSegundos: number }[] }
  }
}

async function abrir(page: Page, linhas: number) {
  const r = structuredClone(PACOTE.base)
  const modelo = r.distribuicao.porSubgrupo[0]!
  r.distribuicao.porSubgrupo = Array.from({ length: linhas }, (_, i) => ({
    ...modelo,
    id: `s${i}`,
    rotulo: `Subgrupo ${String(i).padStart(2, '0')}`,
  }))
  // Capacidade por pessoa, a mesma tela, outra seção: a tabela também passa de 10 linhas.
  const pessoas = r.capacidade.porPessoa
  r.capacidade.porPessoa = Array.from({ length: linhas }, (_, i) => pessoas[i % pessoas.length]!)
  await page.route(/\/api\/apontamento\?/, (route) =>
    route.fulfill({ contentType: 'application/json', body: JSON.stringify(r) }),
  )
  await page.goto('/operacional/apontamento')
  await expect(page.getByRole('heading', { level: 1, name: 'Apontamento' })).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
}

/** Largura em branco ao lado do cartão, na faixa vertical dele, em fração da largura da grade (0 = a linha toda ocupada). */
const brancoAoLado = (page: Page, codigos: string[], alvo: string) =>
  page.evaluate(
    ([lista, a]) => {
      const caixa = (c: string) =>
        document.querySelector(`[data-testid="metrica-${c}"]`)!.getBoundingClientRect()
      const grade = document
        .querySelector(`[data-testid="metrica-${a}"]`)!
        .parentElement!.getBoundingClientRect()
      const eu = caixa(a!)
      const faixa = lista!.map(caixa).filter((b) => b.top < eu.bottom - 1 && b.bottom > eu.top + 1)
      const esq = Math.min(...faixa.map((b) => b.left))
      const dir = Math.max(...faixa.map((b) => b.right))
      return (grade.width - (dir - esq)) / grade.width
    },
    [codigos, alvo] as const,
  )

const caixa = (page: Page, codigo: string) =>
  page.getByTestId(`metrica-${codigo}`).evaluate((e) => {
    const b = e.getBoundingClientRect()
    return { esq: b.left, dir: b.right, topo: b.top, base: b.bottom }
  })

for (const w of [375, 1280]) {
  test.describe(`RESP K-625 grade sem vazios em ${w} px`, () => {
    test.use({ viewport: { width: w, height: 900 } })

    test('tabela longa: cartão em largura toda, abaixo do vizinho, sem buraco e sem rolagem da página', async ({
      page,
    }) => {
      await abrir(page, 11)
      const tipo = await caixa(page, 'AP-TIPO')
      const sub = await caixa(page, 'AP-SUBGRUPO')
      const secao = await page
        .locator('#secao-distribuicao')
        .evaluate((e) => e.getBoundingClientRect().width)
      // o cartão alto ocupa a largura da grade e o vizinho dele também: nenhum fica com vaga em branco ao lado
      expect(sub.topo).toBeGreaterThanOrEqual(tipo.base - 1)
      expect(tipo.dir - tipo.esq).toBeGreaterThanOrEqual(secao - 2)
      expect(sub.dir - sub.esq).toBeGreaterThanOrEqual(secao - 2)
      const regiao = page
        .getByTestId('metrica-AP-SUBGRUPO')
        .getByRole('region', { name: /role para os lados e para baixo/ })
      await expect(regiao).toHaveAttribute('tabindex', '0')
      const rola = await regiao.evaluate((e) => e.scrollHeight > e.clientHeight)
      expect(rola).toBe(true)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(0)
    })

    test('nenhum cartão fica com mais de 1/3 da largura da linha em branco ao lado (Apontamento: subgrupo e capacidade)', async ({
      page,
    }) => {
      await abrir(page, 11)
      const pares = [
        ['AP-TIPO', 'AP-SUBGRUPO'],
        ['AP-CAPACIDADE-MENSAL', 'AP-CAPACIDADE-PESSOA'],
      ]
      for (const par of pares) {
        for (const codigo of par) {
          expect(await brancoAoLado(page, par, codigo), `${codigo} a ${w} px`).toBeLessThanOrEqual(
            1 / 3,
          )
        }
      }
    })

    test('tabela curta: o cartão não é forçado à largura toda', async ({ page }) => {
      await abrir(page, 3)
      const secao = await page
        .locator('#secao-distribuicao')
        .evaluate((e) => e.getBoundingClientRect().width)
      const sub = await caixa(page, 'AP-SUBGRUPO')
      if (w >= 1024) expect(sub.dir - sub.esq).toBeLessThan(secao * 0.6)
      await expect(page.getByTestId('metrica-AP-SUBGRUPO')).not.toHaveAttribute('data-largo')
    })
  })
}

// Segunda volta (E18.150): grade solta do topo do Operacional (SecaoPainel sem título) e meias colunas
// `lg:col-span-12 xl:col-span-6` (Backlog), com a grade de um cartão só e a linha ímpar (E18.198): nenhum cartão
// fica com a vaga ao lado em branco a 1280 px.
test.describe('RESP K-625 Operacional sem vazios a 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 900 } })
  for (const cadencia of ['diaria', 'semanal']) {
    test(`/operacional?cadencia=${cadencia}: nenhum cartão com mais de 1/3 da linha em branco ao lado`, async ({
      page,
    }) => {
      await page.goto(`/operacional?cadencia=${cadencia}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
      const piores = await page.evaluate(() => {
        const cartoes = Array.from(
          document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]'),
        )
        // inclui a grade com um cartão só (O4 em Fluxo) e a linha ímpar: a meia coluna sozinha ocupa a linha toda
        const diretos = cartoes.filter((c) => c.parentElement?.classList.contains('grid'))
        return diretos
          .map((c) => {
            const b = c.getBoundingClientRect()
            const grade = c.parentElement!.getBoundingClientRect()
            const faixa = diretos.filter((o) => {
              const ob = o.getBoundingClientRect()
              return (
                o.parentElement === c.parentElement &&
                ob.top < b.bottom - 1 &&
                ob.bottom > b.top + 1
              )
            })
            const esq = Math.min(...faixa.map((o) => o.getBoundingClientRect().left))
            const dir = Math.max(...faixa.map((o) => o.getBoundingClientRect().right))
            return { id: c.dataset.testid, branco: (grade.width - (dir - esq)) / grade.width }
          })
          .filter((x) => x.branco > 1 / 3)
      })
      expect(piores).toEqual([])
    })
  }
})
