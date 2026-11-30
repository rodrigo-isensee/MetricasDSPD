import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS1 } from './components/CartaoS1'
import { CartaoS2 } from './components/CartaoS2'
import { CartaoS4 } from './components/CartaoS4'
import { CartaoS5 } from './components/CartaoS5'

// K-652 L4c-2 (121, E1.653): ordem numérica (CA-4, CA-7) e amostra insuficiente no fim (CA-8) em S1, S2, S4 e Motivos.
vi.setConfig({ testTimeout: 45000 })
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrir(ui: React.ReactElement, codigo: string, ajuste: (r: Qualquer) => void) {
  renderizarCartao(ui, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

/** Clica no botão da coluna e espera o aria-sort antes de ler a ordem (estável sob carga). */
async function ordenar(tabela: HTMLElement, coluna: string, sentido: 'ascending' | 'descending') {
  const botao = await within(tabela).findByRole('button', { name: `Ordenar por ${coluna}` })
  await userEvent.click(botao)
  await waitFor(() =>
    expect(
      within(tabela).getByRole('columnheader', {
        name: new RegExp(coluna.replace(/[()]/g, '\\$&')),
      }),
    ).toHaveAttribute('aria-sort', sentido),
  )
}

const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('rowheader')[0]?.textContent)

const janela = { inicio: '2026-07-18', fim: '2026-10-09', unidade: 'semanas', quantidade: 12 }

describe('K-652 L4c-2: ordenação nas tabelas da Sustentação', () => {
  it('S1: Tempo típico e Base ordenam em número e a linha de amostra insuficiente fica no fim nos dois sentidos', async () => {
    // P1 insuficiente com o menor tempo (0,5): sem o CA-8 ela abriria a ordem crescente.
    const med = (n: number, p50: number, status: 'ok' | 'insuficiente') => ({
      n,
      estatistica: {
        status,
        n,
        ...(status === 'ok' ? {} : { minimo: 20 }),
        valor: { p50, p85: p50 + 1, p95: p50 + 2, media: p50 + 0.5 },
        janela,
      },
    })
    const el = await abrir(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, 'S1', (r) => {
      const dados = [
        med(9, 0.5, 'insuficiente'),
        med(100, 5, 'ok'),
        med(30, 3, 'ok'),
        med(21, 40, 'ok'),
        med(300, 1, 'ok'),
      ]
      r.prioridades.forEach((p: Qualquer, i: number) => {
        Object.assign(p.restauracao, dados[i])
      })
    })
    const t = within(el).getByTestId('tabela-S1-MTTR-detalhe')
    await ordenar(t, 'Tempo típico (P50)', 'ascending')
    expect(primeiraColuna(t)).toEqual(['P5', 'P3', 'P2', 'P4', 'P1'])
    await ordenar(t, 'Tempo típico (P50)', 'descending')
    expect(primeiraColuna(t)).toEqual(['P4', 'P2', 'P3', 'P5', 'P1'])
    await ordenar(t, 'Base', 'ascending')
    expect(primeiraColuna(t)).toEqual(['P4', 'P3', 'P2', 'P5', 'P1'])
    await ordenar(t, 'Base', 'descending')
    expect(primeiraColuna(t)).toEqual(['P5', 'P2', 'P3', 'P4', 'P1'])
  })

  it('S2: as colunas ordenam pelo percentual em número e a taxa de 1 a 19 chamados vai ao fim', async () => {
    const ok = (k: number, n: number, pct: number) => ({ taxa: { status: 'ok', k, n, pct } })
    const el = await abrir(<CartaoS2 filtros={FILTROS_SUSTENTACAO} />, 'S2', (r) => {
      const pa = [
        { taxa: { status: 'insuficiente', k: 14, n: 15, minimo: 20, pct: 93 } },
        ok(8, 100, 8),
        ok(50, 200, 25),
        ok(190, 200, 95),
        ok(75, 100, 75),
      ]
      const re = [
        { taxa: { status: 'insuficiente', k: 1, n: 12, minimo: 20, pct: 2 } },
        ok(90, 100, 90),
        ok(9, 100, 9),
        ok(100, 100, 100),
        ok(60, 100, 60),
      ]
      r.prioridades.forEach((p: Qualquer, i: number) => {
        p.primeiroAtendimento = { ...pa[i], statusMeta: 'fora' }
        p.restauracao = { ...re[i], statusMeta: 'fora' }
      })
    })
    const t = within(el).getByTestId('tabela-S2-detalhe')
    await ordenar(t, 'Primeiro atendimento', 'ascending')
    expect(primeiraColuna(t)).toEqual(['P2', 'P3', 'P5', 'P4', 'P1'])
    await ordenar(t, 'Primeiro atendimento', 'descending')
    expect(primeiraColuna(t)).toEqual(['P4', 'P5', 'P3', 'P2', 'P1'])
    await ordenar(t, 'Restauração', 'ascending')
    expect(primeiraColuna(t)).toEqual(['P3', 'P5', 'P2', 'P4', 'P1'])
    await ordenar(t, 'Restauração', 'descending')
    expect(primeiraColuna(t)).toEqual(['P4', 'P2', 'P5', 'P3', 'P1'])
  })

  it('S4: Chamados e Etapa P85 ordenam em número; o nível sem tempo de etapa vai ao fim', async () => {
    const tempo = (p50: number, p85: number) => ({
      status: 'ok',
      n: 25,
      valor: { p50, p85, p95: p85 + 1 },
      janela,
    })
    const el = await abrir(<CartaoS4 filtros={FILTROS_SUSTENTACAO} />, 'S4', (r) => {
      const p1 = r.prioridades[0]
      p1.n = 141
      p1.niveis = [
        { nivel: 'N1', n: 9, pct: 6.38, tempoEtapa: tempo(5, 20) },
        { nivel: 'N2', n: 100, pct: 70.92, tempoEtapa: tempo(3, 9) },
        { nivel: 'N3', n: 30, pct: 21.28, tempoEtapa: tempo(4, 15) },
        { nivel: 'Fornecedor', n: 2, pct: 1.42, tempoEtapa: null },
      ]
    })
    const t = within(el).getByTestId('tabela-S4-detalhe')
    await ordenar(t, 'Chamados', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Fornecedor', 'N1', 'N3', 'N2'])
    await ordenar(t, 'Chamados', 'descending')
    expect(primeiraColuna(t)).toEqual(['N2', 'N3', 'N1', 'Fornecedor'])
    await ordenar(t, 'Etapa: P85', 'ascending')
    expect(primeiraColuna(t)).toEqual(['N2', 'N3', 'N1', 'Fornecedor'])
    await ordenar(t, 'Etapa: P85', 'descending')
    expect(primeiraColuna(t)).toEqual(['N1', 'N3', 'N2', 'Fornecedor'])
  })

  it('S5 (Motivos): Chamados e % ordenam em número, "Não informado" sem percentual fica no fim e o rodapé não usa "itens"', async () => {
    const el = await abrir(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, 'S5', (r) => {
      const dados = [
        ['M9', 9, 9],
        ['M100', 100, 40],
        ['M30', 30, 20],
        ['M2', 2, 2],
        ['M60', 60, 25],
        ['Outro', 0, 0],
      ] as const
      r.motivos = dados.map(([motivo, n, pct]) => ({ motivo, n, pct }))
      r.naoInformado = 7
    })
    const t = within(el).getByTestId('tabela-S5-detalhe')
    expect(el).toHaveTextContent(/Mostrando \d+ de 7 motivos/)
    await ordenar(t, 'Chamados', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Outro', 'M2', 'Não informado', 'M9', 'M30', 'M60', 'M100'])
    await ordenar(t, 'Chamados', 'descending')
    expect(primeiraColuna(t)).toEqual(['M100', 'M60', 'M30', 'M9', 'Não informado', 'M2', 'Outro'])
    await ordenar(t, '%', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Outro', 'M2', 'M9', 'M30', 'M60', 'M100', 'Não informado'])
    await ordenar(t, '%', 'descending')
    expect(primeiraColuna(t)).toEqual(['M100', 'M60', 'M30', 'M9', 'M2', 'Outro', 'Não informado'])
  })
})
