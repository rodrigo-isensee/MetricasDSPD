import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS1 } from './components/CartaoS1'
import { CartaoS2 } from './components/CartaoS2'

vi.setConfig({ testTimeout: 45000 })

// E1.841: a busca acha o texto de células montadas como componente (S2 Resultado, S1 Situação), P9 A1.
const pronto = async (id: string) => {
  const el = await screen.findByTestId(`metrica-${id}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

const seis = <T extends { prioridade: string }>(lista: T[], mudar: (x: T, i: number) => void) => {
  const base = lista[0] as T
  while (lista.length < 6) lista.push(structuredClone(base))
  lista.forEach((x, i) => {
    x.prioridade = `P${i + 1}`
    mudar(x, i)
  })
}

describe('E1.841: busca no texto das colunas-componente da Sustentação', () => {
  it('S2, colunas Resultado: "k de n" montado pelo componente é encontrado', async () => {
    type Linha = {
      prioridade: string
      primeiroAtendimento: { taxa: { status: string; k: number; n: number; pct: number } }
      restauracao: { taxa: { status: string; k: number; n: number; pct: number } }
    }
    renderizarCartao(<CartaoS2 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S2: (r: never) => {
          const d = r as { prioridades: Linha[] }
          seis(d.prioridades, (p, i) => {
            const k = i === 3 ? 777 : 20 + i
            const n = i === 3 ? 888 : 30 + i
            p.primeiroAtendimento.taxa = { status: 'ok', k, n, pct: k / n }
            p.restauracao.taxa = { status: 'ok', k: 21 + i, n: 31 + i, pct: (21 + i) / (31 + i) }
          })
        },
      }),
    })
    const el = await pronto('S2')
    const tabela = within(el).getByTestId('tabela-S2-detalhe')
    await userEvent.type(
      within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ }),
      '777 de 888',
    )
    await waitFor(() => expect(within(tabela).getAllByRole('row')).toHaveLength(2))
    expect(within(tabela).getByText('P4')).toBeInTheDocument()
  })

  it('S1, coluna Situação: o texto do veredito montado pelo componente é encontrado', async () => {
    type Linha = { prioridade: string; primeiroAtendimento: { statusMeta: string } }
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S1: (r: never) => {
          const d = r as { prioridades: Linha[] }
          seis(d.prioridades, (p, i) => {
            p.primeiroAtendimento.statusMeta = i === 2 ? 'dentro' : 'fora'
          })
        },
      }),
    })
    const el = await pronto('S1')
    const secao = within(el).getByTestId('s1-mtta')
    await userEvent.type(
      within(secao).getByRole('searchbox', { name: /Buscar nesta tabela/ }),
      'dentro do prazo',
    )
    await waitFor(() => expect(within(secao).getAllByRole('row').length).toBeLessThan(7))
    await waitFor(() => expect(within(secao).getAllByRole('row')).toHaveLength(2))
    expect(within(secao).getByText('P3')).toBeInTheDocument()
  })
})
