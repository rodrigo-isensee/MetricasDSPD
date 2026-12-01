import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// K-988 F0: a Capacidade tem de resolver exatamente as mesmas cores de antes, nos dois temas,
// agora que os valores moram em tokens globais (styles/tokens.css).
const tokens = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')
const capacidade = readFileSync(
  resolve(process.cwd(), 'src/features/tatico/capacidade/capacidade.css'),
  'utf8',
)

function declaracoes(css: string, seletor: string): Map<string, string> {
  const inicio = css.indexOf(`${seletor} {`)
  expect(inicio, `bloco ${seletor}`).toBeGreaterThanOrEqual(0)
  const corpo = css.slice(css.indexOf('{', inicio) + 1, css.indexOf('\n}', inicio))
  const mapa = new Map<string, string>()
  for (const m of corpo.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) mapa.set(m[1]!, m[2]!.trim())
  return mapa
}

function resolver(nome: string, camadas: Map<string, string>[]): string {
  let valor = `var(${nome})`
  for (let i = 0; i < 8; i += 1) {
    const m = /^var\((--[a-z0-9-]+)\)$/.exec(valor)
    if (!m) return valor
    const achado = camadas.map((c) => c.get(m[1]!)).find((v) => v !== undefined)
    if (achado === undefined) throw new Error(`token sem valor: ${m[1]}`)
    valor = achado
  }
  throw new Error(`ciclo em ${nome}`)
}

const cap = declaracoes(capacidade, '.cap-tema')
const claro = declaracoes(tokens, ':root')
const escuro = declaracoes(tokens, "[data-theme='dark']")

// Valores que a .cap-tema tinha antes da F0 (conferidos com o HTML do protótipo).
const CLARO: Record<string, string> = {
  '--cap-fundo': '#f6f6fb',
  '--cap-painel': '#ffffff',
  '--cap-tinta': '#1a1f2b',
  '--cap-suave': '#4f5866',
  '--cap-linha': '#e3e5ef',
  '--cap-indigo': '#212492',
  '--cap-faixa': '#212492',
  '--cap-faixa-texto': '#d9daf2',
  '--cap-amarelo': '#f5ec5a',
  '--cap-raio': '14px',
}
const ESCURO: Record<string, string> = {
  ...CLARO,
  '--cap-fundo': '#0f1420',
  '--cap-painel': '#161c2a',
  '--cap-tinta': '#e8ecf4',
  '--cap-suave': '#aab3c5',
  '--cap-linha': '#2a3347',
  '--cap-indigo': '#6aa8ff',
  '--cap-faixa': '#171a6e',
}

describe('tokens globais de marca (K-988 F0)', () => {
  it.each(Object.entries(CLARO))('claro: %s resolve para %s', (nome, esperado) => {
    expect(resolver(nome, [cap, claro])).toBe(esperado)
  })

  it.each(Object.entries(ESCURO))('escuro: %s resolve para %s', (nome, esperado) => {
    expect(resolver(nome, [cap, escuro, claro])).toBe(esperado)
  })

  it('a Capacidade só aponta para tokens, sem hex próprio', () => {
    for (const valor of cap.values()) expect(valor).toMatch(/^var\(--/)
  })

  it('não mexe nos tokens de significado', () => {
    expect(claro.get('--alerta')).toBe('#b42318')
    expect(claro.get('--regua-p50')).toBeDefined()
    expect(claro.get('--acento')).toBe('#1f5fbf')
    expect(claro.get('--fundo')).toBe('#f6f7f9')
    expect(claro.get('--borda')).toBe('#d5dae3')
  })
})
