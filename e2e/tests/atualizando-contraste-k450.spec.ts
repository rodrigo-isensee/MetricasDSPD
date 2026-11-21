import { test, expect, rodarAxe } from '../fixtures/base'

// K-450 (UX E2.652 A5, QA E2.637 A1 e E2.58 A2): enquanto um cartão atualiza, o texto mantém o contraste 4,5:1.
// O corpo não esmaece mais (a opacidade 0,8 dava color-contrast sério no axe); a atualização lenta (mais de 150 ms)
// aparece numa barra fina no topo do corpo, sem trocar a cor de nenhum texto.
//
// A barra dura só até a latência simulada do mock (150 a 400 ms) acabar, menos os 150 ms da demora: de 0 a 250 ms.
// Para o axe medir com a barra de pé, o teste segura a espera da latência (o `setTimeout` do `esperar` do mock, cujo
// callback é a função nativa do Promise) enquanto `__segurar` está ligado, e só a solta depois da medida.
test.use({ viewport: { width: 1280, height: 800 } })

interface Segurador {
  __segurar: boolean
  __segurados: Array<() => void>
}

test('K-450 atualizando: o axe mede o contraste com a barra visível, sem violação de color-contrast', async ({
  painel,
  page,
}) => {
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
  await painel.ir('/operacional?cadencia=semanal')
  await painel.esperarPronto()
  // Daqui em diante a resposta fica retida: a barra aparece (150 ms) e permanece até o teste soltar.
  await page.evaluate(() => {
    ;(window as unknown as Segurador).__segurar = true
  })
  await painel.filtros.alternar('equipe', ['ERP Protheus'])
  const barra = page.locator('[data-testid^="atualizando-barra-"]').first()
  await expect(barra).toBeVisible({ timeout: 5_000 })
  // O texto do corpo não está esmaecido.
  await expect(page.locator('[data-testid^="metrica-"] .opacity-80')).toHaveCount(0)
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
