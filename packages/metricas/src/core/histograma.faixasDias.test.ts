import { describe, expect, it } from 'vitest'
import { criarAmostraInterna } from './amostra'
import { faixasDiasCiclo, rotuloDaFaixaDias } from './histograma'

const J = { inicio: '2026-01-01', fim: '2026-03-25' }
const amostra = (v: number[]) => criarAmostraInterna('businessmap', 'story', v, J)

describe('faixasDiasCiclo (O3, K-594)', () => {
  it('de 1 a 19 itens devolve as faixas (decisão 11a); sem item, null', () => {
    expect(faixasDiasCiclo(amostra([]))).toBeNull()
    for (const n of [1, 19, 20]) {
      const f = faixasDiasCiclo(amostra(Array.from({ length: n }, () => 2))) as NonNullable<
        ReturnType<typeof faixasDiasCiclo>
      >
      expect(f, `n ${n}`).toHaveLength(9)
      expect(
        f.reduce((s, x) => s + x.contagem, 0),
        `n ${n}`,
      ).toBe(n)
    }
  })

  it('rotuloDaFaixaDias usa o floor das faixas (P decimal na borda)', () => {
    const f = faixasDiasCiclo(amostra(Array.from({ length: 20 }, () => 2))) as NonNullable<
      ReturnType<typeof faixasDiasCiclo>
    >
    expect(rotuloDaFaixaDias(2.9, f)).toBe('0-2')
    expect(rotuloDaFaixaDias(3, f)).toBe('3-5')
    expect(rotuloDaFaixaDias(5.99, f)).toBe('3-5')
    expect(rotuloDaFaixaDias(24, f)).toBe('24+')
    expect(rotuloDaFaixaDias(500.5, f)).toBe('24+')
  })

  it('largura 3, 8 faixas fechadas e a última aberta (24+), contagem soma o n', () => {
    const v = Array.from({ length: 30 }, (_, i) => i % 20)
    const f = faixasDiasCiclo(amostra(v)) as NonNullable<ReturnType<typeof faixasDiasCiclo>>
    expect(f).toHaveLength(9)
    expect(f[0]).toMatchObject({ rotulo: '0-2', de: 0, ate: 2 })
    expect(f[7]).toMatchObject({ rotulo: '21-23', de: 21, ate: 23 })
    expect(f[8]).toMatchObject({ rotulo: '24+', de: 24, ate: null })
    expect(f.reduce((s, x) => s + x.contagem, 0)).toBe(30)
  })

  it('valor acima de 24 cai na faixa aberta e prazos longos alargam a largura (no máximo 10 barras)', () => {
    const v = Array.from({ length: 25 }, (_, i) => 10 + i * 5)
    const f = faixasDiasCiclo(amostra(v)) as NonNullable<ReturnType<typeof faixasDiasCiclo>>
    expect(f.length).toBeLessThanOrEqual(10)
    expect(f[f.length - 1]?.ate).toBeNull()
    expect(f.reduce((s, x) => s + x.contagem, 0)).toBe(25)
  })

  it('a largura escolhida é a menor candidata que deixa o P85 numa faixa fechada (várias escalas)', () => {
    // 20 itens iguais: o P85 é o próprio valor. [P85, largura esperada]; 24 = 8*3 exato sobe para 5.
    const casos: Array<[number, number]> = [
      [2, 3],
      [23, 3],
      [24, 5],
      [39, 5],
      [40, 10],
      [79, 10],
      [80, 20],
      [159, 20],
      [160, 50],
      [399, 50],
      [400, 100],
      [900, 100],
    ]
    for (const [p85, largura] of casos) {
      const f = faixasDiasCiclo(amostra(Array.from({ length: 20 }, () => p85))) as NonNullable<
        ReturnType<typeof faixasDiasCiclo>
      >
      expect(f, `P85 ${p85}`).toHaveLength(9)
      expect(f[0], `P85 ${p85}`).toMatchObject({ de: 0, ate: largura - 1 })
      expect(f[7], `P85 ${p85}`).toMatchObject({ de: 7 * largura, ate: 8 * largura - 1 })
      expect(f[8], `P85 ${p85}`).toMatchObject({
        rotulo: `${8 * largura}+`,
        de: 8 * largura,
        ate: null,
      })
      const faixa = f.find((x) => x.contagem > 0)
      if (largura < 100) expect(faixa?.ate, `P85 ${p85} em faixa fechada`).not.toBeNull()
    }
  })

  it('P85 de 112 (amostra de prazos longos) fica na faixa fechada 100-119, largura 20', () => {
    const v = Array.from({ length: 25 }, (_, i) => 10 + i * 5) // 10..130
    const f = faixasDiasCiclo(amostra(v)) as NonNullable<ReturnType<typeof faixasDiasCiclo>>
    expect(f[0]).toMatchObject({ rotulo: '0-19', de: 0, ate: 19 })
    const doP85 = f.find((x) => x.de <= 112 && (x.ate === null || 112 <= x.ate))
    expect(doP85).toMatchObject({ rotulo: '100-119', ate: 119 })
    expect(f[8]).toMatchObject({ rotulo: '160+', ate: null })
  })
})
