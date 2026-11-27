import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import {
  COMUM,
  FonteAjustada,
  FonteFixa,
  J,
  JANELA,
  insuf,
  ok,
} from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

const URL = '/operacional?cadencia=semanal'
// Bloqueados e O2 só existem na visão diária.
const URL_DIARIA = '/operacional?cadencia=diaria'
const abrir = async (c: string, dto: unknown) => {
  renderizarApp(URL, new FonteFixa({ [c]: dto }))
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}
const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getByRole('rowheader').textContent)

const classe = (tipo: string, n: number, est: unknown) => ({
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
})
const o3 = {
  ...COMUM,
  janelaPercentis: JANELA,
  classes: [
    classe('Melhoria', 30, ok(30, { p50: 4, p85: 7, p95: 12, media: 6 })),
    classe('Incidente', 25, ok(25, { p50: 5, p85: 12, p95: 20, media: 9 })),
    // Amostra pequena com o maior número de itens da lista: não entra na escala da barra e vai ao fim.
    classe('Requisição', 90, { ...insuf(19), valor: { p50: 1, p85: 1, p95: 1, media: 1 } }),
  ],
}

describe('pedido 114, L4a: O3 ordena e desenha a barra', () => {
  it('ordena por P85 em número (não em texto), com a amostra pequena sempre no fim', async () => {
    const u = userEvent.setup()
    const el = await abrir('O3', o3)
    const tabela = within(el).getByTestId('tabela-O3-resumo')
    expect(primeiraColuna(tabela)).toEqual(['Melhoria', 'Incidente', 'Requisição'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por P85 (dias úteis)' }))
    expect(primeiraColuna(tabela)).toEqual(['Melhoria', 'Incidente', 'Requisição'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por P85 (dias úteis)' }))
    expect(primeiraColuna(tabela)).toEqual(['Incidente', 'Melhoria', 'Requisição'])
  })

  it('a barra de Itens ignora a amostra pequena na escala e não a desenha nela', async () => {
    const el = await abrir('O3', o3)
    const barras = within(within(el).getByTestId('tabela-O3-resumo')).getAllByTestId('barra-celula')
    expect(barras).toHaveLength(2)
    const largura = (b: HTMLElement) =>
      (b.querySelector('[aria-hidden="true"] > span') as HTMLElement).style.width
    expect(largura(barras[0]!)).toBe('100%')
    expect(largura(barras[1]!).startsWith('83.3')).toBe(true)
  })
})

describe('pedido 114, L4a: O7 ordena pelo número, não pelo texto', () => {
  const mes = (m: string) => ({
    mes: m,
    emAndamento: false,
    entrada: 1,
    saida: 1,
    saldoAcumulado: 0,
  })
  const tipo = (t: string, entrou: number, saiu: number, acum: number) => ({
    tipo: t,
    entrou,
    saiu,
    saldoPeriodo: entrou - saiu,
    saldoAcumulado: acum,
    situacao: 'estavel',
    entradaAcimaDaSaidaNosMeses: false,
    entradaAcimaDaSaidaNoTrimestre: false,
    meses: [mes('2026-08'), mes('2026-09')],
  })
  const o7 = {
    ...COMUM,
    base: { n: 30, unidade: 'cards', janela: J },
    mesesExibidos: 6,
    totais: { entrou: 30, saiu: 20 },
    porTipo: [tipo('Melhoria', 10, 3, 7), tipo('Incidente', 9, 9, 10), tipo('Bug', 11, 8, -12)],
  }

  it('Saldo acumulado crescente põe o negativo primeiro; Entrou crescente põe 9 antes de 10', async () => {
    const u = userEvent.setup()
    const el = await abrir('O7', o7)
    const tabela = within(el).getByTestId('tabela-O7-resumo')
    expect(primeiraColuna(tabela)).toEqual(['Melhoria', 'Incidente', 'Bug'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Saldo acumulado' }))
    expect(primeiraColuna(tabela)).toEqual(['Bug', 'Melhoria', 'Incidente'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Entrou' }))
    expect(primeiraColuna(tabela)).toEqual(['Incidente', 'Melhoria', 'Bug'])
  })
})

describe('pedido 114, L4a2: Bloqueados troca o Expandir pelo seletor e ordena pelo número', () => {
  const itens = (x: { itens: Record<string, unknown>[] }) => {
    const modelo = x.itens[0] as Record<string, unknown>
    const dias = [9, 30, 10, 4, 12, 7, 2, 15, 11, 6, 3, 8]
    x.itens = dias.map((d, i) => ({
      ...modelo,
      cardId: `B${String(i).padStart(2, '0')}`,
      titulo: 'x',
      bloqueadoHaDiasUteis: d,
      // sem fornecedor: o traço vai ao fim em qualquer sentido
      fornecedor: i === 6 ? null : `Forn ${i}`,
    }))
  }

  it('sem Expandir; seletor com 10 linhas por padrão e rodapé com o total', async () => {
    renderizarApp(URL_DIARIA, new FonteAjustada({ BLOQUEADOS: itens }))
    const el = await screen.findByTestId('metrica-BLOQUEADOS')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(within(el).queryByTestId('expandir-BLOQUEADOS')).toBeNull()
    expect(within(el).getByLabelText('Linhas visíveis')).toHaveValue('10')
    expect(within(el).getByText('Mostrando 10 de 12 itens')).toBeVisible()
  })

  it('Bloqueado há ordena em número (9 antes de 10) e o sem fornecedor vai ao fim', async () => {
    const u = userEvent.setup()
    renderizarApp(URL_DIARIA, new FonteAjustada({ BLOQUEADOS: itens }))
    const el = await screen.findByTestId('metrica-BLOQUEADOS')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    const tabela = within(el).getByTestId('tabela-BLOQUEADOS')
    await u.click(within(tabela).getByRole('button', { name: /Ordenar por Bloqueado há/ }))
    expect(primeiraColuna(tabela)[0]).toMatch(/^B06/)
    expect(
      primeiraColuna(tabela)
        .slice(0, 3)
        .map((t) => t.slice(0, 3)),
    ).toEqual(['B06', 'B10', 'B03'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Fornecedor' }))
    expect(primeiraColuna(tabela).at(-1)).toMatch(/^B06/)
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Fornecedor' }))
    expect(primeiraColuna(tabela).at(-1)).toMatch(/^B06/)
  })

  it('K-783 A1: a legenda abre com a ordem de chegada e passa a dizer a coluna ordenada', async () => {
    const u = userEvent.setup()
    renderizarApp(URL_DIARIA, new FonteAjustada({ BLOQUEADOS: itens }))
    const el = await screen.findByTestId('metrica-BLOQUEADOS')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(
      within(el).getByRole('table', { name: /Ordem inicial: do mais antigo ao mais novo/ }),
    ).toBeInTheDocument()
    await u.click(within(el).getByRole('button', { name: 'Ordenar por Fornecedor' }))
    expect(within(el).queryByRole('table', { name: /Ordem inicial: do mais antigo/ })).toBeNull()
    expect(
      within(el).getByRole('table', {
        name: 'Itens bloqueados agora; ordenada por Fornecedor, crescente',
      }),
    ).toBeInTheDocument()
  })
})
