import { act, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProvedorSemDadoReal, useCartoesSemDadoReal, useMarcarSemDadoReal } from '@/components/ui'
import { CartaoO12 } from '@/features/operacional/components/CartaoO12'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { fonteDeTeste, renderizarCartao } from '@/test/helpers'

function Sonda() {
  return <p data-testid="sonda">{[...useCartoesSemDadoReal()].sort().join(',')}</p>
}
function Marca({ codigo, sim = true }: { codigo: string; sim?: boolean }) {
  useMarcarSemDadoReal(codigo, sim)
  return null
}
const com = (pai: boolean, filho: boolean) => (
  <MemoryRouter>
    <ProvedorSemDadoReal estaticos={new Set()}>
      <Marca codigo="O12" sim={pai} />
      <Marca codigo="O12" sim={filho} />
      <Sonda />
    </ProvedorSemDadoReal>
  </MemoryRouter>
)

describe('K-685 (QA): o cartão entra e sai do conjunto da regra única', () => {
  it('S1: dois que marcam o mesmo código; um volta a false e o código fica enquanto o outro marca', () => {
    const { rerender } = render(com(true, true))
    expect(screen.getByTestId('sonda').textContent).toBe('O12')
    rerender(com(true, false))
    expect(screen.getByTestId('sonda').textContent).toBe('O12')
    rerender(com(false, false))
    expect(screen.getByTestId('sonda').textContent).toBe('')
  })

  it('S2: a troca na mesma passada (filho false e pai true para filho true e pai false) mantém o código', () => {
    const { rerender } = render(com(true, false))
    rerender(com(false, true))
    expect(screen.getByTestId('sonda').textContent).toBe('O12')
  })

  it('cartão desmontado (ocultado) deixa de contar; só o do mapa fica', () => {
    function Tela() {
      const [mostra, setMostra] = useState(true)
      return (
        <>
          {mostra && <Marca codigo="O12" />}
          <button onClick={() => setMostra(false)}>ocultar</button>
          <Sonda />
        </>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorSemDadoReal estaticos={new Set(['O26'])}>
          <Tela />
        </ProvedorSemDadoReal>
      </MemoryRouter>,
    )
    expect(screen.getByTestId('sonda')).toHaveTextContent('O12,O26')
    act(() => screen.getByText('ocultar').click())
    expect(screen.getByTestId('sonda').textContent).toBe('O26')
  })

  it('o O12 sem a parte de responsabilidade entra no conjunto; com ela, não', async () => {
    const dto =
      (interno: number | null) =>
      async (id: string, ...r: unknown[]) => {
        const base = await (
          fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
        ).call(fonteDeTeste, id, ...r)
        if (id !== 'O12' || interno !== null) return base
        const meses = base.meses as Array<Record<string, unknown>>
        const totais = base.totais as Record<string, unknown>
        return {
          ...base,
          meses: meses.map((m) => ({ ...m, porResponsabilidade: null })),
          totais: { ...totais, porResponsabilidade: null },
          vencidosCausaInterna: null,
          motivoResponsabilidade:
            'aguardando o campo de responsabilidade do atraso no quadro do BusinessMap',
          statusMeta: 'sem-referencia',
        }
      }
    const fonte = (interno: number | null) =>
      Object.create(fonteDeTeste, { obter: { value: dto(interno) } }) as typeof fonteDeTeste
    const tela = (
      <ProvedorSemDadoReal estaticos={new Set()}>
        <CartaoO12 filtros={FILTROS_FLUXO} />
        <Sonda />
      </ProvedorSemDadoReal>
    )
    const a = renderizarCartao(tela, { fonte: fonte(null) })
    await waitFor(() => expect(screen.getByTestId('sonda').textContent).toBe('O12'), {
      timeout: 8000,
    })
    a.unmount()
    renderizarCartao(tela, { fonte: fonte(0) })
    await waitFor(
      () =>
        expect(
          document.querySelector('[data-testid^="metrica-"][data-estado="ok"]'),
        ).not.toBeNull(),
      { timeout: 8000 },
    )
    expect(screen.getByTestId('sonda').textContent).toBe('')
  })
})
