// K-879 (review A1 do K-605 L7): a frase do O7 e a tabela da meta dizem "(em Outros tipos)" junto do nome do tipo que
// no gráfico está reunido; tipo que aparece na legenda não leva o complemento.
import { screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO7 } from './components/CartaoO7'
import { metaMensalDoDado } from '@/test/o7-meta-fixture'

vi.setConfig({ testTimeout: 45000 })

vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  const { cloneElement } = await import('react')
  return {
    ...real,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Mes = { mes: string; entrada: number; saida: number; emAndamento: boolean }
type Tipo = { tipo: string; entrou: number; saiu: number; meses: Mes[] }
const dto = (tipos: Tipo[]) => (r: { porTipo: unknown[]; metaMensal?: unknown }) => {
  r.metaMensal = metaMensalDoDado(tipos)
  r.porTipo = tipos.map((t) => ({
    ...t,
    saldoPeriodo: t.entrou - t.saiu,
    saldoAcumulado: t.entrou - t.saiu,
    situacao: 'estavel',
    entradaAcimaDaSaidaNosMeses: t.meses.some((m) => m.entrada > m.saida),
  }))
}
const mes = (entrada: number, saida: number): Mes => ({
  mes: '2026-08',
  entrada,
  saida,
  emAndamento: false,
})
const tipo = (n: number, entrada: number, saida: number): Tipo => ({
  tipo: `Tipo${n}`,
  entrou: entrada,
  saiu: saida,
  meses: [mes(entrada, saida)],
})
const montar = async (tipos: Tipo[]) => {
  renderizarCartao(<CartaoO7 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ O7: dto(tipos) }),
  })
  const el = await screen.findByTestId('metrica-O7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
// Tipo1 a Tipo5 ficam na legenda (maior volume); Tipo6 e Tipo7 ficam em "Outros tipos".
const grandes = (falha?: number): Tipo[] =>
  [1, 2, 3, 4, 5].map((n) => (n === falha ? tipo(n, 50, 30) : tipo(n, 40, 40)))

describe('K-879 A1: tipo reunido em Outros tipos é dito como tal', () => {
  it('a frase e a tabela da meta dizem "Tipo7 (em Outros tipos)"', async () => {
    const el = await montar([...grandes(), tipo(6, 10, 10), tipo(7, 6, 2)])
    const frase = within(el).getByTestId('o7-leitura-meta')
    expect(frase).toHaveTextContent('em: Tipo7 (em Outros tipos).')
    expect(within(el).getByTestId('leitura-O7')).toHaveTextContent('em: Tipo7 (em Outros tipos).')
    expect(within(el).getByTestId('tabela-O7-meta-mes')).toHaveTextContent(
      'Tipo7 (em Outros tipos)',
    )
  })
  it('tipo que está na legenda não leva o complemento, nem quando o reunido falha junto', async () => {
    const el = await montar([...grandes(2), tipo(6, 10, 10), tipo(7, 6, 2)])
    const frase = within(el).getByTestId('o7-leitura-meta').textContent
    expect(frase).toContain('Tipo2, Tipo7 (em Outros tipos).')
    expect(frase).not.toContain('Tipo2 (em')
  })
  it('com 6 tipos ou menos nada é reunido e nenhum nome leva o complemento', async () => {
    const el = await montar([...grandes(), tipo(6, 6, 2)])
    expect(within(el).getByTestId('o7-leitura-meta')).toHaveTextContent('em: Tipo6.')
    expect(el.textContent).not.toContain('(em Outros tipos)')
  })
})
