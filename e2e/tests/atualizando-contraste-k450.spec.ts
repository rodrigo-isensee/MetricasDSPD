import { test, expect, rodarAxe } from '../fixtures/base'
import type { Page } from '@playwright/test'

// K-450 (UX E2.652 A5, QA E2.637 A1 e E2.58 A2): enquanto um cartão atualiza, o texto mantém o contraste 4,5:1.
// O corpo não esmaece mais (a opacidade 0,8 dava color-contrast sério no axe); a atualização lenta (mais de 150 ms)
// aparece como o selo "Atualizando..." na linha dos selos do cartão e um trilho de 2 px fora do fluxo, sem trocar a
// cor de nenhum texto e sem mudar a altura do cartão (K-497).
//
// A barra dura só até a latência simulada do mock (150 a 400 ms) acabar, menos os 150 ms da demora: de 0 a 250 ms.
// Para o axe medir com a barra de pé, o teste segura a espera da latência (o `setTimeout` do `esperar` do mock, cujo
// callback é a função nativa do Promise) enquanto `__segurar` está ligado, e só a solta depois da medida.
test.use({ viewport: { width: 1280, height: 800 } })

interface Segurador {
  __segurar: boolean
  __segurados: Array<() => void>
}

/**
 * Instala, antes de a página carregar, o segurador das respostas do mock: com `__segurar` ligado, o `setTimeout` nativo
 * da latência simulada (150 a 400 ms) fica retido até o teste soltar (`__segurados`).
 */
async function segurarRespostasDoMock(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Segurador
    w.__segurar = false
    w.__segurados = []
    const original = window.setTimeout.bind(window)
    const nativa = (fn: unknown) =>
      typeof fn === 'function' && /\[native code\]/.test(Function.prototype.toString.call(fn))
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => {
      if (w.__segurar && nativa(fn) && ms !== undefined && ms >= 150 && ms <= 400) {
        w.__segurados.push(() => void original(fn, 0, ...args))
        return 0
      }
      return original(fn, ms, ...args)
    }) as typeof window.setTimeout
  })
}

test.describe('K-497 atualizando: a altura do cartão não muda', () => {
  test.use({ reducedMotion: 'reduce' })

  test('com movimento reduzido, o cartão tem a mesma altura antes e durante a atualização', async ({
    painel,
    page,
  }) => {
    await segurarRespostasDoMock(page)
    await painel.ir('/operacional?cadencia=semanal')
    await painel.esperarPronto()
    const cartao = page.locator('[data-testid^="metrica-"]').first()
    const antes = await cartao.boundingBox()
    await page.evaluate(() => {
      ;(window as unknown as Segurador).__segurar = true
    })
    await painel.filtros.alternar('equipe', ['ERP Protheus'])
    await expect(page.locator('[data-testid^="atualizando-barra-"]').first()).toBeVisible({
      timeout: 5_000,
    })
    expect(
      await page.evaluate(() => (window as unknown as Segurador).__segurados.length),
      'nenhuma resposta do mock foi retida',
    ).toBeGreaterThan(0)
    const durante = await cartao.boundingBox()
    expect(antes).not.toBeNull()
    expect(durante?.height).toBe(antes?.height)
    await page.evaluate(() => {
      const w = window as unknown as Segurador
      w.__segurar = false
      w.__segurados.splice(0).forEach((soltar) => soltar())
    })
  })
})

test.describe('K-516 atualizando a 375 px: o selo não quebra a linha dos selos nem sobe o conteúdo', () => {
  test.use({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })

  test('com muitos selos na linha, nenhum cabeçalho de cartão muda de altura quando o selo Atualizando entra', async ({
    painel,
    page,
  }) => {
    // Defeito conhecido, medido por este teste (K-516): no O3 a 375 px o selo da base ocupa quase a linha toda (309 de
    // 335 px) e o "Atualizando..." (100 px) vai para uma terceira linha, subindo o conteúdo ~30 px na entrada: o salto que
    // o K-497 quis tirar (UX A1 do K-497 pediu este caso). `test.fail` mantém a suíte verde e acusa quando alguém corrigir
    // (o teste passa a "passar sem esperar"): aí tire esta linha. A decisão do desenho (reservar a linha ou levar o selo ao
    // lado do Recolher) é da UX; fica como cartão.
    test.fail(true, 'selo Atualizando quebra a linha dos selos a 375 px (K-516, cartão aberto)')
    await segurarRespostasDoMock(page)
    await painel.ir('/operacional?cadencia=semanal')
    await painel.esperarPronto()
    // Altura de cada cartão e quantos selos ele já tem na linha (fonte, base, janela, origem, calibração...).
    const medir = () =>
      page.evaluate(() =>
        Object.fromEntries(
          [...document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]')].map((c) => [
            c.dataset.testid ?? '',
            {
              // O cabeçalho (título, selos, nota), não o cartão: o chip de filtros do rodapé muda de texto com a equipe marcada.
              altura: c.querySelector('header')?.getBoundingClientRect().height ?? 0,
              selos: c.querySelector('[data-testid^="selos-"]')?.children.length ?? 0,
              linhaDosSelos:
                c.querySelector('[data-testid^="selos-"]')?.getBoundingClientRect().height ?? 0,
            },
          ]),
        ),
      )
    const antes = await medir()
    // O caso só vale se a linha dos selos já tem vários: o cartão mais carregado do painel tem 3 (fonte, base e origem).
    expect(Math.max(...Object.values(antes).map((c) => c.selos))).toBeGreaterThanOrEqual(3)
    await page.evaluate(() => {
      ;(window as unknown as Segurador).__segurar = true
    })
    // Abaixo de 768 px os filtros vivem na folha (FIL-13): abre, marca a equipe e confirma.
    await painel.filtros.abrirFolha.click()
    await page.getByRole('dialog').getByRole('checkbox', { name: 'ERP Protheus' }).click()
    await page.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page.locator('[data-testid^="atualizando-barra-"]').first()).toBeVisible({
      timeout: 5_000,
    })
    expect(
      await page.evaluate(() => (window as unknown as Segurador).__segurados.length),
      'nenhuma resposta do mock foi retida',
    ).toBeGreaterThan(0)
    const comSelo = await page
      .locator('[data-testid^="atualizando-barra-"]')
      .evaluateAll((l) =>
        l.map((e) => e.getAttribute('data-testid')?.replace('atualizando-barra-', '')),
      )
    expect(comSelo.length).toBeGreaterThan(0)
    const durante = await medir()
    for (const codigo of comSelo) {
      const id = `metrica-${codigo}`
      expect(durante[id]?.linhaDosSelos, `linha dos selos de ${id}`).toBe(antes[id]?.linhaDosSelos)
      expect(durante[id]?.altura, `altura do cabeçalho de ${id}`).toBe(antes[id]?.altura)
    }
    await page.evaluate(() => {
      const w = window as unknown as Segurador
      w.__segurar = false
      w.__segurados.splice(0).forEach((soltar) => soltar())
    })
  })
})

test('K-450 atualizando: o axe mede o contraste com a barra visível, sem violação de color-contrast', async ({
  painel,
  page,
}) => {
  await segurarRespostasDoMock(page)
  await painel.ir('/operacional?cadencia=semanal')
  await painel.esperarPronto()
  // Daqui em diante a resposta fica retida: a barra aparece (150 ms) e permanece até o teste soltar.
  await page.evaluate(() => {
    ;(window as unknown as Segurador).__segurar = true
  })
  await painel.filtros.alternar('equipe', ['ERP Protheus'])
  const barra = page.locator('[data-testid^="atualizando-barra-"]').first()
  await expect(barra).toBeVisible({ timeout: 5_000 })
  // K-497 (review A2): a resposta do mock foi de fato segurada; se o mock mudar e nada for retido, falha aqui, com a causa.
  expect(
    await page.evaluate(() => (window as unknown as Segurador).__segurados.length),
    'nenhuma resposta do mock foi retida: o `esperar` do mock deixou de passar o resolve nativo ao setTimeout',
  ).toBeGreaterThan(0)
  // O texto do corpo não está esmaecido.
  await expect(page.locator('[data-testid^="metrica-"] .opacity-80')).toHaveCount(0)
  await expect(barra).toContainText('Atualizando...')
  const axe = await rodarAxe(page, { incluir: '[data-testid^="metrica-"]' })
  // A barra ainda estava de pé depois da medida: o axe mediu durante a atualização.
  await expect(barra).toBeVisible()
  const contraste = [...axe.bloqueantes, ...axe.informativas].filter(
    (v) => v.id === 'color-contrast',
  )
  expect(contraste).toEqual([])
  // Solta a resposta: a atualização termina e a barra sai.
  await page.evaluate(() => {
    const w = window as unknown as Segurador
    w.__segurar = false
    w.__segurados.splice(0).forEach((soltar) => soltar())
  })
  await expect(barra).toBeHidden({ timeout: 5_000 })
})
