import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO16 } from './fluxo'

vi.setConfig({ testTimeout: 60000 })

type Bug = { cardId: string; tipo: string; severidade: string; idadeDiasUteis: number }

// E1.772, P3 Operacional C: busca nas tabelas do fluxo (decisões do dono P2 e P5).
async function abrirO16(antigos: Bug[], severidades?: { severidade: string; n: number }[]) {
  const fonte = new FonteAjustada({
    O16: (r: never) => {
      const d = r as { maisAntigos: Bug[]; abertosPorSeveridade: unknown[] }
      d.maisAntigos = antigos
      if (severidades) d.abertosPorSeveridade = severidades
    },
  })
  renderizarCartao(<CartaoO16 filtros={FILTROS_FLUXO} />, { fonte })
  const c = await screen.findByTestId('metrica-O16')
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}

const SEIS: Bug[] = ['BUG-1', 'BUG-2', 'BUG-3', 'BUG-4', 'BUG-5', 'BUG-6'].map((cardId, i) => ({
  cardId,
  tipo: i % 2 ? 'Defeito' : 'Falha',
  severidade: 'Alta',
  idadeDiasUteis: 10 + i,
}))

describe('E1.772: busca nas tabelas do fluxo (O16)', () => {
  it('com 6 bugs a tabela dos mais antigos ganha o campo e filtra só ela', async () => {
    const c = await abrirO16(SEIS)
    const tabela = within(c).getByTestId('tabela-O16-antigos')
    const campo = within(c).getByRole('searchbox', { name: /mais antigos/ })
    await userEvent.type(campo, 'bug-3')
    await waitFor(() => {
      expect(within(tabela).getByText('BUG-3')).toBeInTheDocument()
      expect(within(tabela).queryByText('BUG-1')).not.toBeInTheDocument()
    })
  })

  it('com até 5 bugs a tabela fica sem o campo (decisão P2)', async () => {
    const c = await abrirO16(SEIS.slice(0, 5))
    expect(within(c).getByTestId('tabela-O16-antigos')).toBeInTheDocument()
    expect(within(c).queryByRole('searchbox', { name: /mais antigos/ })).not.toBeInTheDocument()
  })

  it('a série mensal de densidade (ordem fixa) nunca tem o campo', async () => {
    const c = await abrirO16(SEIS)
    expect(within(c).getByTestId('tabela-O16-densidade')).toBeInTheDocument()
    expect(within(c).queryByRole('searchbox', { name: /densidade/ })).not.toBeInTheDocument()
  })

  it('a busca em uma tabela não mexe na outra do mesmo cartão', async () => {
    const sev = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map((severidade, i) => ({
      severidade,
      n: i + 1,
    }))
    const c = await abrirO16(SEIS, sev)
    const antigos = within(c).getByTestId('tabela-O16-antigos')
    const severidade = within(c).getByTestId('tabela-O16-severidade')
    await userEvent.type(within(c).getByRole('searchbox', { name: /mais antigos/ }), 'BUG-6')
    await waitFor(() => expect(within(antigos).queryByText('BUG-1')).not.toBeInTheDocument())
    expect(within(severidade).getByText('S1')).toBeInTheDocument()
    expect(within(severidade).getByText('S6')).toBeInTheDocument()
    expect(within(c).getByRole('searchbox', { name: /abertos hoje/ })).toHaveValue('')
  })
})
