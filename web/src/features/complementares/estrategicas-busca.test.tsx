import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ResultadoDe } from '@metricas-dspd/contratos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoE3 } from '@/features/estrategico/components/CartaoE3'
import { CartaoE6, CartaoE7, CartaoE9 } from './estrategicas'
import { CartaoE5 } from './previsao'

vi.setConfig({ testTimeout: 60000 })

// E1.786, P8 Estratégico: busca nas tabelas do E3, E9, E6, E7 e E5 (decisões do dono P1 a P5).

async function abrir(codigo: string, ui: React.ReactElement, fonte?: FonteAjustada) {
  renderizarCartao(ui, fonte ? { fonte } : {})
  const el = (await screen.findAllByTestId(`metrica-${codigo}`))[0] as HTMLElement
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return el
}

const linhasDeDados = (el: HTMLElement) => within(el).getAllByRole('row').length - 1

describe('E1.786: busca nas tabelas do Estratégico', () => {
  it('E9: com 6 projetos ou mais ganha o campo e filtra só a tabela, pelo código do projeto', async () => {
    const el = await abrir('E9', <CartaoE9 filtros={FILTROS_FLUXO} />)
    expect(linhasDeDados(el)).toBeGreaterThanOrEqual(6)
    const primeira = within(el).getAllByRole('rowheader')[0]?.textContent ?? ''
    const codigo = primeira.split(' ')[0] as string
    await userEvent.type(within(el).getByRole('searchbox'), codigo)
    await waitFor(() => expect(linhasDeDados(el)).toBeLessThan(7))
    expect(within(el).getByText(primeira)).toBeInTheDocument()
    await userEvent.type(within(el).getByRole('searchbox'), '-zzzz')
    expect(await within(el).findByText(/Nenhuma linha encontrada/)).toBeInTheDocument()
    await userEvent.click(within(el).getByRole('button', { name: /Limpar busca/ }))
    expect(linhasDeDados(el)).toBeGreaterThanOrEqual(6)
  })

  it('E7: a tabela por sistema tem campo quando há 6 sistemas ou mais; E6 segue a regra das 6 linhas', async () => {
    const e7 = await abrir('E7', <CartaoE7 filtros={FILTROS_FLUXO} />)
    expect(Boolean(within(e7).queryByRole('searchbox'))).toBe(linhasDeDados(e7) >= 6)
    const e6 = await abrir('E6', <CartaoE6 filtros={FILTROS_FLUXO} />)
    expect(Boolean(within(e6).queryByRole('searchbox'))).toBe(linhasDeDados(e6) >= 6)
  })

  it('E3: acha pelo texto da situação, que vem em elemento dentro da célula (não só pelo nome)', async () => {
    const fonte = new FonteAjustada({
      E3: (r: ResultadoDe<'E3'>) => {
        const base = r.iniciativas[0] as ResultadoDe<'E3'>['iniciativas'][number]
        r.iniciativas = ['Alfa', 'Beta', 'Gama', 'Delta', 'Epsilon', 'Zeta'].map((nome, i) => ({
          ...base,
          cardId: `i${i}`,
          nome,
          situacao: i === 3 ? 'Pausada' : 'Em andamento',
        })) as never
      },
    })
    const el = await abrir('E3', <CartaoE3 filtros={FILTROS_FLUXO} />, fonte)
    expect(linhasDeDados(el)).toBe(6)
    await userEvent.type(within(el).getByRole('searchbox'), 'pausada')
    await waitFor(() => expect(linhasDeDados(el)).toBe(1))
    expect(within(el).getByText('Delta')).toBeInTheDocument()
  })

  it('E5: a tabela por projeto tem campo; a do portfólio, de uma linha, não', async () => {
    const el = await abrir('E5', <CartaoE5 filtros={FILTROS_FLUXO} />)
    const n = linhasDeDados(el)
    expect(Boolean(within(el).queryByRole('searchbox'))).toBe(n >= 6)
    const fonte = new FonteAjustada({
      E5: (r: never) => {
        const d = r as unknown as Record<string, unknown>
        d.projetos = []
        d.portfolio = {
          projetosEmAndamento: 17,
          frentesRestantes: 63,
          frentesAdicionadasAposInicio: 8,
          previsao: null,
        }
      },
    })
    const port = await abrir('E5', <CartaoE5 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(port).queryByRole('searchbox')).toBeNull()
  })
})
