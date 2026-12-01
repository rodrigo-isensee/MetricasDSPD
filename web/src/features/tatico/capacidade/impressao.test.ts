import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  resolve(process.cwd(), 'src/features/tatico/capacidade/impressao.css'),
  'utf8',
)

describe('119 F2a: folha de impressão da Capacidade', () => {
  it('esconde os botões de CSV dentro de @media print', () => {
    const bloco = css.slice(css.indexOf('@media print'))
    expect(bloco).toContain("[data-testid='botoes-exportar']")
    expect(bloco).toMatch(/display:\s*none\s*!important/)
  })

  it('E1.508: não esconde o grupo de filtros inteiro: a nota da linha de base fica na folha', () => {
    const dentro = css.slice(css.indexOf('{', css.indexOf('@media print')) + 1)
    const seletores = dentro
      .slice(0, dentro.indexOf('{'))
      .split(',')
      .map((s) => s.trim())
    expect(seletores).not.toContain("[data-testid='filtros-capacidade']")
    expect(seletores).toContain(
      "[data-testid='filtros-capacidade'] > :not([data-testid='nota-linha-de-base'])",
    )
  })
})
