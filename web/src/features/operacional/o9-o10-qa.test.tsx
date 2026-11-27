// QA do K-605 L1 (113, E18.41): O9 para leigos e O10 só com a visão do time.
// Obrigações: decisões do dono 2026-11-24 (linha mensal do O9 fora, tabela fica; O10 só visão do time),
// "nenhum dado do contrato some da tela", seletor por teclado e leitor de tela, frase nas faixas 0, 1 a 19 e 20+.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, JANELA, insuf, ok } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}
const URL = '/operacional?cadencia=semanal'
const f = (r: string, min: number, max: number, contagem: number) => ({
  rotulo: r,
  min,
  max,
  contagem,
})
const faixasCli = [f('0-50', 0, 50, 7), f('51-100', 51, 100, 13)]
const faixasEq = [f('0-20', 0, 20, 9), f('21-40', 21, 40, 11)]
const faixasCic = [f('0-10', 0, 10, 15), f('11-20', 11, 20, 5)]
const p = (a: number, b: number, c: number) => ({ p50: a, p85: b, p95: c })
const p2 = (a: number, b: number) => ({ p50: a, p85: b })

const classe = (tipo: string, n: number) => ({
  tipo,
  n,
  relogios:
    n >= 20
      ? ok(n, {
          cliente: p(101, 202, 303),
          equipe: p(41, 52, 63),
          ciclo: p(7, 8, 9),
          distanciaClienteCicloP50: 94,
        })
      : insuf(n),
  histogramas:
    n >= 20 ? ok(n, { cliente: faixasCli, equipe: faixasEq, ciclo: faixasCic }) : insuf(n),
  serieMensal:
    n >= 20
      ? [
          { mes: '2026-07', n: 3, cliente: null, equipe: p2(33, 34), ciclo: null },
          { mes: '2026-08', n: 9, cliente: p2(111, 112), equipe: null, ciclo: p2(5, 6) },
          { mes: '2026-09', n: 8, cliente: p2(121, 122), equipe: p2(43, 44), ciclo: p2(1, 2) },
        ]
      : [],
})
const dtoO9 = (...cs: ReturnType<typeof classe>[]) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  classes: cs,
})

describe('QA O9 (E18.41)', () => {
  it('nenhum número do contrato some: 9 percentis dos relógios e 12 da série mensal, null vira traço', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe('Melhoria', 20)) }))
    const el = await cartao('O9')
    const rel = within(el).getByTestId('tabela-O9-relogios')
    const linhas = within(rel).getAllByRole('row').slice(1)
    const cel = linhas.map((l) =>
      within(l)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    )
    expect(cel).toEqual([
      expect.arrayContaining(['101', '202', '303']),
      expect.arrayContaining(['41', '52', '63']),
      expect.arrayContaining(['7', '8', '9']),
    ])
    const men = within(el).getByTestId('tabela-O9-mensal')
    const l2 = within(men).getAllByRole('row').slice(1)
    expect(l2).toHaveLength(3)
    const v = l2.map((l) =>
      within(l)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    )
    // colunas: mês, pedido p50/p85, compromisso p50/p85, início p50/p85
    expect(v).toEqual([
      ['-', '-', '33', '34', '-', '-'],
      ['111', '112', '-', '-', '5', '6'],
      ['121', '122', '43', '44', '1', '2'],
    ])
    // o mês é cabeçalho de linha; as 6 colunas de dados trazem relógio e percentil no nome
    expect(within(men).getAllByRole('columnheader')).toHaveLength(7)
  })

  it('os 3 histogramas continuam alcançáveis (nada do contrato some): cada opção troca título e dados', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe('Melhoria', 20)) }))
    const el = await cartao('O9')
    const rotuloFaixa = { cliente: '51-100', equipe: '21-40', ciclo: '11-20' }
    const sel = within(el).getByRole('combobox', { name: 'Ver o histograma de:' })
    const opcoes = within(sel)
      .getAllByRole('option')
      .map((o) => o.textContent)
    expect(opcoes).toEqual(['do pedido', 'da saída da fila', 'do compromisso'])
    expect(sel).toHaveValue('ciclo')
    for (const [chave, sufixo, p85] of [
      ['cliente', '(Cliente)', '202'],
      ['equipe', '(Equipe)', '52'],
      ['ciclo', '(Ciclo)', '8'],
    ] as const) {
      await userEvent.selectOptions(sel, chave)
      expect(el.textContent).toContain(rotuloFaixa[chave]) // faixas do relógio escolhido, não de outro
      expect(within(el).getByRole('heading', { level: 4 })).toHaveTextContent(sufixo)
      expect(
        within(el).getByText(`85 de cada 100 itens terminaram em até ${p85} dias úteis.`),
      ).toBeInTheDocument()
    }
  })

  // K-638 (review A6 do L1): a descrição do histograma usa o rótulo do relógio escolhido, não a chave crua (cliente, equipe, ciclo).
  it('a descrição do histograma muda com o seletor e traz o rótulo do relógio e o tipo, não a chave crua', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe('Melhoria', 20)) }))
    const el = await cartao('O9')
    const sel = within(el).getByRole('combobox', { name: 'Ver o histograma de:' })
    const detalhes = within(el).getByTestId('o9-detalhes')
    await userEvent.click(
      within(el).getAllByRole('button', { name: 'Ver como tabela' })[0] as HTMLElement,
    )
    for (const [chave, rotulo] of [
      ['ciclo', 'Do compromisso à entrega (Ciclo)'],
      ['cliente', 'Do pedido à entrega (Cliente)'],
      ['equipe', 'Da saída da fila (backlog) à entrega (Equipe)'],
    ] as const) {
      await userEvent.selectOptions(sel, chave)
      expect(
        within(detalhes).getByText(`Histograma de ${rotulo} (Melhoria) (faixas em dias úteis)`),
      ).toBeInTheDocument()
    }
    expect(within(detalhes).queryByText(/Histograma de (cliente|equipe|ciclo)\b/)).toBeNull()
  })

  it('teclado e leitor de tela: seletor com nome acessível, seta troca, "Ver detalhes" é summary nativo', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe('Melhoria', 20)) }))
    const el = await cartao('O9')
    const det = within(el).getByTestId<HTMLDetailsElement>('o9-detalhes')
    expect(det.open).toBe(false)
    const resumo = within(det).getByText('Ver detalhes')
    expect(resumo.tagName).toBe('SUMMARY')
    // summary nativo: focável por Tab e ativado por Enter/Espaço pelo navegador (jsdom não simula; vale o clique)
    expect(resumo).not.toHaveAttribute('tabindex', '-1')
    await userEvent.click(resumo)
    expect(det.open).toBe(true)
    const sel = within(el).getByRole('combobox', { name: 'Ver o histograma de:' })
    sel.focus()
    expect(sel).toHaveFocus()
    expect(sel.tagName).toBe('SELECT') // nativo: setas/teclas do navegador, sem script de teclado próprio
    // alternativa em tabela para leitor de tela
    expect(within(el).getByRole('button', { name: 'Ver como tabela' })).toBeInTheDocument()
  })

  it('frase por faixa de itens: 0 e 1 a 19 sem percentis (frase de fallback); 20 com a frase completa; sem gráfico de linhas', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O9: dtoO9(
          classe('Melhoria', 20),
          classe('Incidente', 19),
          classe('Requisição', 1),
          classe('Bug interno', 0),
        ),
      }),
    )
    const el = await cartao('O9')
    expect(within(el).getByTestId('leitura-O9')).toHaveTextContent(
      'No tempo típico (P50) de Melhoria, o pedido leva 101 dias úteis do pedido à entrega; 41 desde que o item saiu da fila (backlog); 7 desde que a equipe se comprometeu. Ou seja, 94 dos 101 dias passam antes do compromisso.',
    )
    expect(within(el).queryByRole('img', { name: /mês a mês|Série mensal/i })).toBeNull()
    for (const [tipo, n] of [
      ['Incidente', 19],
      ['Requisição', 1],
      ['Bug interno', 0],
    ] as const) {
      const abas = within(el).getAllByRole('tab')
      const aba = abas.find((a) => a.textContent.includes(tipo))
      expect(aba, tipo).toBeDefined()
      await userEvent.click(aba!)
      expect(await within(el).findByTestId('leitura-O9')).toHaveTextContent(
        `${tipo}: amostra pequena, ${n} ${n === 1 ? 'item' : 'itens'}. Use com cuidado; os relógios ainda não aparecem.`,
      )
      expect(within(el).queryByTestId('tabela-O9-relogios')).toBeNull()
      expect(within(el).queryByTestId('o9-detalhes')).toBeNull()
      expect(el.textContent).not.toContain('Antes do compromisso')
    }
  })

  it('sem nenhuma classe: o cartão não quebra', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9() }))
    const el = await cartao('O9')
    expect(within(el).queryByTestId('tabela-O9-relogios')).toBeNull()
  })
})

describe('QA O10 só com a visão do time (E18.41)', () => {
  const faixas = [f('0-30', 0, 30, 5), f('181-365', 181, 365, 4)]
  const ev = [{ tipo: 'Melhoria', serie: [{ mes: '2026-09', n: 25, p50: 40, p85: 120 }] }]
  const base = {
    ...COMUM,
    base: { ...COMUM.base, complemento: { n: 125, unidade: 'na visão do cliente' } },
    referencia: '2026-10-09',
    evolucao: ev,
    statusMeta: 'fora',
  }
  const sem = (el: HTMLElement) => {
    expect(el.textContent).not.toMatch(/cliente|alguém de fora/i)
  }
  it.each([
    ['n=0', 0, insuf(0)],
    ['n=19', 19, insuf(19)],
    ['n=20', 20, ok(20, { faixas })],
  ])(
    '%s: nenhuma menção ao cliente na tela, mesmo com o contrato trazendo o lado do cliente',
    async (_r, n, h) => {
      renderizarApp(
        URL,
        new FonteFixa({
          O10: {
            ...base,
            acimaDe180: { time: n === 0 ? 0 : 1, cliente: 77 },
            time: { n, histograma: h },
            cliente: { n: 55, histograma: ok(55, { faixas }) },
          },
        }),
      )
      const el = await cartao('O10')
      expect(within(el).getByTestId('selos-O10')).toHaveTextContent(`${n} itens não iniciados em`)
      expect(within(el).queryByText('77')).toBeNull()
      expect(within(el).queryByTestId('o10-cliente-180')).toBeNull()
      expect(within(el).queryByTestId('amostra-insuficiente-O10-cliente')).toBeNull()
      expect(within(el).getByTestId('leitura-O10')).toHaveTextContent(
        n === 0
          ? '0 itens estão parados há mais de 180 dias.'
          : '1 item está parado há mais de 180 dias.',
      )
      sem(el)
    },
  )
  it('n=20: o histograma do time mostra a faixa 181-365 (dado do contrato não some)', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: {
          ...base,
          acimaDe180: { time: 4, cliente: 0 },
          time: { n: 20, histograma: ok(20, { faixas }) },
          cliente: { n: 20, histograma: ok(20, { faixas }) },
        },
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getAllByRole('heading', { level: 4 })).toHaveLength(1)
    expect(within(el).getByTestId('o10-time-180')).toHaveTextContent('4')
  })
})
