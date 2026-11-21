import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

/** Soma das contagens "N métrica(s) pede(m) atenção" que o índice "Ir para" mostra. */
function contagemNoIndice(): number {
  const nav = screen.getByRole('navigation', { name: 'Ir para' })
  return within(nav)
    .getAllByRole('link')
    .reduce((soma, l) => {
      const achou = /(\d+) métricas? pedem? atenção/.exec(l.textContent)
      return soma + (achou ? Number(achou[1]) : 0)
    }, 0)
}

/** Espera a faixa sair de "Verificando…" e devolve quantos itens ela publica. */
async function itensDaFaixa(): Promise<number> {
  const faixa = await screen.findByTestId('faixa-atencao', undefined, {
    timeout: limiteEspera(8000),
  })
  await waitFor(() => expect(within(faixa).queryByTestId('faixa-atencao-carregando')).toBeNull(), {
    timeout: limiteEspera(8000),
  })
  return within(faixa).queryAllByRole('link').length
}

const URLS = [
  ['Semanal', '/operacional?cadencia=semanal'],
  ['Semanal sem calibração', '/operacional?cadencia=semanal&mock=sem-calibracao'],
  ['Sustentação', '/operacional?cadencia=sustentacao'],
  ['Sustentação sem calibração', '/operacional?cadencia=sustentacao&mock=sem-calibracao'],
] as const

describe('o resumo do índice conta só o que a faixa "Pede atenção" publica (A1 e A2 da revisão)', () => {
  for (const [nome, url] of URLS) {
    it(`${nome}: a soma do índice é igual ao número de itens da faixa`, async () => {
      renderizarApp(url)
      const publicados = await itensDaFaixa()
      await waitFor(() => expect(contagemNoIndice()).toBe(publicados), {
        timeout: limiteEspera(8000),
      })
    })
  }

  it('Sustentação sem calibração publica algo, e o índice o mostra por seção', async () => {
    renderizarApp('/operacional?cadencia=sustentacao&mock=sem-calibracao')
    const publicados = await itensDaFaixa()
    expect(publicados).toBeGreaterThan(0)
    const nav = screen.getByRole('navigation', { name: 'Ir para' })
    await waitFor(() =>
      expect(
        within(nav).getByRole('link', { name: /^Prazos \(\d+ métricas? pedem? atenção\)$/ }),
      ).toBeInTheDocument(),
    )
  })
})
