import { test, expect } from '../fixtures/base'
import type { Page } from '@playwright/test'

// QA 122 (E1.104): E2E do plano (docs/architecture/122-preferencias-dois-controles.md, seção 6, linha do QA):
// "desabilitar e recarregar sem requisição; migração com localStorage da v1". Modo mock, sobre o F7a (0ad0fcc0c).
// O ProvedorExibicao ainda não está montado no App (E1.103): os casos que dependem dele ficam em test.fixme.
const CHAVE_V1 = 'metricas-dspd:preferencias:v1'
const CHAVE_AVISO = 'metricas-dspd:aviso-preferencias-122:v1'

const PAINEIS = [
  { rota: '/tatico', ids: ['T6', 'T8', 'T15', 'T11', 'T12', 'T10', 'T13', 'T14'] },
  { rota: '/estrategico', ids: ['E9', 'E4', 'E5', 'E6', 'E7', 'E8'] },
] as const

async function semear(page: Page, valor: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [CHAVE_V1, valor] as const)
}

test.describe('122 exibição: ativos hoje', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  for (const p of PAINEIS) {
    test(`EXI-01 ${p.rota}: sem preferência, as complementares são as mesmas de hoje, na mesma ordem`, async ({
      page,
      painel,
    }) => {
      await painel.ir(p.rota)
      await painel.esperarPronto()
      await page.getByTestId('mais-metricas').locator('summary').click()
      const ids = await page
        .locator('[data-testid^="metrica-"][data-estado]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!.slice(8)))
      const complementares = ids.filter((i) => (p.ids as readonly string[]).includes(i))
      expect(complementares).toEqual([...p.ids])
    })
  }

  test('EXI-02 v1 com JSON quebrado vale como padrão: mesma tela, sem erro, e a chave não é reescrita', async ({
    page,
    painel,
    problemas,
  }) => {
    const quebrado = '{"versao":1,"paineis":{"tatico":'
    await semear(page, quebrado)
    await painel.ir('/tatico')
    await painel.esperarPronto()
    await page.getByTestId('mais-metricas').locator('summary').click()
    for (const id of PAINEIS[0].ids) await expect(page.getByTestId(`metrica-${id}`)).toBeVisible()
    expect(await page.evaluate((k) => localStorage.getItem(k), CHAVE_V1)).toBe(quebrado)
    expect(problemas).toEqual([])
  })
})

test.describe('122 exibição: dependem do provedor montado (E1.103)', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  // E1.103: sem o ProvedorExibicao no App a marcação do servidor não chega à tela; a asserção fica escrita.
  test.fixme('EXI-03 desabilitar uma complementar e recarregar o painel: zero requisição da métrica, cartão ausente', async ({
    page,
    painel,
  }) => {
    // Pré-condição a definir quando o E1.103 fechar: marcação com T13 desabilitada no painel tático (mock).
    const pedidos: string[] = []
    page.on('request', (r) => {
      if (/T13/.test(r.url())) pedidos.push(r.url())
    })
    await painel.ir('/tatico')
    await painel.esperarPronto()
    await page.reload()
    await painel.esperarPronto()
    await page.getByTestId('mais-metricas').locator('summary').click()
    await expect(page.getByTestId('metrica-T13')).toHaveCount(0)
    expect(pedidos).toEqual([])
  })

  test.fixme('EXI-04 v1 com núcleo e complementar ocultos: tudo volta, aviso uma vez, v1 intacta', async ({
    page,
    painel,
  }) => {
    // F1b (aviso e v1 intacta) não está na base do F7a: hoje a v1 ainda esconde. Cobre a P-122-F, opção 1a.
    const v1 = JSON.stringify({
      versao: 1,
      paineis: { tatico: { ocultar: ['T6', 'T13'] } },
      atualizadoEm: '2026-10-10T00:00:00.000Z',
    })
    await semear(page, v1)
    await painel.ir('/tatico')
    await painel.esperarPronto()
    await expect(page.getByTestId('metrica-T6')).toBeVisible()
    await page.getByTestId('mais-metricas').locator('summary').click()
    await expect(page.getByTestId('metrica-T13')).toBeVisible()
    const aviso = page.getByText(/As métricas que você tinha ocultado neste navegador voltaram/)
    await expect(aviso).toBeVisible()
    await page.getByRole('button', { name: /fechar/i }).click()
    await page.reload()
    await painel.esperarPronto()
    await expect(aviso).toHaveCount(0)
    expect(await page.evaluate((k) => localStorage.getItem(k), CHAVE_V1)).toBe(v1)
    expect(await page.evaluate((k) => localStorage.getItem(k), CHAVE_AVISO)).not.toBeNull()
  })

  test.fixme('EXI-05 v1 com id retirado do catálogo: ignorado, sem aviso falso nem erro', async ({
    page,
    painel,
    problemas,
  }) => {
    // F1b: o aviso só aparece se a v1 tiver ocultar não vazio de ids que ainda existem (decidir com o arquiteto, E1.103).
    await semear(
      page,
      JSON.stringify({
        versao: 1,
        paineis: { tatico: { ocultar: ['Z99'] } },
        atualizadoEm: '2026-10-10T00:00:00.000Z',
      }),
    )
    await painel.ir('/tatico')
    await painel.esperarPronto()
    expect(problemas).toEqual([])
  })
})
