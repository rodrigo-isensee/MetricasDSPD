import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa } from '@/features/painel/testes/fonteFixa'

// K-949 (UX docs/ux/revisoes/121-k949.md): o complemento "sem ciclo medido" do T2 só aparece quando maior que 0.
const UNIDADE = 'entregues sem ciclo medido, fora'
const dto = (complemento?: { n: number; unidade: string } | null) => ({
  ...COMUM,
  base: { ...COMUM.base, ...(complemento === undefined ? {} : { complemento }) },
  janelaPercentis: { inicio: '2026-07-20', fim: '2026-10-11', semanas: 12 },
  semPrioridade: { n: 0, total: 64 },
  classes: [],
})

const cartaoT2 = async (complemento?: { n: number; unidade: string } | null) => {
  renderizarApp('/tatico', new FonteFixa({ T2: dto(complemento) }))
  const el = await screen.findByTestId('metrica-T2')
  await within(el).findByTestId('base-T2')
  return el
}

describe('T2 complemento sem ciclo medido (K-949)', () => {
  it('CA-1: com 0 não mostra nenhuma linha sobre entregas sem ciclo', async () => {
    const el = await cartaoT2({ n: 0, unidade: UNIDADE })
    expect(el).not.toHaveTextContent(/sem ciclo/i)
    expect(el).not.toHaveTextContent(/ficou de fora|ficaram de fora/i)
  })

  it('CA-2: sem o complemento (nulo ou ausente) não mostra a linha', async () => {
    const el = await cartaoT2(null)
    expect(el).not.toHaveTextContent(/sem ciclo/i)
  })

  it('CA-3: com 1 mostra o singular', async () => {
    const el = await cartaoT2({ n: 1, unidade: UNIDADE })
    expect(
      within(el).getByText('1 entrega ficou de fora porque não tem ciclo medido.'),
    ).toBeInTheDocument()
    expect(el).not.toHaveTextContent(UNIDADE)
  })

  it('CA-4: com 3 mostra o plural com o número real', async () => {
    const el = await cartaoT2({ n: 3, unidade: UNIDADE })
    expect(
      within(el).getByText('3 entregas ficaram de fora porque não têm ciclo medido.'),
    ).toBeInTheDocument()
  })
})
