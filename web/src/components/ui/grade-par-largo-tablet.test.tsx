import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, '../../styles/tokens.css'), 'utf8')
const fonte = (arq: string) => readFileSync(resolve(__dirname, arq), 'utf8')

describe('par de cartão largo no tablet (K-533 F12a, E1.542)', () => {
  it('a regra de data-par-largo vale a partir de 768 px, não só de 1024 px', () => {
    const bloco = css.match(
      /@media \(min-width: (\d+)px\) \{\s*\.grade-sem-vazios > \[data-par-largo\] \{\s*grid-column: 1 \/ -1;/,
    )
    expect(bloco).not.toBeNull()
    expect(Number(bloco![1])).toBe(768)
  })

  it('a mensagem de seção oculta ocupa a linha toda em qualquer largura (col-span-full)', () => {
    const src = fonte('../../features/preferencias/SecaoPainel.tsx')
    expect(src).toMatch(/data-testid="secao-oculta"/)
    expect(src).toMatch(/className="[^"]*\bcol-span-full\b[^"]*"\s*\n\s*data-testid="secao-oculta"/)
  })
})
