import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { SeletorCadencia } from './SeletorCadencia'

afterEach(cleanup)

// K075 (K-074, pedido 121, E1.642), lacuna L4: MOB-CA-12.
// "ENQUANTO a largura é menor que 400 px O SISTEMA DEVE exibir o seletor de Visão do Operacional em grade de 2×2
// opções de pelo menos 44 px de altura, sem rolagem horizontal." O jsdom não aplica o CSS do Tailwind nem mede
// largura: a prova é o contrato de classes (grade de 2 colunas por padrão; só a partir de 400 px volta a linha), o alvo
// de 44 px declarado em tokens.css e a ausência de qualquer regra que force rolagem horizontal.
const VISOES = [
  { valor: 'resumo', rotulo: 'Resumo' },
  { valor: 'diaria', rotulo: 'Diária' },
  { valor: 'semanal', rotulo: 'Semanal' },
  { valor: 'sustentacao', rotulo: 'Sustentação' },
] as const

const css = readFileSync(resolve(__dirname, '../../styles/tokens.css'), 'utf8')

function renderizar() {
  render(
    <SeletorCadencia rotulo="Visão" valor="semanal" onChange={() => undefined} opcoes={VISOES} />,
  )
  return screen.getByRole('radiogroup', { name: 'Visão' })
}

describe('MOB-CA-12: seletor de Visão abaixo de 400 px', () => {
  it('as 4 visões ficam numa grade de 2 colunas (2×2) por padrão, e a linha só volta a partir de 400 px', () => {
    const grupo = renderizar()
    expect(grupo.children).toHaveLength(4)
    // Sem prefixo de largura = vale abaixo de 400 px: grade de exatamente 2 colunas.
    expect(grupo).toHaveClass('grid')
    expect(grupo.className).toMatch(/(^|\s)grid-cols-\[repeat\(2,minmax\(0,1fr\)\)\]/)
    // A linha (inline-flex) só entra em min-[400px]; abaixo de 400 px continua a grade.
    expect(grupo).toHaveClass('min-[400px]:inline-flex', 'min-[400px]:flex-wrap')
    expect(grupo.className).not.toMatch(/(^|\s)(inline-flex|flex)(\s|$)/)
    expect(grupo.className).not.toMatch(
      /(^|\s)(sm|md|lg|min-\[(?!400px)[^\]]+\]):(inline-flex|flex|grid-cols-)/,
    )
  })

  it('cada opção é um alvo (.alvo, 44 px com ponteiro de toque) que cabe na coluna e quebra o texto em vez de rolar', () => {
    const grupo = renderizar()
    for (const opcao of Array.from(grupo.children) as HTMLElement[]) {
      expect(opcao).toHaveClass('alvo', 'min-w-0')
      expect(opcao.className).toContain('[overflow-wrap:anywhere]')
      expect(opcao.className).not.toMatch(/whitespace-nowrap|shrink-0|min-w-\[|(^|\s)w-\[/)
    }
    // O 44 px de altura de `.alvo` vale em (any-pointer: coarse) (tokens.test.ts, MOB-CA-1).
    const toque = /@media \(any-pointer: coarse\) \{((?:[^{}]|\{[^{}]*\})*)\}/.exec(css)?.[1] ?? ''
    expect(/\.alvo \{[^}]*min-height:\s*2\.75rem/.test(toque)).toBe(true)
  })

  it('o grupo não cria rolagem horizontal: recorta (overflow-hidden), sem overflow-x nem largura fixa', () => {
    const grupo = renderizar()
    expect(grupo).toHaveClass('overflow-hidden')
    expect(grupo.className).not.toMatch(
      /overflow-x-(auto|scroll)|overflow-(auto|scroll)|whitespace-nowrap|(^|\s)w-\[/,
    )
    const raiz = screen.getByTestId('seletor-cadencia')
    expect(raiz).toHaveClass('flex-wrap')
    expect(raiz.className).not.toMatch(/overflow-x-(auto|scroll)|whitespace-nowrap/)
  })

  it('as 4 visões continuam sendo opções de rádio acessíveis, com a atual marcada', () => {
    renderizar()
    expect(screen.getAllByRole('radio')).toHaveLength(4)
    expect(screen.getByRole('radio', { name: 'Semanal' })).toBeChecked()
  })
})
