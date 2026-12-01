import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/tatico/capacidade/capacidade.css'),
  'utf8',
)

function corte(largura: number): string {
  const inicio = css.indexOf(`@media (max-width: ${largura}px)`)
  expect(inicio).toBeGreaterThan(-1)
  const abre = css.indexOf('{', inicio)
  let nivel = 1
  let i = abre + 1
  while (nivel > 0 && i < css.length) {
    if (css[i] === '{') nivel++
    if (css[i] === '}') nivel--
    i++
  }
  return css.slice(abre + 1, i - 1)
}

describe('E1.629 (P12): cortes de 850 e 440 px do protótipo', () => {
  it('até 850 px a nota da linha de base solta a margem e ocupa a linha', () => {
    const bloco = corte(850)
    expect(bloco).toMatch(/\.cap-filtros-nota\s*\{[^}]*margin-left:\s*0/)
    expect(bloco).toMatch(/\.cap-filtros-nota\s*\{[^}]*max-width:\s*none/)
  })

  it('até 440 px o miolo, o cartão e a faixa ficam mais justos (14/10, 12 e 22/14 px)', () => {
    const bloco = corte(440)
    expect(bloco).toMatch(/\.cap-miolo\s*\{[^}]*padding:\s*14px 10px 14px\s*;/)
    expect(bloco).toMatch(/\.cap-cartao[^{]*\{[^}]*padding:\s*12px/)
    expect(bloco).toMatch(/\.cap-faixa\s*\{[^}]*padding-block:\s*22px/)
    expect(bloco).toMatch(/\.cap-faixa\s*\{[^}]*padding-inline:\s*calc\(50vw - 50% \+ 14px\)/)
  })

  it('o par de colunas vira uma coluna até 850 px e duas a partir de 851 px', () => {
    expect(css).toMatch(/\.cap-par\s*\{[^}]*minmax\(0, 1fr\)/)
    expect(css).toMatch(
      /@media \(min-width: 851px\)\s*\{\s*\.cap-par\s*\{[^}]*repeat\(2, minmax\(0, 1fr\)\)/,
    )
  })
})
