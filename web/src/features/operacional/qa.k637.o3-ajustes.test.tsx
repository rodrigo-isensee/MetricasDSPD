import { screen, waitFor, within } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, JANELA, insuf, ok } from '@/features/painel/testes/fonteFixa'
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

// QA K-637 (113): fronteira 19/20 do selo e aviso sem faixas. Cada teste diz o que precisa quebrar.
const FAIXAS = [
  { rotulo: '0-2', de: 0, ate: 2, contagem: 4 },
  { rotulo: '3-5', de: 3, ate: 5, contagem: 9 },
  { rotulo: '6-8', de: 6, ate: 8, contagem: 6 },
  { rotulo: '9+', de: 9, ate: null, contagem: 1 },
]
const VAR = {
  status: 'indisponivel',
  atual: null,
  anterior: null,
  variacaoPct: null,
  janelaAnterior: J,
}
const classe = (n: number, est: unknown, extra: Record<string, unknown> = {}) => ({
  tipo: 'Melhoria',
  n,
  estatistica: est,
  pontos: [],
  serieP85: [],
  variacaoP85: VAR,
  ...extra,
})
const abrir = async (c: unknown) => {
  renderizarApp(
    '/operacional?cadencia=semanal',
    new FonteFixa({ O3: { ...COMUM, janelaPercentis: JANELA, classes: [c] } }),
  )
  const el = await screen.findByTestId('metrica-O3')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}
const VAL = { p50: 4, p85: 7, p95: 12, media: 6 }

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('qa.k637 O3: selo e aviso', () => {
  it('19 itens (limite de baixo): exatamente um selo, com o n 19; quebra se o selo duplicar ou sumir', async () => {
    const el = await abrir(
      classe(
        19,
        { ...insuf(19), valor: VAL },
        {
          faixasDiasAmostraPequena: { n: 19, valor: FAIXAS },
          faixasDasLinhasAmostraPequena: { n: 19, valor: { p50: '3-5', p85: '6-8', p95: '9+' } },
        },
      ),
    )
    const selos = await within(el).findAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(1)
    expect(selos[0]).toHaveTextContent('Amostra pequena: 19 itens')
  })

  it('20 itens (limite): nenhum selo; quebra se o selo aparecer a partir de 20', async () => {
    const el = await abrir(classe(20, ok(20, VAL), { faixasDias: FAIXAS }))
    expect(await within(el).findByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })

  it('amostra pequena sem valor e sem faixas: nenhum histograma nem o aviso de sem dado (só o de insuficiente)', async () => {
    const el = await abrir(classe(3, insuf(3)))
    expect(await within(el).findByTestId('amostra-insuficiente-O3')).toBeInTheDocument()
    expect(within(el).queryByTestId('o3-histograma-sem-dado')).not.toBeInTheDocument()
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })

  it('amostra pequena com valor mas sem faixas: o aviso de sem dado aparece e o selo fica nos números', async () => {
    const el = await abrir(classe(5, { ...insuf(5), valor: VAL }))
    expect(await within(el).findByTestId('o3-histograma-sem-dado')).toBeInTheDocument()
    expect(within(el).getAllByTestId('selo-amostra-pequena')).toHaveLength(1)
  })

  it('o n do selo dos números é o da amostra pequena das faixas, o mesmo da base do histograma; quebra se voltar ao n da estatística', async () => {
    const el = await abrir(
      classe(
        7,
        { ...insuf(7), valor: VAL },
        {
          faixasDiasAmostraPequena: { n: 5, valor: FAIXAS },
          faixasDasLinhasAmostraPequena: { n: 5, valor: { p50: '3-5', p85: '6-8', p95: '9+' } },
        },
      ),
    )
    expect(await within(el).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 itens',
    )
  })
})
