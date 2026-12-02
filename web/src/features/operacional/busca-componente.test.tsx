import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoBloqueados } from './components/CartaoBloqueados'
import { CartaoO2 } from './components/CartaoO2'

vi.setConfig({ testTimeout: 45000 })

// E1.841: a busca acha o texto de células montadas como componente (MotivoBloqueio), P1 A1.
const ROTULO = /Buscar na tabela|Buscar nesta tabela/
const MOTIVO = 'Aguardando fornecedor externo zebra'

const seis = <T,>(lista: T[], mudar: (x: T, i: number) => void) => {
  const base = lista[0] as T
  while (lista.length < 6) lista.push(structuredClone(base))
  lista.forEach(mudar)
}

async function digitar(el: HTMLElement, termo: string) {
  await userEvent.type(within(el).getByRole('searchbox', { name: ROTULO }), termo)
}

describe('E1.841: busca no texto das colunas-componente do pacote Operacional A', () => {
  it('Bloqueados, coluna Motivo: o texto do motivo é encontrado e só a linha dele fica', async () => {
    const fonte = new FonteAjustada({
      BLOQUEADOS: (r: never) => {
        const d = r as { itens: { cardId: string; motivo: string }[] }
        seis(d.itens, (it, i) => {
          it.cardId = `C-${i}`
          it.motivo = i === 3 ? MOTIVO : 'Outro motivo'
        })
      },
    })
    renderizarCartao(<CartaoBloqueados filtros={FILTROS_FLUXO} />, { fonte })
    const c = await screen.findByTestId('metrica-BLOQUEADOS')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    await digitar(c, 'zebra')
    await waitFor(() => expect(within(c).getAllByRole('row')).toHaveLength(2))
    expect(within(c).getByText(MOTIVO)).toBeInTheDocument()
  })

  it('O2, coluna Bloqueado: o texto do motivo é encontrado', async () => {
    const fonte = new FonteAjustada({
      O2: (r: never) => {
        const d = r as { itens: { bloqueioMotivo: string | null }[] }
        seis(d.itens, (it, i) => {
          it.bloqueioMotivo = i === 2 ? MOTIVO : 'Outro motivo'
        })
      },
    })
    renderizarCartao(<CartaoO2 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await screen.findByTestId('metrica-O2')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const lista = await within(c).findByTestId('o2-lista')
    await digitar(lista, 'zebra')
    await waitFor(() => expect(within(lista).getAllByRole('row')).toHaveLength(2))
    expect(within(lista).getByText(MOTIVO)).toBeInTheDocument()
  })
})
