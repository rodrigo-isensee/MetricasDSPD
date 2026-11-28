import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

// QA do F3 do O3 (113): bordas que o teste do autor não cobre. Cada teste diz o que precisa quebrar.
const FAIXAS = [
  { rotulo: '0-2', de: 0, ate: 2, contagem: 4 },
  { rotulo: '3-5', de: 3, ate: 5, contagem: 0 },
  { rotulo: '6-8', de: 6, ate: 8, contagem: 6 },
  { rotulo: '9+', de: 9, ate: null, contagem: 2 },
]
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
const dtoDe = (classes: unknown[]) => ({ ...COMUM, janelaPercentis: JANELA, classes })
const abrir = async (classes: unknown[]) => {
  renderizarApp('/operacional?cadencia=semanal', new FonteFixa({ O3: dtoDe(classes) }))
  const el = await screen.findByTestId('metrica-O3')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('O3 histograma: bordas (QA K-594 F3)', () => {
  it('QA-01 1 a 19 itens SEM valor: sem marcas e sem frase, com o aviso de insuficiente e as faixas do servidor', async () => {
    const el = await abrir([
      classe('Melhoria', 5, insuf(5), {
        faixasDiasAmostraPequena: { n: 5, valor: FAIXAS.slice(0, 2) },
      }),
    ])
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent('5 itens')
    expect(within(el).queryByText(/Tempo típico:/)).not.toBeInTheDocument()
    expect(within(el).queryByText(/Prazo seguro:/)).not.toBeInTheDocument()
    expect(within(el).queryByText(/Demoraram mais/)).not.toBeInTheDocument()
    expect(within(el).getByTestId('leitura-O3')).toHaveTextContent(
      'percentis indisponíveis: amostra pequena, 5 itens.',
    )
  })

  it('QA-02 1 item: o selo diz "1 item" no singular', async () => {
    const el = await abrir([
      classe(
        'Melhoria',
        1,
        { ...insuf(1), valor: { p50: 2, p85: 2, p95: 2, media: 2 } },
        {
          faixasDiasAmostraPequena: { n: 1, valor: FAIXAS.slice(0, 1) },
          faixasDasLinhasAmostraPequena: { n: 1, valor: { p50: '0-2', p85: '0-2', p95: '0-2' } },
        },
      ),
    ])
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent(
      'Amostra pequena: 1 item. Use',
    )
  })

  it('QA-03 0 itens sem faixas: só o aviso de amostra insuficiente, sem histograma nem selo', async () => {
    const el = await abrir([classe('Melhoria', 0, insuf(0))])
    expect(within(el).getByTestId('amostra-insuficiente-O3')).toHaveTextContent(
      'Amostra pequena: 0 itens',
    )
    expect(within(el).queryByTestId('o3-histograma')).not.toBeInTheDocument()
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })

  it('QA-04 faixa vazia (contagem 0) segue como linha da tabela, com o 0', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '6-8', p95: '9+' },
      }),
    ])
    await userEvent.click(
      within(el).getAllByRole('button', { name: 'Ver como tabela' })[0] as HTMLElement,
    )
    const vazia = await within(el).findByRole('row', { name: /^3-5/ })
    expect(vazia.textContent).toMatch(/3-5.*0/)
    expect((await within(el).findByRole('row', { name: /^0-2/ })).textContent).toContain(
      'Tempo típico: 4 dias úteis',
    )
  })

  // K-684 (118 S1-C4): o servidor posiciona pelo valor cru (11,6 cai em 9-11); o rótulo ganha uma casa.
  const FAIXAS_K684 = [
    { rotulo: '6-8', de: 6, ate: 8, contagem: 5 },
    { rotulo: '9-11', de: 9, ate: 11, contagem: 80 },
    { rotulo: '12-14', de: 12, ate: 14, contagem: 52 },
    { rotulo: '15+', de: 15, ate: null, contagem: 3 },
  ]
  const tabelaK684 = async (
    p: { p50: number; p85: number; p95: number },
    l: Record<string, string>,
  ) => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { ...p, media: 8 }), {
        faixasDias: FAIXAS_K684,
        faixasDasLinhas: { p50: l.p50 as string, p85: l.p85 as string, p95: l.p95 as string },
      }),
    ])
    await userEvent.click(
      within(el).getAllByRole('button', { name: 'Ver como tabela' })[0] as HTMLElement,
    )
    return el
  }
  it.each([
    ['11,6 mostra 11,6 e fica em 9-11', 11.6, '9-11', '11,6 dias úteis'],
    ['11,96 mostra 11,96 e fica em 9-11', 11.96, '9-11', '11,96 dias úteis'],
    ['11,995 mostra 11,995 e fica em 9-11', 11.995, '9-11', '11,995 dias úteis'],
    ['11,4 mostra 11', 11.4, '9-11', '11 dias úteis'],
    ['11 exato mostra 11', 11, '9-11', '11 dias úteis'],
    ['12 exato mostra 12 em 12-14', 12, '12-14', '12 dias úteis'],
  ])('K-684 %s', async (_nome, p85, faixa, texto) => {
    const el = await tabelaK684({ p50: 7, p85, p95: 15 }, { p50: '6-8', p85: faixa, p95: '15+' })
    const linha = await within(el).findByRole('row', { name: new RegExp(`^${faixa}`) })
    expect(linha.textContent).toContain(`Prazo seguro: ${texto}`)
  })

  it('K-684 11,6 mantém a cauda em 12-14 (52 itens) e a marca em 9-11', async () => {
    const el = await tabelaK684(
      { p50: 7, p85: 11.6, p95: 15 },
      { p50: '6-8', p85: '9-11', p95: '15+' },
    )
    const l9 = await within(el).findByRole('row', { name: /^9-11/ })
    const l12 = await within(el).findByRole('row', { name: /^12-14/ })
    expect(l9.textContent).toContain('Prazo seguro')
    expect(l12.textContent).not.toContain('Prazo seguro')
    expect(l12.textContent).toContain('Demoraram mais que o prazo seguro')
  })

  it('K-684 faixa aberta da cauda: P85 em 15+ mostra inteiro', async () => {
    const el = await tabelaK684(
      { p50: 7, p85: 16.4, p95: 17.2 },
      { p50: '6-8', p85: '15+', p95: '15+' },
    )
    const l = await within(el).findByRole('row', { name: /^15\+/ })
    expect(l.textContent).toContain('16 dias úteis')
  })

  it('K-684 P50 e P85 na mesma faixa mostram cada um o seu rótulo', async () => {
    const el = await tabelaK684(
      { p50: 11.6, p85: 11.7, p95: 15 },
      { p50: '9-11', p85: '9-11', p95: '15+' },
    )
    const l = await within(el).findByRole('row', { name: /^9-11/ })
    expect(l.textContent).toContain('11,6 dias úteis')
    expect(l.textContent).toContain('11,7 dias úteis')
  })

  it('QA-05 marca fora das faixas: não inventa marca nem cauda e não quebra o cartão', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '99-100', p85: '98-99', p95: '97+' },
      }),
    ])
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).queryByText('Tempo típico: 4 dias úteis')).not.toBeInTheDocument()
    expect(within(el).queryByText('Prazo seguro: 7 dias úteis')).not.toBeInTheDocument()
    expect(within(el).queryByText('Demoraram mais que o prazo seguro')).not.toBeInTheDocument()
  })

  it('QA-06 20 itens com valor mas sem faixasDasLinhas: histograma sem marcas, sem cauda', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
      }),
    ])
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).queryByText('Tempo típico: 4 dias úteis')).not.toBeInTheDocument()
    expect(within(el).queryByText('Demoraram mais que o prazo seguro')).not.toBeInTheDocument()
  })

  it('QA-07 teclado e leitor de tela: a tabela equivalente abre pelo teclado e o botão tem nome; o gráfico não prende o foco', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '6-8', p95: '9+' },
      }),
    ])
    const botao = within(el).getAllByRole('button', { name: 'Ver como tabela' })[0] as HTMLElement
    botao.focus()
    await userEvent.keyboard('{Enter}')
    expect(
      await within(el).findByRole('columnheader', { name: 'Marcas e cauda' }),
    ).toBeInTheDocument()
    expect(within(el).getAllByRole('table').length).toBeGreaterThanOrEqual(2)
    const tabulaveis = within(el)
      .getByTestId('o3-histograma')
      .querySelectorAll('svg [tabindex]:not([tabindex="-1"])')
    expect(tabulaveis.length).toBe(0)
    // o gráfico tem descrição para leitor de tela
    expect(
      within(el).getAllByText(
        /Quantos itens ficaram prontos em cada faixa de dias úteis \(Melhoria\)/,
      ).length,
    ).toBeGreaterThan(0)
  })

  it('QA-08 Incidente (1 a 19) e Melhoria (20+) alternam por aba sem vazar selo, marcas e base de um para o outro', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '6-8', p95: '9+' },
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
    ])
    await userEvent.click(within(el).getByRole('tab', { name: /Incidente/ }))
    expect((await within(el).findAllByTestId('selo-amostra-pequena')).length).toBeGreaterThan(0)
    await userEvent.click(within(el).getByRole('tab', { name: /Melhoria/ }))
    await waitFor(() =>
      expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument(),
    )
    expect(within(el).getByTestId('o3-base')).toHaveTextContent('Base: 21 itens')
  })
  it('QA-09 só o que vem depois da faixa do prazo seguro é cauda: a faixa do próprio prazo e as anteriores não', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '3-5', p95: '9+' },
      }),
    ])
    await userEvent.click(
      within(el).getAllByRole('button', { name: 'Ver como tabela' })[0] as HTMLElement,
    )
    for (const f of [/^0-2/, /^3-5/]) {
      expect((await within(el).findByRole('row', { name: f })).textContent).not.toContain(
        'Demoraram mais',
      )
    }
    for (const f of [/^6-8/, /^9\+/]) {
      expect((await within(el).findByRole('row', { name: f })).textContent).toContain(
        'Demoraram mais',
      )
    }
  })

  it('QA-10 linhas das faixas sem valor dos percentis: histograma sem marcas, sem quebrar', async () => {
    const el = await abrir([
      classe('Melhoria', 5, insuf(5), {
        faixasDiasAmostraPequena: { n: 5, valor: FAIXAS },
        faixasDasLinhasAmostraPequena: { n: 5, valor: { p50: '0-2', p85: '6-8', p95: '9+' } },
      }),
    ])
    expect(within(el).getByTestId('o3-histograma')).toBeInTheDocument()
    expect(within(el).queryByText(/Tempo típico:/)).not.toBeInTheDocument()
  })

  it('QA-11 o n do selo e o n da base são o mesmo número, o da amostra pequena', async () => {
    const el = await abrir([
      classe(
        'Melhoria',
        7,
        { ...insuf(7), valor: { p50: 2, p85: 3, p95: 4, media: 3 } },
        {
          faixasDiasAmostraPequena: { n: 5, valor: FAIXAS.slice(0, 2) },
          faixasDasLinhasAmostraPequena: { n: 5, valor: { p50: '0-2', p85: '3-5', p95: '3-5' } },
        },
      ),
    ])
    expect(within(el).getAllByTestId('selo-amostra-pequena')[0]).toHaveTextContent('5 itens')
    expect(within(el).getByTestId('o3-base')).toHaveTextContent('Base: 5 itens')
  })

  it('QA-12 duas linhas verticais com traços diferentes, um tracejado e outro sólido', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '6-8', p95: '9+' },
      }),
    ])
    await waitFor(() => expect(el.querySelectorAll('.recharts-reference-line').length).toBe(2))
    const tracos = [...el.querySelectorAll('.recharts-reference-line line')].map((l) =>
      l.getAttribute('stroke-dasharray'),
    )
    expect(tracos).toHaveLength(2)
    expect(tracos.filter((t) => t === '6 4')).toHaveLength(1)
  })

  it('QA-13 1 a 19 itens com valor (11a): marcas e frase aparecem, e o selo da base não diz "amostra insuficiente"', async () => {
    const el = await abrir([
      classe(
        'Incidente',
        5,
        { ...insuf(5), valor: { p50: 2, p85: 3, p95: 4, media: 3 } },
        {
          faixasDiasAmostraPequena: { n: 5, valor: FAIXAS.slice(0, 2) },
          faixasDasLinhasAmostraPequena: { n: 5, valor: { p50: '0-2', p85: '3-5', p95: '3-5' } },
        },
      ),
    ])
    expect(within(el).getAllByText('Tempo típico: 2 dias úteis').length).toBeGreaterThan(0)
    expect(within(el).getByTestId('leitura-O3')).toHaveTextContent(
      'Incidente: 50 de cada 100 itens ficam prontos em até 2 dias úteis; 85 de cada 100 itens ficam prontos em até 3 dias úteis.',
    )
    expect(within(el).getByTestId('base-O3')).not.toHaveTextContent(/insuficiente/i)
  })
  it('QA-14 P85 igual nas duas janelas: "ficou igual"; e o número do prazo seguro leva o nome do nível', async () => {
    const el = await abrir([
      classe('Melhoria', 21, ok(21, { p50: 4, p85: 7, p95: 12, media: 6 }), {
        faixasDias: FAIXAS,
        faixasDasLinhas: { p50: '0-2', p85: '6-8', p95: '9+' },
        variacaoP85: { status: 'ok', atual: 7, anterior: 7, variacaoPct: 0, janelaAnterior: J },
      }),
    ])
    expect(within(el).getByTestId('o3-variacao')).toHaveTextContent(
      '7 dias úteis antes, 7 dias úteis agora: o prazo seguro ficou igual.',
    )
    expect(within(el).getAllByText('Prazo seguro · dias úteis').length).toBeGreaterThan(0)
  })
})
