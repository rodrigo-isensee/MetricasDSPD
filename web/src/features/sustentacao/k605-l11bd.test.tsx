import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'

// O título do eixo é SVG do recharts, que o jsdom não desenha: o espião expõe o `tituloY` recebido.
vi.mock('@/components/charts', async (orig) => {
  const m = await orig<typeof import('@/components/charts')>()
  return {
    ...m,
    Barras: (p: Parameters<typeof m.Barras>[0]) => (
      <>
        {p.tituloY && <span data-testid="eixo-y">{p.tituloY}</span>}
        <m.Barras {...p} />
      </>
    ),
  }
})

// K-605 L11b-d (CA-L11b-24 a 26): eixo com base, frase do S5 em "chamados escalados" e foco na série.
const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const grande = (r: { base: { n: number } }) => {
  r.base.n = 48
}

const nDe = (n: number) => (r: { base: { n: number } }) => {
  r.base.n = n
}

describe('S5 e S6: evolução e leitura (L11b-d)', () => {
  it('S5: frase dos dois motivos mais frequentes com n 48', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({ S5: grande }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('leitura-S5')).toHaveTextContent(
      /^Os dois motivos mais frequentes \(.+ e .+\) somam \d+% dos 48 chamados escalados\.$/,
    )
  })

  it('S5: com n 19 mostra o aviso de amostra pequena, sem a frase dos dois motivos', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({ S5: nDe(19) }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('leitura-S5')).toHaveTextContent(
      /^19 chamados escalados; abaixo de 20 os percentuais vêm com o aviso de amostra pequena\.$/,
    )
  })

  it('S5: com n 20 mostra a frase dos dois motivos', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({ S5: nDe(20) }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('leitura-S5')).toHaveTextContent(
      /^Os dois motivos mais frequentes \(.+ e .+\) somam \d+% dos 20 chamados escalados\.$/,
    )
  })

  it('S5: eixo "% dos chamados escalados" e o foco da meta na série da evolução', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s5=evolucao',
      fonte: new FonteAjustada({ S5: grande }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('eixo-y')).toHaveTextContent('% dos chamados escalados')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(
      within(el).getAllByText(/Sem conhecimento técnico no N1 \(Foco da meta\)/).length,
    ).toBeGreaterThan(0)
  })

  it('S6: eixo "% dos encerramentos" e nenhum foco da meta', async () => {
    renderizarCartao(<CartaoS6 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s6=evolucao',
      fonte: new FonteAjustada({ S6: grande }),
    })
    const el = await pronto('S6')
    expect(within(el).getByTestId('eixo-y')).toHaveTextContent('% dos encerramentos')
    expect(within(el).queryByText(/Foco da meta/)).toBeNull()
  })
})
