import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoT4 } from './components/CartaoT4'

/**
 * K-605 L0, critério 9 (B3): o gráfico semanal do T4 chama o período em andamento de "semana", não de "período".
 * Pega o `periodo="semana"` do CartaoT4 sumindo (o x da semana é data completa, então o padrão do SerieLinhas diria "período").
 */
describe('T4: legenda do ponto em andamento diz "semana"', () => {
  it('semana aberta na série: a legenda nomeia a semana', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (r: { classes: { classe: string; semanas: Record<string, unknown>[] }[] }) => {
          const media = r.classes.find((c) => c.classe === 'Média')
          if (!media) throw new Error('fixture sem a prioridade Média')
          const ultima = media.semanas[media.semanas.length - 1]
          if (!ultima) throw new Error('fixture sem semanas')
          ultima['emAndamento'] = true
        },
      }),
    })
    const el = await screen.findByTestId('metrica-T4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const legenda = await within(el).findByTestId('legenda-em-andamento')
    expect(legenda).toHaveTextContent('semana em andamento (ainda pode mudar)')
  })
})

describe('T4: aba da prioridade traz a contagem de itens (L11, decisão 11a)', () => {
  it('cada aba mostra "(n)" e a pequena leva "(amostra pequena)"', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (r: { classes: { classe: string; estatistica: Record<string, unknown> }[] }) => {
          const media = r.classes.find((c) => c.classe === 'Média')
          if (!media) throw new Error('fixture sem a prioridade Média')
          media.estatistica = { ...media.estatistica, status: 'insuficiente', n: 7, minimo: 20 }
        },
      }),
    })
    const el = await screen.findByTestId('metrica-T4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const aba = await within(el).findByRole('tab', { name: /Média/ })
    expect(aba).toHaveTextContent('(7)')
    expect(aba).toHaveTextContent('(amostra pequena)')
  })
})
