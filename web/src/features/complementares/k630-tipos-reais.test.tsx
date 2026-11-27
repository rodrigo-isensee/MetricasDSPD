import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO4 } from '@/features/operacional/components/CartaoO4'
import { CartaoO14 } from './fluxo'

vi.setConfig({ testTimeout: 45000 })

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// "Tarefa" e "Spike" colidem na cor pelo hash puro (ver graficos.test.tsx).
const REAIS = ['Tarefa', 'Spike', 'Item de trabalho']

describe('K-630/K-636: legenda com tipos de nome real', () => {
  it('O14 mostra na legenda cada tipo real que veio do servidor, sem filtrar pela lista fixa', async () => {
    const fonte = new FonteAjustada({
      O14: (r: Qualquer) => {
        for (const l of r.porOrigem.itens) l.porTipo = REAIS.map((tipo) => ({ tipo, entregues: 3 }))
      },
    })
    renderizarCartao(<CartaoO14 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await screen.findByTestId('metrica-O14')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    for (const t of REAIS) expect(within(c).getAllByText(t).length).toBeGreaterThan(0)
  })

  it('O4 por tipo mostra na legenda cada tipo real que veio do servidor', async () => {
    const fonte = new FonteAjustada({
      O4: (r: Qualquer) => {
        for (const s of r.semanas)
          s.porTipo = REAIS.map((tipo) => ({ ...(s.porTipo[0] as Qualquer), tipo }))
      },
    })
    renderizarCartao(<CartaoO4 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await screen.findByTestId('metrica-O4')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    for (const t of REAIS) expect(within(c).getAllByText(t).length).toBeGreaterThan(0)
  })
})
