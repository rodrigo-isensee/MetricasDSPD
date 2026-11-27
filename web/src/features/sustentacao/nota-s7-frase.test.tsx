import { screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'
import { CartaoS7 } from './components/CartaoS7'

// K-764: a frase do S7 ("todos os tipos de chamado") aparece no cartão S7, cheio e vazio, e não aparece em S5 e S6.
type Dto = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const TRECHO = /todos os tipos de chamado \(incidente, requisição e outros\)/
const CASOS: { id: string; cartao: () => ReactElement }[] = [
  { id: 'S5', cartao: () => <CartaoS5 filtros={FILTROS_SUSTENTACAO} /> },
  { id: 'S6', cartao: () => <CartaoS6 filtros={FILTROS_SUSTENTACAO} /> },
  { id: 'S7', cartao: () => <CartaoS7 filtros={FILTROS_SUSTENTACAO} /> },
]

async function montar(id: string, estado: 'ok' | 'vazio') {
  const caso = CASOS.find((c) => c.id === id)!
  renderizarCartao(caso.cartao(), {
    fonte: new FonteAjustada({
      [id]: (x: Dto) => {
        x.foraDoFluxo = 2
        if (estado === 'vazio') x.base.n = 0
      },
    }),
  })
  const el = await screen.findByTestId(`metrica-${id}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', estado), {
    timeout: limiteEspera(8000),
  })
  return within(el).getByTestId(`${id.toLowerCase()}-fora-do-fluxo`)
}

describe('K-764: frase do S7 sobre o fora do fluxo, no cartão renderizado', () => {
  for (const estado of ['ok', 'vazio'] as const) {
    it(`S7 ${estado}: a nota traz a frase dos tipos de chamado`, async () => {
      expect(await montar('S7', estado)).toHaveTextContent(TRECHO)
    })
    for (const id of ['S5', 'S6']) {
      it(`${id} ${estado}: a nota não traz a frase do S7`, async () => {
        const nota = await montar(id, estado)
        expect(nota).toHaveTextContent('vale só para os cinco fluxos do PROC')
        expect(nota).not.toHaveTextContent(TRECHO)
        expect(nota).not.toHaveTextContent('número de incidentes')
      })
    }
  }
})
