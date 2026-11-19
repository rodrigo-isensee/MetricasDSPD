import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// ADR 0034: os três pacotes publicados andam na mesma versão.
const RAIZ = resolve(__dirname, '../../..')
const PACOTES = ['contratos', 'metricas', 'mock'] as const

// Versão de um pacote; sem `version` string não vazia, falha nomeando o pacote.
function versaoDe(pacote: string, pkg: { version?: unknown }): string {
  if (typeof pkg.version !== 'string' || pkg.version.trim() === '') {
    throw new Error(`pacote sem campo version: ${pacote}`)
  }
  return pkg.version
}

// Nomeia (pacote@versão) os que divergem da versão da maioria.
function divergentes(versoes: Record<string, string>): string[] {
  const contagem = new Map<string, number>()
  for (const x of Object.values(versoes)) contagem.set(x, (contagem.get(x) ?? 0) + 1)
  const maioria = [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]![0]
  return Object.entries(versoes)
    .filter(([, v]) => v !== maioria)
    .map(([p, v]) => `${p}@${v}`)
}

describe('divergentes (objetos fixos)', () => {
  it('versões iguais passam', () => {
    expect(divergentes({ contratos: '1.0.0', metricas: '1.0.0', mock: '1.0.0' })).toEqual([])
  })
  it('um diferente é nomeado', () => {
    expect(divergentes({ contratos: '1.0.0', metricas: '1.0.0', mock: '1.1.0' })).toEqual([
      'mock@1.1.0',
    ])
  })
})

describe('versaoDe', () => {
  it('sem version, falha nomeando o pacote (não vira "undefined")', () => {
    expect(() => versaoDe('mock', {})).toThrow('mock')
    expect(() => versaoDe('mock', { version: '' })).toThrow('mock')
  })
  it('com version devolve a string', () => {
    expect(versaoDe('mock', { version: '0.1.0' })).toBe('0.1.0')
  })
})

describe('versão única dos pacotes publicados (ADR 0034)', () => {
  it('contratos, metricas e mock têm a mesma versão', () => {
    const v = Object.fromEntries(
      PACOTES.map((p) => [
        p,
        versaoDe(p, JSON.parse(readFileSync(resolve(RAIZ, 'packages', p, 'package.json'), 'utf8'))),
      ]),
    )
    expect(divergentes(v), `pacote divergente: ${divergentes(v).join(', ')}`).toEqual([])
  })
})
