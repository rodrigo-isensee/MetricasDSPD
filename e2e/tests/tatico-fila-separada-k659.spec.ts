import { test, expect } from '../fixtures/base'

// K-659 (115, P-115-1 = 1b): no T2 a Fila conta no mapa de calor, separada das etapas do relógio.
// Base fictícia em 12s, prioridade Média: Fila 129, Espera 22, Execução 10, Homologação 0.
test.use({ viewport: { width: 1280, height: 800 } })

test('T2: Fila separada com a frase e a contagem 129 na Média', async ({ painel }) => {
  await painel.ir('/tatico?periodo=12s')
  await painel.esperarPronto()
  const mapa = painel.page.getByTestId('metrica-T2').getByRole('table')
  await expect(mapa.getByRole('columnheader', { name: /Fila/ })).toContainText(
    'antes de o relógio começar',
  )
  const celulas = mapa.getByRole('row', { name: /Média/ }).getByRole('cell')
  await expect(celulas).toHaveText(['129', '22', '10', '0'])
})
