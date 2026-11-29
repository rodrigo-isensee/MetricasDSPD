// K-878 (QA A3, A5 e A6 do K-605 L7): no O7, nulo não vira zero dentro de "Outros tipos", a meta mensal olha os tipos
// reais (também os reunidos) e a tabela-resumo vem antes da tabela da meta.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
const mes = (m: string, entrada: number, saida: number): Mes => ({
  mes: m,
  entrada,
  saida,
  emAndamento: false,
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

// Sete tipos: Tipo1 a Tipo5 ficam no gráfico (maior volume) e Tipo6 e Tipo7 vão para "Outros tipos".
const GRANDES: Tipo[] = [1, 2, 3, 4, 5].map((n) => ({
  tipo: `Tipo${n}`,
  entrou: 40,
  saiu: 40,
  meses: [mes('2026-08', 20, 20), mes('2026-09', 20, 20)],
}))

describe('K-878 A3: nulo dentro de Outros tipos não vira zero', () => {
  it('mês sem dado em todos os tipos reunidos: a célula é "—"; com dado em um só, vale o dele', async () => {
    const tipo6: Tipo = { tipo: 'Tipo6', entrou: 6, saiu: 6, meses: [mes('2026-09', 6, 6)] }
    const tipo7: Tipo = { tipo: 'Tipo7', entrou: 2, saiu: 2, meses: [mes('2026-09', 2, 2)] }
    const el = await montar([...GRANDES, tipo6, tipo7])
    await userEvent.click(within(el).getAllByRole('button', { name: /Ver como tabela/i })[0]!)
    const tabela = within(el).getByRole('table', {
      name: 'Entrada e saída por mês, empilhadas por tipo',
    })
    const colunas = [...tabela.querySelectorAll('thead th')].map((c) => c.textContent.trim())
    const coluna = colunas.findIndex((c) => c.includes('Outros tipos'))
    expect(coluna).toBeGreaterThan(0)
    const celula = (re: RegExp) => {
      const linha = within(tabela)
        .getAllByRole('row')
        .find((l) => re.test(l.textContent))!
      const cel = [...linha.querySelectorAll('th, td')].map((c) => c.textContent.trim())
      return cel[coluna]
    }
    expect(celula(/ago\S*\/2026 - entrada/i)).toBe('—')
    expect(celula(/ago\S*\/2026 - saída/i)).toBe('—')
    expect(celula(/set\S*\/2026 - entrada/i)).toBe('8')
  })
})

describe('K-878 A5: a meta do mês olha os tipos reais, também os de Outros tipos', () => {
  const tipo6: Tipo = {
    tipo: 'Tipo6',
    entrou: 10,
    saiu: 10,
    meses: [mes('2026-08', 5, 5), mes('2026-09', 5, 5)],
  }
  const tipo7: Tipo = {
    tipo: 'Tipo7',
    entrou: 6,
    saiu: 2,
    meses: [mes('2026-08', 5, 1), mes('2026-09', 1, 1)],
  }
  it('tipo reunido com entrada acima da saída: o mês não cumpre a meta e o nome é o do tipo real', async () => {
    const el = await montar([...GRANDES, tipo6, tipo7])
    const meta = within(el).getByTestId('tabela-O7-meta-mes')
    const linhas = within(meta)
      .getAllByRole('row')
      .map((l) => [...l.querySelectorAll('td')].map((c) => c.textContent.trim()))
      .filter((c) => c.length > 0)
    expect(linhas).toHaveLength(2)
    expect(linhas[0]![0]).toBe('Meta não cumprida')
    expect(linhas[0]![1]).toContain('Tipo7')
    expect(linhas[0]![1]).not.toMatch(/^Outros tipos/)
    expect(linhas[1]![0]).toBe('Meta cumprida')
    expect(within(el).getByTestId('o7-leitura-meta')).toHaveTextContent(
      'Meta cumprida em 1 de 2 meses fechados.',
    )
    expect(within(el).getByTestId('o7-leitura-meta')).toHaveTextContent(/Tipo7/)
  })
})

describe('K-878 A6: ordem das tabelas do O7', () => {
  it('a tabela-resumo vem antes da tabela da meta por mês', async () => {
    const el = await montar(GRANDES)
    const resumo = within(el).getByTestId('tabela-O7-resumo')
    const meta = within(el).getByTestId('tabela-O7-meta-mes')
    expect(resumo.compareDocumentPosition(meta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
