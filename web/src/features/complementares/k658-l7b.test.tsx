import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ResultadoDe } from '@metricas-dspd/contratos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoE7 } from './estrategicas'
import { NOTAS_COMPLEMENTARES } from './notas'

vi.setConfig({ testTimeout: 45000 })

/**
 * K-658 L7b (regra 4a): o E7 não decide pelo total do período; cada sistema mostra a participação que o servidor
 * mandou (20 ou mais, ou a de 1 a 19 com a marca de amostra pequena). Sem nenhuma, só a contagem.
 */
async function abrir(ajuste: (r: ResultadoDe<'E7'>) => void) {
  renderizarCartao(<CartaoE7 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ E7: ajuste }),
  })
  const el = await screen.findByTestId('metrica-E7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const pequeno = (r: ResultadoDe<'E7'>, comIrmao: boolean) => {
  r.total = 12
  r.base.n = 12
  r.sistemas = r.sistemas.slice(0, 2).map((s) => ({
    ...s,
    entregas: 6,
    participacao: null,
    ...(comIrmao
      ? {
          participacaoAmostraPequena: {
            n: 6,
            valor: { status: 'insuficiente', k: 6, n: 12, minimo: 20, pct: 50 },
          },
        }
      : {}),
  })) as never
}

describe('K-658 L7b: E7 sem total >= 20', () => {
  it('com 12 entregas e o valor de 1 a 19 do servidor, mostra o percentual com a marca de amostra pequena', async () => {
    const el = await abrir((r) => pequeno(r, true))
    expect(el).toHaveTextContent(/50% \(6 de 12, amostra pequena\)/)
    expect(within(el).queryByTestId('amostra-insuficiente-E7')).toBeNull()
    expect(el).not.toHaveTextContent(/abaixo de 20, só a contagem/)
  })

  it('sem o valor do servidor, só a contagem e o aviso, sem percentual', async () => {
    const el = await abrir((r) => pequeno(r, false))
    expect(el.textContent).not.toMatch(/\d%/)
    expect(el).toHaveTextContent(/6 de 12/)
    expect(within(el).getByTestId('amostra-insuficiente-E7')).toBeInTheDocument()
  })

  it('a nota diz que, abaixo de 20, o percentual aparece com o aviso de amostra pequena', () => {
    expect(NOTAS_COMPLEMENTARES.E7.comoSeCalcula).toMatch(/amostra pequena/)
    expect(NOTAS_COMPLEMENTARES.E7.comoSeCalcula).not.toMatch(/Percentual só com 20/)
  })
})
