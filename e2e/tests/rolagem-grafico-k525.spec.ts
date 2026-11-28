import { AxeBuilder } from '@axe-core/playwright'
import { test, expect } from '../fixtures/base'
import type { Page } from '@playwright/test'
import { ROTAS } from '../fixtures/constantes'

// Pedido 121, K-525 (A1 e A2 do QA E4.97): a rolagem do gráfico de barras (GraficoBase, região rolável) só tinha prova em jsdom.
// Aqui, em navegador: (1) o axe não aponta scrollable-region-focusable na região, (2) a tecla Tab chega à região,
// (3) a 375 px a região rola (teclado) até a última categoria, sem rolagem horizontal da página.
// Nenhuma tela do mock embutido tem mais de 21 linhas num gráfico de domínio fechado (o gatilho da rolagem): sondadas as
// 6 rotas de painel (Apontamento, Operacional diário e semanal, Sustentação, Tático e Estratégico), nenhuma região rolável.
// Sem mudar o mock nem o hash da base, a semente é local ao teste: um Worker que repassa tudo e, só na resposta do O5
// (eficiência de fluxo por tipo, barra horizontal fechada), clona o primeiro tipo com nomes fictícios até haver `TIPOS`
// linhas. Nada de dado real; a semente vale só na página do teste.

const TIPOS = 30
const REGIAO = '[data-testid="grafico-rolagem"]'

/** Troca `Worker` por um que repassa tudo e acrescenta tipos fictícios à resposta do O5. */
async function semearTipos(page: Page, total: number) {
  await page.addInitScript((alvo: number) => {
    const Original = window.Worker
    const metricaDoPedido = new Map<number, unknown>()
    type Msg = { id?: number; metodo?: string; args?: unknown[] }
    type O5 = { tipos?: Record<string, unknown>[] }
    class WorkerSemeado extends Original {
      override postMessage(msg: Msg, ...resto: unknown[]) {
        if (msg?.metodo === 'obter' && typeof msg.id === 'number')
          metricaDoPedido.set(msg.id, msg.args?.[0])
        // @ts-expect-error repassa os argumentos opcionais do postMessage como vieram
        super.postMessage(msg, ...resto)
      }
      override set onmessage(ouvinte: ((e: MessageEvent) => unknown) | null) {
        super.onmessage = ouvinte
          ? (e: MessageEvent) => {
              const r = e.data as { id: number; ok: boolean; valor?: O5 }
              const tipos = r.valor?.tipos
              if (r.ok && metricaDoPedido.get(r.id) === 'O5' && tipos?.[0]) {
                const modelo = tipos[0]
                for (let i = tipos.length + 1; tipos.length < alvo; i++)
                  tipos.push({ ...modelo, tipo: `Tipo semeado ${String(i).padStart(2, '0')}` })
              }
              return ouvinte.call(this, e)
            }
          : null
      }
      override get onmessage() {
        return super.onmessage
      }
    }
    window.Worker = WorkerSemeado
  }, total)
}

async function abrirO5(page: Page, painel: { ir: (r: string) => Promise<void> }) {
  await painel.ir(ROTAS.operacionalSemanal)
  const detalhes = page.getByTestId('mais-metricas')
  if ((await detalhes.getAttribute('open')) === null) await detalhes.locator('summary').click()
  const cartao = page.getByTestId('metrica-O5')
  await expect(cartao).toBeVisible()
  const regiao = cartao.locator(REGIAO)
  await expect(regiao).toBeVisible()
  return { cartao, regiao }
}

for (const largura of [1280, 375]) {
  test.describe(`rolagem do gráfico (K-525), ${largura} px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: largura, height: largura === 375 ? 812 : 900 })
      await semearTipos(page, TIPOS)
    })

    test('a região rolável tem nome, e o axe não aponta scrollable-region-focusable nela', async ({
      page,
      painel,
    }) => {
      const { regiao } = await abrirO5(page, painel)
      await expect(regiao).toHaveAttribute('role', 'region')
      await expect(regiao).toHaveAttribute('aria-label', /\d+ categorias, role para ver todas/)
      // O axe não cai sem o tabIndex da região: o SVG do recharts já é focável. Quem pega a perda do
      // tabIndex em GraficoBase.tsx é o teste do Tab, logo abaixo.
      const { violations } = await new AxeBuilder({ page }).include(REGIAO).analyze()
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
      ).toEqual([])
    })

    test('a tecla Tab leva o foco até a região rolável, e PageDown rola por dentro dela', async ({
      page,
      painel,
    }) => {
      const { cartao, regiao } = await abrirO5(page, painel)
      // Parte do primeiro controle do cartão e avança só com Tab: o foco precisa cair na região em poucos passos.
      await cartao.locator('summary, button, a, [tabindex="0"]').first().focus()
      let achou = false
      for (let passo = 0; passo < 25 && !achou; passo++) {
        await page.keyboard.press('Tab')
        achou = await regiao.evaluate((el) => el === document.activeElement)
      }
      expect(achou, 'o foco por Tab não chegou à região rolável em 25 passos').toBe(true)
      await expect(regiao).toBeFocused()
      const antes = await regiao.evaluate((el) => el.scrollTop)
      await page.keyboard.press('PageDown')
      await expect.poll(() => regiao.evaluate((el) => el.scrollTop)).toBeGreaterThan(antes)
    })

    test('a região rola até a última categoria, sem rolagem horizontal da página', async ({
      page,
      painel,
    }) => {
      const { regiao } = await abrirO5(page, painel)
      const medidas = await regiao.evaluate((el) => ({
        visivel: el.clientHeight,
        total: el.scrollHeight,
        largura: el.getBoundingClientRect().width,
        janela: document.documentElement.clientWidth,
      }))
      expect(medidas.total, 'o desenho precisa ser maior que a janela visível').toBeGreaterThan(
        medidas.visivel,
      )
      expect(medidas.largura).toBeLessThanOrEqual(medidas.janela)
      await regiao.focus()
      await page.keyboard.press('End')
      await expect
        .poll(() => regiao.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1))
        .toBe(true)
      const ultimo = regiao.locator('svg text:has(> title)').last()
      await expect(ultimo.locator('title')).toHaveText(`Tipo semeado ${TIPOS}`)
      const dentro = await ultimo.evaluate((t, sel) => {
        const caixa = t.getBoundingClientRect()
        const area = (t.closest(sel) as HTMLElement).getBoundingClientRect()
        return caixa.top >= area.top - 1 && caixa.bottom <= area.bottom + 1
      }, REGIAO)
      expect(dentro, 'o rótulo da última categoria fica visível dentro da região').toBe(true)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true)
    })
  })
}
