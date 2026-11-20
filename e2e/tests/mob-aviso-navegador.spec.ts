import { test, expect } from '../fixtures/base'

// F9c do K-074 (MOB-CA-26): aviso de navegador sem suporte a color-mix(), escrito em web/index.html
// com @supports, fora do Tailwind e do React.
const CONDICAO = 'color-mix(in srgb, red, blue)'

test('MOB-CA-26: com suporte a color-mix() o aviso não aparece @movel', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByTestId('aviso-navegador')).toBeHidden()
})

test('MOB-CA-26: sem suporte a color-mix() o aviso aparece, com texto claro e antes do app @movel', async ({
  page,
}) => {
  // Simula o navegador antigo: troca a condição do @supports por uma função que nenhum navegador conhece.
  await page.route(
    (url) => url.pathname === '/',
    async (route) => {
      const resposta = await route.fetch()
      const html = (await resposta.text()).replace(CONDICAO, 'color-mix-inexistente(red)')
      expect(html).not.toContain(CONDICAO)
      await route.fulfill({ response: resposta, body: html })
    },
  )
  await page.goto('/')
  // não depende do role=alert (não é anunciado de forma confiável quando o bloco já nasce no HTML)
  const aviso = page.getByTestId('aviso-navegador')
  await expect(aviso).toBeVisible()
  await expect(aviso).toContainText('iOS 16.4')
  await expect(aviso).toContainText('o Chrome, o Edge ou o Firefox')
  // só o aviso: o app fica escondido
  await expect(page.locator('#root')).toBeHidden()
  // o aviso vem antes do app no documento
  const antes = await page.evaluate(
    () =>
      !!(
        document
          .getElementById('aviso-navegador')!
          .compareDocumentPosition(document.getElementById('root')!) &
        Node.DOCUMENT_POSITION_FOLLOWING
      ),
  )
  expect(antes).toBe(true)
})
