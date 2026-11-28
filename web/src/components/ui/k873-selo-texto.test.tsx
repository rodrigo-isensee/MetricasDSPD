// K-873: o selo de amostra pequena aceita o texto da contagem, para a série do O15 usar o mesmo componente.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SeloAmostraPequena } from './SeloAmostraPequena'

describe('K-873: SeloAmostraPequena com texto próprio', () => {
  it('mostra o texto dado, o ícone e a frase final, sem a contagem padrão', () => {
    const { container } = render(
      <SeloAmostraPequena texto="Amostra pequena na série mensal: ago/2026 (5 bugs)." />,
    )
    const el = screen.getByTestId('selo-amostra-pequena')
    expect(el.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (5 bugs). Use com cuidado.',
    )
    expect(container.querySelector('svg')).not.toBeNull()
  })
  it('sem texto, segue com a contagem e a unidade', () => {
    render(<SeloAmostraPequena n={7} unidade="bugs" efeito="Escape. Use com cuidado." />)
    expect(screen.getByTestId('selo-amostra-pequena').textContent).toBe(
      'Amostra pequena: 7 bugs. Escape. Use com cuidado.',
    )
  })
  it('K-884: sem n e sem texto o tsc barra (união discriminada), em vez de mostrar 0 itens', () => {
    // @ts-expect-error selo sem n e sem texto não é aceito
    const el = <SeloAmostraPequena unidade="bugs" />
    expect(el.props.unidade).toBe('bugs')
  })
  it('K-884: com n, sem texto, mostra a contagem; com texto e sem n, mostra o texto', () => {
    const { rerender } = render(<SeloAmostraPequena n={0} />)
    expect(screen.getByTestId('selo-amostra-pequena').textContent).toContain('0 itens')
    rerender(<SeloAmostraPequena texto="Série mensal." />)
    expect(screen.getByTestId('selo-amostra-pequena').textContent).toBe(
      'Série mensal. Use com cuidado.',
    )
  })
})
