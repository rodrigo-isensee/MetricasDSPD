import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { cloneElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, JANELA, insuf, ok } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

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

const FAIXAS = [
  { rotulo: '0-2', de: 0, ate: 2, contagem: 4 },
  { rotulo: '3-5', de: 3, ate: 5, contagem: 9 },
  { rotulo: '6-8', de: 6, ate: 8, contagem: 6 },
  { rotulo: '9+', de: 9, ate: null, contagem: 2 },
]
const LINHAS = { p50: '3-5', p85: '6-8', p95: '9+' }
const classe = (tipo: string, n: number, est: unknown, extra: Record<string, unknown> = {}) => ({
  tipo,
  n,
  estatistica: est,
  pontos: [],
  serieP85: [],
  variacaoP85: {
    status: 'indisponivel',
    atual: null,
    anterior: null,
    variacaoPct: null,
    janelaAnterior: J,
  },
  ...extra,
})
const um = classe(
  'Melhoria',
  1,
  { ...insuf(1), valor: { p50: 1, p85: 1, p95: 1, media: 1 } },
  {
    faixasDiasAmostraPequena: { n: 1, valor: FAIXAS.slice(0, 1) },
    faixasDasLinhasAmostraPequena: { n: 1, valor: { p50: '0-2', p85: '0-2', p95: '0-2' } },
  },
)
const dto = {
  ...COMUM,
  janelaPercentis: JANELA,
  classes: [
    classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
      faixasDias: FAIXAS,
      faixasDasLinhas: LINHAS,
      variacaoP85: { status: 'ok', atual: 7, anterior: 10, variacaoPct: -30, janelaAnterior: J },
    }),
    classe(
      'Incidente',
      5,
      { ...insuf(5), valor: { p50: 2, p85: 3, p95: 4, media: 3 } },
      {
        faixasDiasAmostraPequena: { n: 5, valor: FAIXAS.slice(0, 2) },
        faixasDasLinhasAmostraPequena: { n: 5, valor: { p50: '0-2', p85: '3-5', p95: '3-5' } },
      },
    ),
    classe('Requisição', 3, insuf(3)),
  ],
}

const abrir = async () => {
  renderizarApp('/operacional?cadencia=semanal', new FonteFixa({ O3: dto }))
  const el = await screen.findByTestId('metrica-O3')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

describe('O3: histograma por faixas (K-594 F3)', () => {
  it('P50 = 1 e n = 1: singular no número grande e na base', async () => {
    renderizarApp('/operacional?cadencia=semanal', new FonteFixa({ O3: { ...dto, classes: [um] } }))
    const el = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(within(el).getAllByText('Tempo típico · dia útil').length).toBeGreaterThan(0)
    expect(within(el).getByTestId('o3-base')).toHaveTextContent('Base: 1 item entregue,')
  })

  it('com 20 itens ou mais: histograma, duas marcas, frase, base e só dois números grandes', async () => {
    const el = await abrir()
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).getAllByText('Tempo típico: 4 dias úteis').length).toBeGreaterThan(0)
    expect(within(el).getAllByText('Prazo seguro: 7 dias úteis').length).toBeGreaterThan(0)
    expect(within(el).getAllByText('Demoraram mais que o prazo seguro').length).toBeGreaterThan(0)
    expect(within(el).getByTestId('leitura-O3')).toHaveTextContent(
      'Melhoria: 50 de cada 100 itens ficam prontos em até 4 dias úteis; 85 de cada 100 itens ficam prontos em até 7 dias úteis.',
    )
    expect(within(el).getByTestId('o3-base')).toHaveTextContent(
      'Base: 21 itens entregues, janela de 12 semanas.',
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
    expect(within(el).queryByText(/95% em até/)).not.toBeInTheDocument()
    expect(within(el).getAllByText('Tempo típico · dias úteis').length).toBeGreaterThan(0)
    expect(
      within(el).getAllByText(/50 de cada 100 itens ficam prontos em até 4 dias úteis/),
    ).not.toHaveLength(1)
    expect(await within(el).findByText('Dias úteis até ficar pronto')).toBeInTheDocument()
    expect((await within(el).findAllByText('Itens')).length).toBeGreaterThan(1)
    expect(within(el).getByTestId('o3-variacao')).toHaveTextContent(
      '10 dias úteis antes, 7 dias úteis agora: o prazo seguro melhorou.',
    )
    expect(within(el).getByTestId('o3-variacao')).not.toHaveTextContent('%')
    expect(within(el).queryByText(/acima do P95/)).not.toBeInTheDocument()
  })

  const comVariacao = (anterior: number, atual: number) => ({
    ...dto,
    classes: [
      {
        ...dto.classes[0],
        variacaoP85: { status: 'ok', atual, anterior, variacaoPct: 0, janelaAnterior: J },
      },
    ],
  })

  it.each([
    [5, 9, 'piorou'],
    [7, 7, 'ficou igual'],
  ])('variação do prazo seguro de %i para %i: %s', async (anterior, atual, sentido) => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({ O3: comVariacao(anterior, atual) }),
    )
    const el = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(within(el).getByTestId('o3-variacao')).toHaveTextContent(
      `${anterior} dias úteis antes, ${atual} dias úteis agora: o prazo seguro ${sentido}.`,
    )
  })

  it('sem faixas de dias mas com valor: a coluna do histograma mostra o aviso de sem dado', async () => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O3: {
          ...dto,
          classes: [{ ...dto.classes[0], faixasDias: undefined, faixasDasLinhas: undefined }],
        },
      }),
    )
    const el = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(await within(el).findByTestId('o3-histograma-sem-dado')).toHaveTextContent(
      'Sem dado para desenhar o histograma',
    )
    expect(within(el).queryByTestId('o3-histograma')).not.toBeInTheDocument()
  })

  it('P85 nas últimas faixas: o rótulo da marca termina na linha (ancorado no fim)', async () => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O3: {
          ...dto,
          classes: [{ ...dto.classes[0], faixasDasLinhas: { p50: '3-5', p85: '9+', p95: '9+' } }],
        },
      }),
    )
    const el = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    const rotulo = await within(el).findByLabelText(/^Prazo seguro: 7 dias úteis, na faixa 9\+/)
    expect(rotulo).toHaveAttribute('text-anchor', 'end')
    const tipico = within(el).getByLabelText(/^Tempo típico: 4 dias úteis, na faixa 3-5/)
    expect(tipico).toHaveAttribute('text-anchor', 'start')
  })

  it('a tabela equivalente diz a faixa de cada marca e a cauda; o P95 fica no resumo', async () => {
    const el = await abrir()
    const [botao] = within(el).getAllByRole('button', { name: 'Ver como tabela' })
    await userEvent.click(botao as HTMLElement)
    const linha = (await within(el).findByRole('row', { name: /^6-8/ })).textContent
    expect(linha).toContain('Prazo seguro: 7 dias úteis')
    expect((await within(el).findByRole('row', { name: /^9\+/ })).textContent).toContain(
      'Demoraram mais que o prazo seguro',
    )
    expect(within(el).getByRole('columnheader', { name: /P95 \(dias úteis\)/ })).toBeInTheDocument()
  })

  it('de 1 a 19 itens: histograma com o selo e o n; sem faixas: só o aviso de amostra insuficiente', async () => {
    const el = await abrir()
    await userEvent.click(within(el).getByRole('tab', { name: /Incidente/ }))
    expect(await within(el).findAllByTestId('selo-amostra-pequena')).toHaveLength(1)
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 itens',
    )
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).getByTestId('o3-base')).toHaveTextContent('Base: 5 itens')
    await userEvent.click(within(el).getByRole('tab', { name: /Requisição/ }))
    expect(await within(el).findByTestId('amostra-insuficiente-O3')).toHaveTextContent(
      'Amostra pequena: 3 itens',
    )
    expect(within(el).queryByTestId('o3-histograma')).not.toBeInTheDocument()
  })
})
