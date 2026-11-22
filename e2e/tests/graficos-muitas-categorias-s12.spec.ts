import { test, expect } from '../fixtures/base'
import type { Page } from '@playwright/test'
import { ROTAS } from '../fixtures/constantes'

// Pedido 111, gráficos de barras com muitas categorias (K-465), prova em navegador do que o jsdom não mede:
//   CA-6  nenhum rótulo do eixo encosta no vizinho: pelo menos 24 px entre uma linha e a seguinte, com 24, 40 e 60 sistemas;
//   CA-16 a barra Outros contra o fundo do cartão tem contraste de 3:1 ou mais (tema claro e escuro).
// O mock embutido do S12 tem 10 sistemas (menos que o gatilho de 13). Sem mudar o mock nem o hash da base, a semente é
// local ao teste: um Worker que repassa o do mock e, só na resposta do S12, soma sistemas fictícios ao primeiro mês.
// Nada de dado real; a semente vale só na página do teste.

const MINIMO_POR_LINHA = 24
const CONTRASTE_MINIMO = 3

/** Troca `Worker` por um que repassa tudo e acrescenta sistemas à resposta do S12 até haver `total` no período. */
async function semearSistemas(page: Page, total: number) {
  await page.addInitScript((alvo: number) => {
    const Original = window.Worker
    const metricaDoPedido = new Map<number, unknown>()
    type Msg = { id?: number; metodo?: string; args?: unknown[] }
    type S12 = { meses?: { porSistema?: { sistema: string; n: number }[] }[] }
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
              const r = e.data as { id: number; ok: boolean; valor?: S12 }
              if (r.ok && metricaDoPedido.get(r.id) === 'S12' && r.valor?.meses?.[0]) {
                const meses = r.valor.meses
                const nomes = new Set(
                  meses.flatMap((m) => (m.porSistema ?? []).map((s) => s.sistema)),
                )
                const porSistema = (meses[0]!.porSistema ??= [])
                for (let i = 1; nomes.size < alvo; i++) {
                  const nome = `Sistema semeado ${String(i).padStart(2, '0')}`
                  nomes.add(nome)
                  porSistema.push({ sistema: nome, n: 1 + (i % 3) })
                }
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

async function abrirS12(page: Page, painel: { ir: (r: string) => Promise<void> }) {
  await painel.ir(ROTAS.sustentacao)
  const detalhes = page.getByTestId('mais-metricas')
  if ((await detalhes.getAttribute('open')) === null) await detalhes.locator('summary').click()
  const cartao = page.getByTestId('metrica-S12')
  await expect(cartao).toBeVisible()
  await expect(cartao.getByRole('figure')).toBeVisible()
  return cartao
}

/** Luminância relativa e razão de contraste de 'rgb(r, g, b)' ou 'rgba(...)', como a WCAG 2.2 define. */
const razaoDeContraste = (a: string, b: string): number => {
  const luz = (cor: string) => {
    const [r, g, bl] = (cor.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [
      number,
      number,
      number,
    ]
    const lin = (v: number) => {
      const c = v / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl)
  }
  const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x) as [number, number]
  return (claro + 0.05) / (escuro + 0.05)
}

for (const total of [24, 40, 60]) {
  test(`CA-6 S12 com ${total} sistemas: 10 maiores e Outros, com pelo menos ${MINIMO_POR_LINHA} px por linha`, async ({
    page,
    painel,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await semearSistemas(page, total)
    const cartao = await abrirS12(page, painel)
    const figura = cartao.getByRole('figure')
    const rotulos = figura.locator('svg text:has(> title)')
    await expect(rotulos).toHaveCount(11)
    // O texto do <text> soma o <title> (nome inteiro) e o rótulo desenhado; o nome completo basta para a prova.
    await expect(rotulos.last().locator('title')).toHaveText(`Outros (${total - 10} sistemas)`)

    const centros = await rotulos.evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect()
        return r.top + r.height / 2
      }),
    )
    const passos = centros.slice(1).map((y, i) => y - (centros[i] as number))
    for (const passo of passos)
      expect(passo, `passos entre rótulos: ${passos.join(', ')}`).toBeGreaterThanOrEqual(
        MINIMO_POR_LINHA,
      )
  })
}

for (const tema of ['light', 'dark'] as const) {
  test(`CA-16 S12 com 24 sistemas, tema ${tema}: a barra Outros tem contraste de ${CONTRASTE_MINIMO}:1 contra o fundo`, async ({
    page,
    painel,
  }) => {
    await page.emulateMedia({ colorScheme: tema })
    await page.setViewportSize({ width: 1280, height: 900 })
    await semearSistemas(page, 24)
    const cartao = await abrirS12(page, painel)
    const figura = cartao.getByRole('figure')
    await expect(figura.locator('svg text:has(> title)').last().locator('title')).toHaveText(
      'Outros (14 sistemas)',
    )

    const barras = figura.locator('.recharts-bar-rectangle path')
    await expect(barras).toHaveCount(11)
    const { preenchimento, fundo } = await barras.last().evaluate((barra) => {
      let acima: Element | null = barra.parentElement
      let fundo = 'rgba(0, 0, 0, 0)'
      while (acima) {
        fundo = getComputedStyle(acima).backgroundColor
        if (!/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(fundo)) break
        acima = acima.parentElement
      }
      return { preenchimento: getComputedStyle(barra).fill, fundo }
    })
    expect(preenchimento).toMatch(/^rgb/)
    expect(fundo).toMatch(/^rgb/)
    expect(razaoDeContraste(preenchimento, fundo)).toBeGreaterThanOrEqual(CONTRASTE_MINIMO)
  })
}
