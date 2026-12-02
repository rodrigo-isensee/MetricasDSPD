import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS2 } from './components/CartaoS2'
import { CartaoS3 } from './components/CartaoS3'

vi.setConfig({ testTimeout: 45000 })

type R = { prioridades: { prioridade: string }[] }

const pronto = async (id: string) => {
  const el = await screen.findByTestId(`metrica-${id}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

describe('E1.774 P9 Sustentação A: busca nas tabelas', () => {
  it('S2 com 6 prioridades: o campo aparece e filtra só aquela tabela', async () => {
    renderizarCartao(<CartaoS2 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S2: (r: R) => {
          const base = r.prioridades[0]!
          r.prioridades = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'].map((p) => ({
            ...base,
            prioridade: p,
          }))
        },
      }),
    })
    const el = await pronto('S2')
    const tabela = within(el).getByTestId('tabela-S2-detalhe')
    const campo = within(el).getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await userEvent.type(campo, 'p3')
    await waitFor(() => {
      expect(within(tabela).getAllByRole('row')).toHaveLength(2)
    })
    expect(within(tabela).getByText('P3')).toBeInTheDocument()
    expect(within(tabela).queryByText('P1')).toBeNull()
  })

  it('S3 (série mensal, ordem fixa) não tem campo de busca', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, { fonte: new FonteAjustada({}) })
    const el = await pronto('S3')
    expect(within(el).queryByRole('searchbox')).toBeNull()
  })
})
