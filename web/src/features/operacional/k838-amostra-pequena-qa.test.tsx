import { screen, waitFor, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, JANELA, insuf } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'

vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      }),
  }
})

vi.setConfig({ testTimeout: 45000 })

// QA do K-838: a frase de leitura de O3 e O4 abaixo do mínimo diz "amostra pequena, N <unidade da base>",
// sem "de 20 itens mínimos" escrito à mão. Fronteiras: n = 1 (singular), n = 19 (logo abaixo do mínimo),
// unidade ausente (cai em item/itens). Se o texto fixo voltar, ou a unidade deixar de vir da base, cai.
const baseCom = (unidade?: string) => ({
  ...COMUM,
  base: unidade === undefined ? { n: 64, janela: J } : { n: 64, unidade, janela: J },
})
const classe = (n: number) => ({
  tipo: 'Melhoria',
  n,
  estatistica: insuf(n),
  pontos: [],
  serieP85: [],
  variacaoP85: {
    status: 'indisponivel',
    atual: null,
    anterior: null,
    variacaoPct: null,
    janelaAnterior: J,
  },
})

const CASOS: Array<[string, number, string | undefined, string]> = [
  ['n = 1, unidade da base', 1, 'itens concluídos', '1 item concluído'],
  ['n = 19, unidade da base', 19, 'itens concluídos', '19 itens concluídos'],
  ['n = 19, unidade ausente', 19, undefined, '19 itens'],
  ['n = 1, unidade ausente', 1, undefined, '1 item'],
]

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('K-838 O3: frase de amostra pequena com a unidade da base', () => {
  it.each(CASOS)('%s', async (_nome, n, unidade, esperado) => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O3: { ...baseCom(unidade), janelaPercentis: JANELA, classes: [classe(n)] },
      }),
    )
    const el = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    const leitura = within(el).getByTestId('leitura-O3')
    expect(leitura).toHaveTextContent(
      `Melhoria: percentis indisponíveis: amostra pequena, ${esperado}.`,
    )
    expect(leitura).not.toHaveTextContent(/de 20 itens mínimos/)
  })
})

describe('K-838 O4: frase de amostra pequena com a unidade da base', () => {
  it.each(CASOS)('%s', async (_nome, n, unidade, esperado) => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O4: {
          ...baseCom(unidade),
          semanas: [{ semana: '2026-09-21', itens: n, emAndamento: false, porTipo: [] }],
          janelaFaixa: J,
          faixa: insuf(n),
        },
      }),
    )
    const el = await screen.findByTestId('metrica-O4')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    const leitura = within(el).getByTestId('leitura-O4')
    expect(leitura).toHaveTextContent(
      `Faixa e mediana indisponíveis: amostra pequena, ${esperado}.`,
    )
    expect(leitura).not.toHaveTextContent(/de 20 itens mínimos/)
  })
})
