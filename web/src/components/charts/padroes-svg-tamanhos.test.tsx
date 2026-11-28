import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PadroesSvg } from './PadroesSvg'
import { PADROES, idPadrao, preenchimento, type CorGrafico, type Padrao } from './tema'

const TODAS: CorGrafico[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
const COM_PADRAO = PADROES.filter((p) => p !== 'liso')

function desenhar() {
  return render(
    <svg>
      <PadroesSvg uid="u" />
    </svg>,
  ).container
}

describe('PadroesSvg cobre as cores de série e os degraus de tamanho (K-830)', () => {
  it('define um pattern para cada cor de 1 a 16 e cada padrão não liso', () => {
    const definidos = new Set([...desenhar().querySelectorAll('pattern')].map((n) => n.id))
    for (const cor of TODAS) {
      for (const p of COM_PADRAO) {
        expect(definidos.has(idPadrao(p, cor, 'u')), `${p} na cor ${cor}`).toBe(true)
      }
    }
  })

  it('todo url(#id) devolvido por preenchimento aponta para um pattern existente', () => {
    const definidos = new Set([...desenhar().querySelectorAll('pattern')].map((n) => n.id))
    for (const cor of TODAS) {
      for (const p of COM_PADRAO as Padrao[]) {
        const ref = preenchimento(p, cor, 'u')
        expect(definidos.has(ref.slice('url(#'.length, -1)), ref).toBe(true)
      }
    }
  })

  it('o padrão dos tamanhos usa a cor da rampa de tamanhos, não a de série', () => {
    const alvo = desenhar().querySelector(`[id="${idPadrao('pontos', 12, 'u')}"] circle`)
    expect(alvo?.getAttribute('fill')).toBe('var(--tamanho-2)')
  })
})
