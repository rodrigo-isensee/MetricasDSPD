import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ResultadoDe } from '@metricas-dspd/contratos'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoE7 } from './estrategicas'
import { NOTAS_COMPLEMENTARES } from './notas'

vi.setConfig({ testTimeout: 45000 })

async function abrirE7(ajuste: (r: ResultadoDe<'E7'>) => void) {
  renderizarCartao(<CartaoE7 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ E7: ajuste }),
  })
  const el = await screen.findByTestId('metrica-E7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const taxa = { status: 'ok', k: 5, n: 20, pct: 25 }

describe('K-794 (QA): E7 com as duas formas de natureza', () => {
  it('resposta sem nenhuma natureza: o cartão abre sem erro e a legenda não inventa nome de natureza', async () => {
    const el = await abrirE7((r) => {
      for (const s of r.sistemas) s.porNatureza = []
    })
    expect(el).toHaveAttribute('data-estado', 'ok')
    const legenda = within(el).getByRole('list', { name: 'Legenda' })
    for (const n of ['Produto', 'Habilitador', 'Sustentação', 'Evolução', 'Projetos'])
      expect(legenda).not.toHaveTextContent(n)
  })

  it('as duas formas na mesma resposta: a legenda traz só as chaves que vieram e a leitura prefere correção em produção', async () => {
    const el = await abrirE7((r) => {
      for (const s of r.sistemas)
        s.porNatureza = ['Sustentação', 'Correção em produção'].map((natureza) => ({
          natureza,
          taxa,
        })) as never
      r.sistemas[0]!.participacao = { status: 'ok', k: 30, n: 100, pct: 30 } as never
    })
    const legenda = within(el).getByRole('list', { name: 'Legenda' })
    expect(legenda).toHaveTextContent('Sustentação')
    expect(legenda).toHaveTextContent('Correção em produção')
    expect(legenda).not.toHaveTextContent('Habilitador')
    expect(legenda).not.toHaveTextContent('Evolução')
    expect(el).toHaveTextContent(/delas de correção em produção\./)
  })

  it('a nota do E7 cita as duas formas de natureza', () => {
    const t = NOTAS_COMPLEMENTARES.E7.comoSeCalcula
    for (const n of [
      'Produto',
      'Habilitador',
      'Correção em produção',
      'Saúde técnica e de processo',
      'Sustentação',
      'Evolução',
      'Projetos',
      'Dívida técnica',
    ])
      expect(t).toContain(n)
  })
})
