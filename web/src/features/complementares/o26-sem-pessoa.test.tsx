import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MOTIVO_O26_HISTORICO_RESPONSAVEIS, type MetricaId } from '@metricas-dspd/contratos'
import { SemDadoRealErro } from '@/data'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO26 } from './operacionais'
import { NOTAS_COMPLEMENTARES } from './notas'
import { PALAVRAS_PROIBIDAS_O26 } from './palavrasProibidasO26'

vi.setConfig({ testTimeout: 45000 })

afterEach(cleanup)

class FonteSemDado extends MockFonteMetricas {
  constructor() {
    super({ latenciaMs: 0 })
  }
  override obter(id: MetricaId): Promise<never> {
    return Promise.reject(new SemDadoRealErro(id, MOTIVO_O26_HISTORICO_RESPONSAVEIS))
  }
}

// K-583: a checagem vale para todo o texto que o cartão do O26 mostra, não só para as notas e o catálogo.
describe('O26 renderizado: nenhuma palavra de pessoa em nenhum texto da tela', () => {
  it('com dado (mock): título, selo, tabela, aviso e "Leia" sem palavra de pessoa', async () => {
    renderizarCartao(<CartaoO26 filtros={FILTROS_FLUXO} />)
    const el = await screen.findByTestId('metrica-O26')
    await within(el).findByTestId('o26-selo')
    const texto = el.textContent
    expect(texto.length).toBeGreaterThan(200)
    expect(texto).toMatch(/Leia|leia/)
    expect(texto).not.toMatch(PALAVRAS_PROIBIDAS_O26)
  })

  it('sem dado real: o motivo mostrado fala do histórico de atendimento, sem palavra de pessoa', async () => {
    renderizarCartao(<CartaoO26 filtros={FILTROS_FLUXO} />, { fonte: new FonteSemDado() })
    const el = await screen.findByTestId('metrica-O26')
    const motivo = await within(el).findByTestId('motivo-sem-dado-real-O26')
    expect(motivo).toHaveTextContent(/o histórico de atendimento começou em 09\/11\/2026/)
    expect(el.textContent).toMatch(/Sem dado real/)
    expect(el.textContent).not.toMatch(PALAVRAS_PROIBIDAS_O26)
  })

  // K-787 (A1, A2 da UX E2.75): a frase do selo e a do "Como se calcula" não deixam "quais" solto nem falam de grupo de gente.
  it('K-787: o selo e o "Como se calcula" dizem o que o cartão conta, sem "quais" solto nem "grupo"', async () => {
    renderizarCartao(<CartaoO26 filtros={FILTROS_FLUXO} />)
    const selo = await screen.findByTestId('o26-selo')
    expect(selo).toHaveTextContent('Conta as trocas; não mostra por onde passaram.')
    expect(selo.textContent).not.toMatch(/\bquais\b/i)
    const calc = NOTAS_COMPLEMENTARES.O26.comoSeCalcula
    expect(calc).toContain('ou quando todo o conjunto de mãos muda')
    expect(`${calc} ${NOTAS_COMPLEMENTARES.O26.comoLer}`).not.toMatch(/\bquais\b|\bgrupo\b/i)
  })
})
