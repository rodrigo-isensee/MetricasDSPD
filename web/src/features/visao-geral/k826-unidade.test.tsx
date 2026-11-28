import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SeloAmostraPequena } from '@/components/ui'
import { textoIndicador, type Indicador } from './textos'

const ind = (n: number, unidade: string, valor: number | null) =>
  ({
    metrica: 'O3',
    codigo: 'O3',
    valor,
    de: null,
    base: { n, unidade },
    status: 'insuficiente',
    amostra: { n },
  }) as unknown as Indicador

describe('K-826: selo e textos agregados dizem a unidade da base', () => {
  it('CA-1 a CA-3 e CA-8: selo com a unidade da base e concordância', () => {
    const { rerender } = render(<SeloAmostraPequena n={8} unidade="cards" />)
    const selo = () => screen.getByTestId('selo-amostra-pequena')
    expect(selo()).toHaveTextContent('Amostra pequena: 8 cards. Use com cuidado.')
    rerender(<SeloAmostraPequena n={1} unidade="cards" />)
    expect(selo()).toHaveTextContent('Amostra pequena: 1 card. Use com cuidado.')
    rerender(<SeloAmostraPequena n={1} unidade="itens concluídos" />)
    expect(selo()).toHaveTextContent('Amostra pequena: 1 item concluído. Use com cuidado.')
    rerender(<SeloAmostraPequena n={0} unidade="cards" />)
    expect(selo()).toHaveTextContent('Amostra pequena: 0 cards.')
  })

  it('CA-5: sem unidade (ausente, vazia ou só espaços) cai em item/itens', () => {
    const { rerender } = render(<SeloAmostraPequena n={1} />)
    const selo = () => screen.getByTestId('selo-amostra-pequena')
    expect(selo()).toHaveTextContent('Amostra pequena: 1 item.')
    rerender(<SeloAmostraPequena n={5} unidade="  " />)
    expect(selo()).toHaveTextContent('Amostra pequena: 5 itens.')
  })

  it('CA-6: as chaves antigas mantêm o texto de hoje', () => {
    render(<SeloAmostraPequena n={1} unidade="sprint" />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 sprint. Use com cuidado.',
    )
  })

  it('texto agregado da Visão geral usa a unidade da base, com singular', () => {
    expect(textoIndicador(ind(1, 'chamados', 4))).toContain('amostra pequena: 1 chamado')
    expect(textoIndicador(ind(1, 'chamados', 4))).not.toMatch(/itens?\b/)
    expect(textoIndicador(ind(7, 'cards', null))).toBe('Amostra pequena: 7 cards')
  })
})
