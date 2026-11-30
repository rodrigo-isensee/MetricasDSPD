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
})
