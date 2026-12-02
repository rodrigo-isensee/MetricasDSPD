import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { fonteDeTeste, renderizarCartao } from '@/test/helpers'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { CartaoBloqueados } from './components/CartaoBloqueados'
import { CartaoO2 } from './components/CartaoO2'
import { CartaoO3 } from './components/CartaoO3'
import { CartaoO7 } from './components/CartaoO7'

vi.setConfig({ testTimeout: 45000 })

const ROTULO = /Buscar na tabela|Buscar nesta tabela/

describe('E1.771: busca nas tabelas do pacote Operacional A', () => {
  it('Bloqueados e O2: lista com 6 linhas ou mais ganha o campo e filtra só aquela tabela', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoO2 filtros={FILTROS_FLUXO} />, { fonte: fonteDeTeste })
    const c = await screen.findByTestId('metrica-O2')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const lista = await within(c).findByTestId('o2-lista')
    const campo = within(lista).queryByRole('searchbox', { name: ROTULO })
    const linhas = within(lista).queryAllByRole('row').length - 1
    expect(linhas).toBeGreaterThanOrEqual(6)
    expect(campo).toBeInTheDocument()
    await u.type(campo as HTMLElement, 'zzzz-sem-resultado')
    await waitFor(() =>
      expect(within(lista).getByText(/Nenhuma linha encontrada/)).toBeInTheDocument(),
    )
    await u.click(within(lista).getByRole('button', { name: /Limpar busca/ }))
    expect(within(lista).queryByText(/Nenhuma linha encontrada/)).not.toBeInTheDocument()
  })

  it('Bloqueados: o campo segue a regra de 6 linhas', async () => {
    renderizarCartao(<CartaoBloqueados filtros={FILTROS_FLUXO} />, { fonte: fonteDeTeste })
    const c = await screen.findByTestId('metrica-BLOQUEADOS')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const linhas = within(c).queryAllByRole('row').length - 1
    const campo = within(c).queryByRole('searchbox', { name: ROTULO })
    expect(Boolean(campo)).toBe(linhas >= 6)
  })

  it('O7: a tabela de meta por mês (série) nunca tem campo de busca', async () => {
    renderizarCartao(<CartaoO7 filtros={FILTROS_FLUXO} />, { fonte: fonteDeTeste })
    const c = await screen.findByTestId('metrica-O7')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const meta = await within(c).findByRole('table', { name: /Meta do O7 em cada mês/ })
    expect(within(meta.parentElement as HTMLElement).queryByRole('searchbox')).toBeNull()
  })

  it('O3: o resumo por tipo recebe o campo de busca', async () => {
    renderizarCartao(<CartaoO3 filtros={FILTROS_FLUXO} />, { fonte: fonteDeTeste })
    const c = await screen.findByTestId('metrica-O3')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    expect(within(c).getAllByRole('searchbox').length).toBeGreaterThan(0)
  })
})
