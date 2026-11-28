import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, 'tokens.css'), 'utf8')

const SELETORES = { claro: ':root {', escuro: "[data-theme='dark'] {" } as const

/** Bloco de tokens de um tema, ancorado na regra: seletor no início da linha seguido de `{`. */
const bloco = (abre: string): string => {
  const linhas = css.split('\n')
  const i = linhas.findIndex((linha) => linha === abre)
  if (i < 0) throw new Error(`regra ${abre} ausente`)
  const resto = linhas.slice(i + 1).join('\n')
  return resto.slice(0, resto.indexOf('\n}'))
}
const token = (b: string, nome: string): string => {
  const m = new RegExp(`--${nome}:\\s*(#[0-9a-fA-F]{6})`).exec(b)
  if (!m) throw new Error(`token --${nome} ausente`)
  return m[1]!
}
const luz = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contraste = (a: string, b: string): number => {
  const [x, y] = [luz(a), luz(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** WCAG AA para texto normal: 4,5:1. `text-atencao` aparece sobre a superfície, o fundo, a superfície 2 e o `atencao-fundo` (selo da faixa e dos cartões). */
describe('contraste do texto de atenção (cobertura-S12 e afins)', () => {
  it.each([
    ['claro', SELETORES.claro],
    ['escuro', SELETORES.escuro],
  ])('tema %s: --atencao sobre as superfícies passa de 4,5:1', (_tema, abre) => {
    const b = bloco(abre)
    for (const sobre of ['superficie', 'fundo', 'superficie-2', 'atencao-fundo']) {
      expect(contraste(token(b, 'atencao'), token(b, sobre))).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('a âncora de cada tema pega a regra certa, não o @custom-variant da linha 3', () => {
    const escuro = bloco(SELETORES.escuro)
    const claro = bloco(SELETORES.claro)
    expect(escuro).not.toContain('@custom-variant')
    expect(escuro).not.toContain(':root')
    expect(token(escuro, 'atencao')).not.toBe(token(claro, 'atencao'))
    expect(token(escuro, 'fundo')).not.toBe(token(claro, 'fundo'))
  })
})

/** Régua de percentis: o rótulo é texto na cor do nível, então vale o 4,5:1 do texto normal nas três superfícies. */
describe('contraste da régua de percentis (113, L0)', () => {
  it.each([
    ['claro', SELETORES.claro],
    ['escuro', SELETORES.escuro],
  ])('tema %s: as três cores passam de 4,5:1 e são diferentes entre si', (_tema, abre) => {
    const b = bloco(abre)
    const cores = ['regua-p50', 'regua-p85', 'regua-p95'].map((n) => token(b, n))
    expect(new Set(cores).size).toBe(3)
    for (const cor of cores) {
      for (const sobre of ['superficie', 'fundo', 'superficie-2']) {
        expect(contraste(cor, token(b, sobre))).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

/** Declaração `scroll-padding-top` do bloco `html` dentro do @media (min-width: 48rem) and (min-height: 37.5rem). */
const scrollPaddingDesktop = (): string => {
  const bloco =
    /@media \(min-width: 48rem\) and \(min-height: 37.5rem\) \{\s*html \{([^}]*)\}/.exec(css)
  expect(bloco).not.toBeNull()
  const decl = /scroll-padding-top:\s*([^;]+);/.exec(bloco?.[1] ?? '')
  expect(decl).not.toBeNull()
  return decl?.[1] ?? ''
}

describe('tokens.css: scroll-padding-top sem a barra de filtros (048-03)', () => {
  it('a partir de 768 px soma só --h-cabecalho e --h-indice, sem --h-filtros', () => {
    const valor = scrollPaddingDesktop()
    expect(valor).toContain('var(--h-cabecalho)')
    expect(valor).toContain('var(--h-indice)')
    expect(valor).not.toContain('--h-filtros')
  })

  it('--h-filtros não é mais publicado', () => {
    expect(css).not.toContain('--h-filtros')
  })
})

/** Corpo do `@media (any-pointer: coarse) { ... }` (um nível de chaves aninhadas). */
const blocoToque = (): string => {
  const m = /@media \(any-pointer: coarse\) \{((?:[^{}]|\{[^{}]*\})*)\}/.exec(css)
  expect(m).not.toBeNull()
  return m?.[1] ?? ''
}

describe('tokens.css: alvo de 44 px por ponteiro de toque, não por largura (F9a, K-074)', () => {
  it('MOB-CA-1: o 44 px (2.75rem) de .alvo vale em (any-pointer: coarse), sem condição de largura', () => {
    const toque = blocoToque()
    expect(/\.alvo \{[^}]*min-height:\s*2\.75rem/.test(toque)).toBe(true)
    expect(/\.alvo \{[^}]*min-width:\s*2\.75rem/.test(toque)).toBe(true)
    expect(css).not.toMatch(/max-width:\s*47\.99rem/)
  })

  it('MOB-CA-2: fora do toque .alvo fica em 24 px (1.5rem), como no desktop de hoje', () => {
    const base = /\n\.alvo \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(base).toMatch(/min-height:\s*1\.5rem/)
    expect(base).toMatch(/min-width:\s*1\.5rem/)
  })

  it('MOB-CA-3: input, select e textarea ganham 16 px (1rem) só no toque', () => {
    const toque = blocoToque()
    expect(/input,\s*select,\s*textarea \{[^}]*font-size:\s*1rem/.test(toque)).toBe(true)
    expect(css.replace(blocoToque(), '')).not.toMatch(/\n(input|select|textarea)\b[^{]*\{/)
  })
})

/** Rampa sequencial dos tamanhos (K-629): seis degraus distintos, em ordem de luminosidade, visíveis sobre a superfície. */
describe('rampa sequencial dos tamanhos (113, K-629)', () => {
  it.each([
    ['claro', SELETORES.claro, -1],
    ['escuro', SELETORES.escuro, 1],
  ])('tema %s: seis degraus ordenados, a 3:1 da superfície', (_tema, abre, sentido) => {
    const b = bloco(abre)
    const cores = [1, 2, 3, 4, 5, 6].map((n) => token(b, `tamanho-${n}`))
    expect(new Set(cores).size).toBe(6)
    for (let i = 1; i < cores.length; i++) {
      expect(Math.sign(luz(cores[i]!) - luz(cores[i - 1]!))).toBe(sentido)
    }
    for (const cor of cores) {
      expect(contraste(cor, token(b, 'superficie'))).toBeGreaterThanOrEqual(3)
    }
  })
})
