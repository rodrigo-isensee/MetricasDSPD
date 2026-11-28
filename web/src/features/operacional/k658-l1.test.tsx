// K-658 L1 (regra 4a/11a): O9 e O10 mostram o valor do servidor de 1 a 19 itens, sempre com o selo de
// amostra pequena e o n; sem valor, só o aviso. Casos (a) a (e) do plano 115-k658, seção 3.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { cloneElement, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, JANELA, insuf, ok } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { NOTAS_OPERACIONAL } from './notas'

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
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}
const URL = '/operacional?cadencia=semanal'
const p = (a: number, b: number, c: number) => ({ p50: a, p85: b, p95: c })
const f = (r: string, min: number, max: number, contagem: number) => ({
  rotulo: r,
  min,
  max,
  contagem,
})
const valorO9 = {
  cliente: p(101, 202, 303),
  equipe: p(41, 52, 63),
  ciclo: p(7, 8, 9),
  distanciaClienteCicloP50: 94,
}
const histO9 = {
  cliente: [f('0-50', 0, 50, 7)],
  equipe: [f('0-20', 0, 20, 9)],
  ciclo: [f('0-10', 0, 10, 15)],
}
/** Tipo com n itens; `com` diz se o servidor mandou o valor junto do envelope "insuficiente". */
type Par2 = { p50: number; p85: number }
type Mes = {
  mes: string
  n: number
  cliente: Par2 | null
  equipe: Par2 | null
  ciclo: Par2 | null
  cicloAmostraPequena?: { n: number; valor: Par2 }
}
const classe = (n: number, com: boolean, serieMensal: Mes[] = []) => ({
  tipo: 'Defeito em produção',
  n,
  relogios: n >= 20 ? ok(n, valorO9) : { ...insuf(n), ...(com ? { valor: valorO9 } : {}) },
  histogramas: n >= 20 ? ok(n, histO9) : { ...insuf(n), ...(com ? { valor: histO9 } : {}) },
  serieMensal,
})
const dtoO9 = (c: ReturnType<typeof classe>) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  classes: [c],
})

describe('K-658 L1, O9: relógios de 1 a 19 itens', () => {
  it('(a) n = 16 com valor: números do servidor, selo de amostra pequena e o n', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe(16, true)) }))
    const el = await cartao('O9')
    const tab = within(el).getByTestId('tabela-O9-relogios')
    expect(tab).toHaveTextContent('101')
    expect(tab).toHaveTextContent('202')
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 16 itens',
    )
    expect(within(el).getByTestId('leitura-O9')).toHaveTextContent(
      'No tempo típico (P50) de Defeito em produção, o pedido leva 101 dias úteis',
    )
    expect(within(el).getByTestId('leitura-O9')).not.toHaveTextContent(/ainda não aparecem/)
    // A1: a frase termina com o aviso e o n.
    expect(within(el).getByTestId('leitura-O9').textContent).toMatch(/Amostra pequena: 16 itens\.$/)
    // A2: com valor, o cartão não ganha a base insuficiente e a aba não leva a marca de sem valor.
    expect(el.querySelector('[data-variante="insuficiente"]')).toBeNull()
    expect(within(el).getByRole('tab', { name: /Defeito em produção/ })).not.toHaveTextContent(
      /amostra pequena/,
    )
    // A4: o selo do cabeçalho leva o aviso.
    expect(within(el).getByText(/Antes do compromisso/)).toHaveTextContent(
      /dias úteis \(amostra pequena\)/,
    )
  })

  it('(b) sem valor: só o aviso com o n, nenhum número de relógio', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe(16, false)) }))
    const el = await cartao('O9')
    expect(within(el).queryByTestId('tabela-O9-relogios')).toBeNull()
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(el).getByTestId('leitura-O9')).toHaveTextContent(
      'Defeito em produção: amostra pequena, 16 itens.',
    )
    expect(within(el).getByTestId('amostra-insuficiente-O9')).toHaveTextContent('16')
    expect(el.querySelector('[data-variante="insuficiente"]')).not.toBeNull()
    expect(within(el).getByRole('tab', { name: /Defeito em produção/ })).toHaveTextContent(
      /amostra pequena/,
    )
  })

  it('(c) n = 20: sem selo de amostra pequena', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe(20, true)) }))
    const el = await cartao('O9')
    expect(within(el).getByTestId('tabela-O9-relogios')).toBeInTheDocument()
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('(d) n = 1 com valor: selo no singular', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(classe(1, true)) }))
    const el = await cartao('O9')
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 item.',
    )
  })

  it('série mensal: o irmão aparece com "amostra pequena" e o n do mês; sem irmão, traço', async () => {
    const c = classe(25, true, [
      {
        mes: '2026-08',
        n: 3,
        cliente: null,
        equipe: null,
        ciclo: null,
        cicloAmostraPequena: { n: 3, valor: { p50: 5, p85: 6 } },
      },
      { mes: '2026-09', n: 0, cliente: null, equipe: null, ciclo: null },
    ])
    renderizarApp(URL, new FonteFixa({ O9: dtoO9(c) }))
    const el = await cartao('O9')
    const men = within(el).getByTestId('tabela-O9-mensal')
    expect(men).toHaveTextContent('5 (amostra pequena: 3 itens)')
    expect(men).toHaveTextContent('6 (amostra pequena: 3 itens)')
    // A5: o mês sem irmão tem traço em todas as células de valor.
    const linha = within(men)
      .getAllByRole('row')
      .find((l) => /set\/2026/.test(l.textContent))
    const celulas = within(linha as HTMLElement).getAllByRole('cell')
    expect(celulas.slice(-6).map((x) => x.textContent)).toEqual(Array(6).fill('-'))
  })

  it('(e) a nota do cartão não fala em "itens mínimos"', () => {
    expect(JSON.stringify(NOTAS_OPERACIONAL.O9)).not.toMatch(/itens mínimos/)
    expect(JSON.stringify(NOTAS_OPERACIONAL.O10)).not.toMatch(/itens mínimos/)
  })
})

describe('K-658 L1, O10: idade do backlog de 1 a 19 itens', () => {
  const faixas = [f('0-30', 0, 30, 5), f('181-365', 181, 365, 2)]
  const base = (n: number, com: boolean, serie: object[]) => ({
    ...COMUM,
    referencia: '2026-10-09',
    evolucao: [{ tipo: 'Incidente', serie }],
    statusMeta: 'fora',
    acimaDe180: { time: 2, cliente: 0 },
    time: {
      n,
      histograma:
        n >= 20 ? ok(n, { faixas }) : { ...insuf(n), ...(com ? { valor: { faixas } } : {}) },
    },
    cliente: { n: 0, histograma: insuf(0) },
  })

  it('(a) n = 7 com valor: histograma e evolução com o irmão, selo e n', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: base(7, true, [
          {
            mes: '2026-09',
            n: 3,
            p50: null,
            p85: null,
            p50AmostraPequena: { n: 3, valor: 40 },
            p85AmostraPequena: { n: 3, valor: 120 },
          },
        ]),
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 7 itens',
    )
    expect(within(el).getByText('181-365')).toBeInTheDocument()
    expect(within(el).queryByTestId('amostra-insuficiente-O10-time')).toBeNull()
    expect(within(el).getByTestId('o10-meses-pequenos')).toHaveTextContent(
      'Amostra pequena em set/2026 (3 itens).',
    )
  })

  it('mês só com o irmão do P85 (P50 sem irmão) entra na lista e o ponto é plotado', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: base(7, true, [
          {
            mes: '2026-08',
            n: 4,
            p50: null,
            p85: null,
            p85AmostraPequena: { n: 4, valor: 333 },
          },
          { mes: '2026-09', n: 30, p50: 20, p85: 50 },
        ]),
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getByTestId('o10-meses-pequenos')).toHaveTextContent(
      'Amostra pequena em ago/2026 (4 itens).',
    )
    // O P85 do irmão é o ponto plotado (tabela de dados do gráfico).
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const evolucao = within(el)
      .getAllByRole('table')
      .find((t) => /333/.test(t.textContent))
    expect(evolucao).toBeDefined()
  })

  it('mês com P50 normal e só o irmão do P85 entra na lista', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: base(7, true, [
          { mes: '2026-08', n: 4, p50: 15, p85: null, p85AmostraPequena: { n: 4, valor: 333 } },
        ]),
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getByTestId('o10-meses-pequenos')).toHaveTextContent(
      'Amostra pequena em ago/2026 (4 itens).',
    )
  })

  it('(b) sem valor: só o aviso com o n, sem histograma nem evolução', async () => {
    renderizarApp(URL, new FonteFixa({ O10: base(7, false, []) }))
    const el = await cartao('O10')
    expect(within(el).getByTestId('amostra-insuficiente-O10-time')).toHaveTextContent('7')
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(el).queryByText('181-365')).toBeNull()
  })

  it('(c) n = 20: sem selo', async () => {
    renderizarApp(URL, new FonteFixa({ O10: base(20, true, []) }))
    const el = await cartao('O10')
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(el).queryByTestId('o10-meses-pequenos')).toBeNull()
  })

  it('(d) n = 1 com valor: selo no singular', async () => {
    renderizarApp(URL, new FonteFixa({ O10: base(1, true, []) }))
    const el = await cartao('O10')
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 item.',
    )
  })
})
