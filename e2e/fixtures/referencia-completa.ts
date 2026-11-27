import type { Page } from '@playwright/test'

// Rede de segurança: a API em modo mock (E2E sem banco, `scripts/com-api-mock.sh`) já devolve /referencia completo, com `dataReferencia`,
// `ultimaColeta` e `versaoCriterio` (`server/src/modulos/referencia/servico.ts`), como o contrato (`referenciaSchema`, strict) exige.
// Esta rota só age se vier um corpo incompleto (sem `ultimaColeta` ou `versaoCriterio`): completa com o `dataReferencia` da própria API,
// para a web não registrar "Resposta fora do contrato /referencia" e o simulado do 070 ter o dia de referência. Corpo completo passa intacto.
export async function completarReferencia(page: Page): Promise<void> {
  await page.route(/\/api\/v1\/referencia(\?.*)?$/, async (route) => {
    const resposta = await route.fetch()
    const corpo = (await resposta.json()) as {
      dataReferencia: string
      ultimaColeta?: unknown
      versaoCriterio?: string
    }
    if (corpo.ultimaColeta && corpo.versaoCriterio) return route.fulfill({ response: resposta })
    const d = corpo.dataReferencia
    await route.fulfill({
      response: resposta,
      json: {
        dataReferencia: d,
        ultimaColeta: { businessmap: `${d}T06:00:00-03:00`, acelerato: `${d}T06:00:00-03:00` },
        versaoCriterio: 'teste',
      },
    })
  })
}
