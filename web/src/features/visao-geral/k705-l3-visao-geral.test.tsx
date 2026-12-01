import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'

async function espera(fonte?: Parameters<typeof renderizarApp>[1]) {
  if (fonte) renderizarApp('/', fonte)
  else renderizarApp('/')
  const ei = await screen.findByTestId('ei-resumo', undefined, { timeout: limiteEspera(8000) })
  await waitFor(() => expect(within(ei).getByTestId('ei-resumo-sust')).toBeInTheDocument())
  return ei
}

describe('K-705 L3: Visão geral, espera da Sustentação sem índice', () => {
  it('a linha da SUST traz cliente, time e as duas partes, sem percentual de espera invisível', async () => {
    const ei = await espera()
    const sust = within(ei).getByTestId('ei-resumo-sust')
    expect(sust).toHaveTextContent(/cliente .* time .*, fila inicial .*, espera fora do time /)
    expect(sust).toHaveTextContent(/os três não somam o tempo do cliente/)
    expect(sust).not.toHaveTextContent(/espera invisível|%/)
  })

  it('o FL1 mantém o índice na Visão geral', async () => {
    const ei = await espera()
    expect(within(ei).getByTestId('ei-resumo-fl1')).toHaveTextContent(/espera invisível \d+%/)
  })

  it('servidor sem os campos novos: a SUST mostra só cliente e time, sem parte inventada', async () => {
    const ei = await espera(
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: {
            nivel: string
            segmentos: { estatistica: { valor?: { filaInicial?: number; espera?: number } } }[]
          }[]
        }) =>
          r.esperaInvisivel
            .filter((e) => e.nivel === 'SUST')
            .forEach((e) =>
              e.segmentos.forEach((s) => {
                delete s.estatistica.valor?.filaInicial
                delete s.estatistica.valor?.espera
              }),
            ),
      }),
    )
    const sust = within(ei).getByTestId('ei-resumo-sust')
    expect(sust).not.toHaveTextContent(/fila inicial|espera fora do time/)
    expect(sust).not.toHaveTextContent(/espera invisível|%/)
  })
})
