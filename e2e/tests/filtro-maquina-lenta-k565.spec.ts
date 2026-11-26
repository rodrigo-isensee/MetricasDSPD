import type { Page } from '@playwright/test'
import { test, expect } from '../fixtures/base'
import { PainelPage } from '../pages/PainelPage'

/**
 * QA do K-565/K-566 (pedido 113): a escolha de filtro não se perde quando a URL nova chega mais de 3 s
 * depois (relógio falso + CPU 6x mais lenta). Obrigações: segunda escolha vence; Voltar/Avançar; props
 * atrasadas (busca anterior) são descartadas.
 */
test.use({ viewport: { width: 1280, height: 800 } })

const params = (url: string): string =>
  [...new URL(url).searchParams.entries()]
    .map(([k, v]) => k + '=' + v.split(',').sort().join(','))
    .sort()
    .join('&')

async function abrir(page: Page): Promise<void> {
  await page.clock.install()
  await page.goto('/operacional?cadencia=diaria')
  await new PainelPage(page).esperarPronto()
  await page.clock.resume()
}
async function lento(page: Page, taxa: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: taxa })
}
async function passar5s(page: Page): Promise<void> {
  await page.clock.fastForward(5000)
}

test('K565-01 relógio +5 s entre duas escolhas de filtros diferentes (CPU 6x): as duas ficam', async ({
  page,
}) => {
  test.slow()
  await abrir(page)
  await lento(page, 6)
  await page.getByTestId('filtro-equipe').click()
  await page.getByTestId('equipe-opcao-fluig').click()
  await passar5s(page)
  await page.keyboard.press('Escape')
  await passar5s(page)
  await page.getByTestId('filtro-tipo').click()
  await page.getByTestId('tipo-opcao-melhoria').click()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig&tipo=melhoria')
})

test('K565-02 segunda escolha vence: marcar fluig, +5 s, marcar dados e desmarcar fluig (CPU 6x)', async ({
  page,
}) => {
  test.slow()
  await abrir(page)
  await lento(page, 6)
  await page.getByTestId('filtro-equipe').click()
  await page.getByTestId('equipe-opcao-fluig').click()
  await passar5s(page)
  await page.getByTestId('equipe-opcao-dados').click()
  await passar5s(page)
  await page.getByTestId('equipe-opcao-fluig').click()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=dados')
  await expect(page.getByTestId('equipe-opcao-dados')).toBeChecked()
  await expect(page.getByTestId('equipe-opcao-fluig')).not.toBeChecked()
})

test('K565-03 período: duas escolhas seguidas, a segunda vence, com +5 s e CPU 6x', async ({
  page,
}) => {
  test.slow()
  await abrir(page)
  await lento(page, 6)
  await page.getByTestId('filtro-periodo').click()
  await page.getByRole('radio', { name: 'Últimas 4 semanas' }).click()
  await passar5s(page)
  await page.getByRole('radio', { name: 'Últimos 6 meses' }).click()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&periodo=6m')
})

test('K565-04 Voltar e Avançar com +5 s: a próxima ação parte da URL do Voltar', async ({
  page,
}) => {
  test.slow()
  await abrir(page)
  await lento(page, 6)
  await page.getByTestId('filtro-equipe').click()
  await page.getByTestId('equipe-opcao-fluig').click()
  await page.keyboard.press('Escape')
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig')
  await page.getByTestId('filtro-tipo').click()
  await page.getByTestId('tipo-opcao-melhoria').click()
  await page.keyboard.press('Escape')
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig&tipo=melhoria')
  await page.goBack()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig')
  // a interface renderizou a URL do Voltar: o botão Tipo já não mostra seleção
  await expect(page.getByTestId('filtro-tipo')).not.toHaveAttribute(
    'aria-label',
    /selecionad|Melhoria/,
    {
      timeout: 60_000,
    },
  )
  // a ação depois do Voltar parte de equipe=fluig (e não da URL com tipo)
  await page.getByTestId('filtro-periodo').click()
  await page.getByRole('radio', { name: 'Últimas 4 semanas' }).click()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig&periodo=4s')
  await page.goBack()
  await page.goForward()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=fluig&periodo=4s')
})

test('K565-05 URL atrasada (busca anterior) não desfaz o clique: marcar e desmarcar a mesma equipe, +5 s', async ({
  page,
}) => {
  test.slow()
  await abrir(page)
  await lento(page, 6)
  await page.getByTestId('filtro-equipe').click()
  await page.getByTestId('equipe-opcao-fluig').click()
  await page.getByTestId('equipe-opcao-fluig').click()
  await passar5s(page)
  await page.getByTestId('equipe-opcao-senior').click()
  await passar5s(page)
  await expect
    .poll(() => params(page.url()), { timeout: 60_000 })
    .toBe('cadencia=diaria&equipe=senior')
  await expect(page.getByTestId('equipe-opcao-senior')).toBeChecked()
  await expect(page.getByTestId('equipe-opcao-fluig')).not.toBeChecked()
})
