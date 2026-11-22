import { test, expect, rodarAxe } from '../fixtures/base'
import type { Page } from '@playwright/test'
import type { FiltroId } from '../pages/BarraFiltros'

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

// K-537 (UX K-536, revisto na E1.237): o selo "Atualizando..." flutua sobre a borda superior do cartão, fora do fluxo e sem
// vaga; o cabeçalho não muda de altura antes, durante e depois dele (0 px). 320 px e zoom 200% (viewport de 640 px a 2x, i.e. 320 CSS px) são definidos aqui:
// o conjunto pode quebrar linha, mas a altura é a mesma com e sem o selo.
const LARGURAS = [
  { nome: '320 px', largura: 320 },
  { nome: '375 px', largura: 375 },
  { nome: '768 px', largura: 768 },
  { nome: '1280 px', largura: 1280 },
  { nome: 'zoom 200% (640 px a 2x = 320 px de layout)', largura: 320, zoom: true },
]

/** Interseção do selo flutuante com o código, o título e os botões do cabeçalho do cartão. */
function seloCobreCabecalho(page: Page, codigo: string) {
  return page.evaluate((c) => {
    const cartao = document.querySelector<HTMLElement>(`[data-testid="metrica-${c}"]`)
    const selo = cartao?.querySelector<HTMLElement>(`[data-testid="atualizando-barra-${c}"]`)
    if (!cartao || !selo) return true
    const r = selo.getBoundingClientRect()
    const alvos = [...cartao.querySelectorAll<HTMLElement>('header span, header h3, header button')]
    return alvos.some((a) => {
      if (a === selo) return false
      const b = a.getBoundingClientRect()
      return (
        b.width > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top
      )
    })
  }, codigo)
}

for (const { nome, largura, zoom } of LARGURAS) {
  test.describe(`K-537 atualizando a ${nome}: o cabeçalho do cartão não muda de altura`, () => {
    test.use({ viewport: { width: largura, height: 812 }, reducedMotion: 'reduce' })

    test('altura do cabeçalho igual antes, durante e depois do selo Atualizando', async ({
      painel,
      page,
    }) => {
      await segurarRespostasDoMock(page)
      await painel.ir('/operacional?cadencia=semanal')
      await painel.esperarPronto()
      if (zoom) {
        // Zoom 200%: o CSS `zoom` do documento dobra o tamanho e o layout reflui como em uma janela de metade da largura.
        await page.evaluate(() => {
          document.documentElement.style.zoom = '2'
        })
      }
      // Altura de cada cabeçalho (título, selos, nota), não do cartão: o chip de filtros do rodapé muda de texto com a equipe marcada.
      const medir = () =>
        page.evaluate(() =>
          Object.fromEntries(
            [...document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]')].map((c) => [
              c.dataset.testid ?? '',
              {
                cabecalho: c.querySelector('header')?.getBoundingClientRect().height ?? 0,
                // A linha do título e das ações é a que abriga o selo; não depende do texto da base, que muda com os dados.
                linhaDoTitulo: c.querySelector('header > div')?.getBoundingClientRect().height ?? 0,
              },
            ]),
          ),
        )
      const antes = await medir()
      await page.evaluate(() => {
        ;(window as unknown as Segurador).__segurar = true
      })
      if (largura < 768) {
        // Abaixo de 768 px os filtros vivem na folha (FIL-13): abre, marca a equipe e confirma.
        await painel.filtros.abrirFolha.click()
        await page.getByRole('dialog').getByRole('checkbox', { name: 'ERP Protheus' }).click()
        await page.getByRole('button', { name: 'Ver resultados' }).click()
      } else {
        await painel.filtros.alternar('equipe', ['ERP Protheus'])
      }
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
        expect(durante[id]?.cabecalho, `altura do cabeçalho de ${id} durante o selo`).toBe(
          antes[id]?.cabecalho,
        )
        // O selo na borda não cobre o código, o título nem o Recolher (UX A4).
        expect(
          await seloCobreCabecalho(page, codigo ?? ''),
          `selo cobre o cabeçalho de ${id}`,
        ).toBe(false)
        // CA-3: o selo fica em uma linha só (altura de uma linha de text-xs com borda, 22 px; 22 * zoom no caso do zoom).
        const alturaSelo = await page
          .getByTestId(`atualizando-barra-${codigo}`)
          .evaluate((e) => e.getBoundingClientRect().height)
        expect(alturaSelo, `altura do selo de ${id}`).toBeLessThanOrEqual(zoom ? 44.5 : 22.5)
      }
      await page.evaluate(() => {
        const w = window as unknown as Segurador
        w.__segurar = false
        w.__segurados.splice(0).forEach((soltar) => soltar())
      })
      await expect(page.locator('[data-testid^="atualizando-barra-"]')).toHaveCount(0, {
        timeout: 5_000,
      })
      const depois = await medir()
      for (const codigo of comSelo) {
        const id = `metrica-${codigo}`
        // Depois, o filtro já trocou os dados e o texto da base pode quebrar de outro jeito: o cabeçalho inteiro não serve de
        // referência, a linha do título (onde o selo mora) sim (CA-2).
        expect(depois[id]?.linhaDoTitulo, `linha do título de ${id} depois do selo`).toBe(
          durante[id]?.linhaDoTitulo,
        )
      }
    })
  })
}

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

// K-537 (QA E1.230, bug K537-1): sem a vaga, o cabeçalho tem a mesma altura com e sem o selo nos cartões que a medida do QA
// listou: 9 a 1280 px (O10, O7, O15, O18, O1 no operacional; T1, T2, T4, T5 no tático) e 1 por painel a 375 e 320 px.
// `minimo`: quantos dos cartões listados precisam mostrar o selo com o filtro de equipe (o O1 não reage a ele).
// Estratégico e sustentação: sem equipe/sem lista, usam o primeiro item do filtro `filtro`.
const PAINEIS: Array<{
  rota: string
  cartoes: string[]
  minimo: number
  filtro: FiltroId
}> = [
  {
    rota: '/operacional?cadencia=semanal',
    cartoes: ['O10', 'O7', 'O15', 'O18', 'O1'],
    minimo: 4,
    filtro: 'equipe',
  },
  { rota: '/tatico', cartoes: ['T1', 'T2', 'T4', 'T5'], minimo: 4, filtro: 'equipe' },
  { rota: '/estrategico', cartoes: [], minimo: 0, filtro: 'sistema' },
  { rota: '/operacional?cadencia=sustentacao', cartoes: [], minimo: 0, filtro: 'equipe' },
]
const CASOS_PAINEL = [
  { largura: 1280, exige: true },
  { largura: 375, exige: false },
  { largura: 320, exige: false },
]

for (const { largura, exige } of CASOS_PAINEL) {
  for (const { rota, cartoes, minimo, filtro } of PAINEIS) {
    test.describe(`K-537 sem vaga a ${largura} px em ${rota}`, () => {
      test.use({ viewport: { width: largura, height: 812 }, reducedMotion: 'reduce' })

      test('o selo flutua e o cabeçalho mantém a altura de antes', async ({ painel, page }) => {
        await segurarRespostasDoMock(page)
        await painel.ir(rota)
        await painel.esperarPronto()
        const medir = () =>
          page.evaluate(() =>
            Object.fromEntries(
              [...document.querySelectorAll<HTMLElement>('[data-testid^="metrica-"]')].map((c) => [
                c.dataset.testid ?? '',
                c.querySelector('header')?.getBoundingClientRect().height ?? 0,
              ]),
            ),
          )
        const antes = await medir()
        await page.evaluate(() => {
          ;(window as unknown as Segurador).__segurar = true
        })
        if (largura < 768) {
          await painel.filtros.abrirFolha.click()
          const caixa = page.getByRole('dialog').getByRole('checkbox')
          await (
            minimo
              ? page.getByRole('dialog').getByRole('checkbox', { name: 'ERP Protheus' })
              : caixa.first()
          ).click()
          await page.getByRole('button', { name: 'Ver resultados' }).click()
        } else if (minimo) {
          await painel.filtros.alternar(filtro, ['ERP Protheus'])
        } else {
          await painel.filtros.botao(filtro).click()
          await page.getByRole('checkbox').first().click()
          await page.keyboard.press('Escape')
        }
        await expect(page.locator('[data-testid^="atualizando-barra-"]').first()).toBeVisible({
          timeout: 5_000,
        })
        const comSelo = await page
          .locator('[data-testid^="atualizando-barra-"]')
          .evaluateAll((l) =>
            l.map((e) => e.getAttribute('data-testid')?.replace('atualizando-barra-', '') ?? ''),
          )
        if (exige) {
          const presentes = cartoes.filter((c) => comSelo.includes(c))
          expect(
            presentes.length,
            `cartões listados com selo: ${presentes.join(', ')}`,
          ).toBeGreaterThanOrEqual(minimo)
        }
        const durante = await medir()
        for (const c of comSelo) {
          const id = `metrica-${c}`
          expect(durante[id], `cabeçalho de ${id} com o selo`).toBe(antes[id])
          expect(await seloCobreCabecalho(page, c), `selo cobre o cabeçalho de ${id}`).toBe(false)
          const pos = await page.evaluate((cod) => {
            const cartao = document.querySelector<HTMLElement>(`[data-testid="metrica-${cod}"]`)
            const selo = document.querySelector<HTMLElement>(
              `[data-testid="atualizando-barra-${cod}"]`,
            )
            if (!cartao || !selo) return null
            const a = cartao.getBoundingClientRect()
            const b = selo.getBoundingClientRect()
            return {
              centro: b.top + b.height / 2 - a.top,
              dentro: b.right <= a.right && b.left >= a.left,
            }
          }, c)
          // O centro do selo fica na borda superior do cartão e o selo inteiro cabe na largura dele.
          expect(Math.abs(pos?.centro ?? 99), `selo de ${id} na borda`).toBeLessThanOrEqual(1)
          expect(pos?.dentro, `selo de ${id} dentro da largura`).toBe(true)
        }
        await page.evaluate(() => {
          const w = window as unknown as Segurador
          w.__segurar = false
          w.__segurados.splice(0).forEach((soltar) => soltar())
        })
      })
    })
  }
}
