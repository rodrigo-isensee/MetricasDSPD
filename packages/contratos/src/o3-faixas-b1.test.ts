import { describe, expect, it } from 'vitest'
import { resultadoO3 } from './schemas'

// K-594 B1 (decisão 11a, ADR 0039): o contrato aceita e recusa o que deve nos dois campos novos do O3.
const classe = resultadoO3.shape.classes.element.shape
const faixa = { rotulo: '0-2', de: 0, ate: 2, contagem: 1 }
const aberta = { rotulo: '24+', de: 24, ate: null, contagem: 0 }

describe('O3 B1: faixasDiasAmostraPequena (de 1 a 19)', () => {
  const f = classe.faixasDiasAmostraPequena
  it('aceita n de 1 a 19 com faixas (inclusive a aberta) e aceita ausente', () => {
    for (const n of [1, 19])
      expect(f.safeParse({ n, valor: [faixa, aberta] }).success, `n ${n}`).toBe(true)
    expect(f.safeParse(undefined).success).toBe(true)
  })
  it('recusa n 0, 20, decimal, sem n e faixa com campo faltando', () => {
    for (const n of [0, 20, 5.5])
      expect(f.safeParse({ n, valor: [faixa] }).success, `n ${n}`).toBe(false)
    expect(f.safeParse({ valor: [faixa] }).success).toBe(false)
    expect(f.safeParse({ n: 3, valor: [{ rotulo: 'x', de: 0, ate: 2 }] }).success).toBe(false)
  })
})

describe('O3 B1: faixasDasLinhas', () => {
  const f = classe.faixasDasLinhas
  it('aceita p50, p85 e p95 em texto e aceita ausente', () => {
    expect(f.safeParse({ p50: '0-2', p85: '3-5', p95: '24+' }).success).toBe(true)
    expect(f.safeParse(undefined).success).toBe(true)
  })
  it('recusa linha faltando ou que não é texto', () => {
    expect(f.safeParse({ p50: '0-2', p85: '3-5' }).success).toBe(false)
    expect(f.safeParse({ p50: '0-2', p85: 3, p95: '24+' }).success).toBe(false)
  })
})

describe('O3 B1: faixasDasLinhasAmostraPequena (de 1 a 19)', () => {
  const f = classe.faixasDasLinhasAmostraPequena
  const linhas = { p50: '0-2', p85: '3-5', p95: '24+' }
  it('aceita n de 1 a 19 com as três linhas e aceita ausente', () => {
    for (const n of [1, 19]) expect(f.safeParse({ n, valor: linhas }).success, `n ${n}`).toBe(true)
    expect(f.safeParse(undefined).success).toBe(true)
  })
  it('recusa n 0, 20, sem n e linha faltando', () => {
    for (const n of [0, 20]) expect(f.safeParse({ n, valor: linhas }).success, `n ${n}`).toBe(false)
    expect(f.safeParse({ valor: linhas }).success).toBe(false)
    expect(f.safeParse({ n: 3, valor: { p50: '0-2', p85: '3-5' } }).success).toBe(false)
  })
})
