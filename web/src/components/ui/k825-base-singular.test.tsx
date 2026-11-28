import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { CartaoMetrica, ProvedorRecolhidos } from '.'

// K-825 (A4 da UX e A3 do QA do W4-12): o resumo recolhido e o "Base amostral" da nota do CartaoMetrica
// passam pelo mesmo helper do selo, então n = 1 sai no singular e a frase fora da tabela, entre parênteses.

const nota = { oQueE: 'a', comoSeCalcula: 'b', comoLer: 'c', meta: 'd', cuidados: 'e' }
const janela = { inicio: '2026-07-18', fim: '2026-10-09' }

const Cartao = ({ n, unidade }: { n: number; unidade: string }) => (
  <MemoryRouter>
    <ProvedorRecolhidos painel="o">
      <CartaoMetrica
        codigo="O3"
        titulo="Tempo de ciclo"
        pergunta="Em quantos dias entregamos?"
        estado="ok"
        nota={nota}
        fonte="BusinessMap"
        granularidade="demanda"
        base={{ n, unidade, janela }}
      >
        <p>corpo</p>
      </CartaoMetrica>
    </ProvedorRecolhidos>
  </MemoryRouter>
)

describe('K-825: base do CartaoMetrica com n = 1', () => {
  it.each([
    [1, 'itens concluídos', 'Recolhido. 1 item concluído.', 'Base amostral: 1 item concluído'],
    [1, 'cards', 'Recolhido. 1 card.', 'Base amostral: 1 card'],
    [1, 'dias úteis', 'Recolhido. 1 (dias úteis).', 'Base amostral: 1 (dias úteis)'],
    [12, 'cards', 'Recolhido. 12 cards.', 'Base amostral: 12 cards'],
    [1312, 'itens concluídos', 'Recolhido. 1.312 itens concluídos.', 'Base amostral: 1.312 itens'],
  ])('n = %i, %s', async (n, unidade, recolhido, amostral) => {
    render(<Cartao n={n} unidade={unidade} />)
    await userEvent.click(screen.getByRole('button', { name: 'Como ler e como é calculado' }))
    expect(screen.getByTestId('nota-O3')).toHaveTextContent(amostral)
    await userEvent.click(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' }))
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(recolhido)
  })
})
