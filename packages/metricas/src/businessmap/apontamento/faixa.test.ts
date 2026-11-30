import { describe, expect, it } from 'vitest'
import { calcularPorFaixa, faixaDoEsforco, type EntregaParaFaixa } from './faixa'

const janela = { inicio: '2026-09-07', fim: '2026-11-29' }
const item = (i: number, o: Partial<EntregaParaFaixa> = {}): EntregaParaFaixa => ({
  cardId: i,
  tipo: 'story',
  entregueEm: '2026-11-10',
  esforco: 5,
  cicloDiasUteis: 3,
  segundos: 7200,
  ...o,
})
const lote = (n: number, o: Partial<EntregaParaFaixa> = {}) =>
  Array.from({ length: n }, (_, i) => item(i + 1, o))
const faixa = (r: ReturnType<typeof calcularPorFaixa>, f: string) =>
  r.faixas.find((x) => x.faixa === f)!

describe('faixa pelo Esforço (K916-L1, E1.176)', () => {
  it('limites da escala, inclusive 2,2 e 70,4', () => {
    const casos: [number, string][] = [
      [0.1, 'PP'],
      [2.2, 'PP'],
      [2.21, 'P'],
      [4.4, 'P'],
      [8.8, 'M'],
      [17.6, 'G'],
      [35.2, 'GG'],
      [70.4, 'XG'],
      [70.41, 'acima-de-xg'],
    ]
    for (const [v, f] of casos) expect(faixaDoEsforco(v), String(v)).toBe(f)
  })

  it('vazio, 0, negativo e inválido são sem esforço, nunca uma faixa', () => {
    for (const v of [null, undefined, 0, -1, Number.NaN])
      expect(faixaDoEsforco(v)).toBe('sem-esforco')
  })

  it('19 itens não publicam; 20 publicam a mediana', () => {
    const a = faixa(calcularPorFaixa(lote(19), janela), 'M')
    expect(a).toMatchObject({
      n: 19,
      semDado: true,
      motivo: 'amostra-insuficiente',
      cicloMedianaDias: null,
    })
    const b = faixa(calcularPorFaixa(lote(20), janela), 'M')
    expect(b).toMatchObject({ n: 20, semDado: false, motivo: null, cicloMedianaDias: 3 })
  })

  it('frente entregue e fora da janela não entram', () => {
    const r = calcularPorFaixa(
      [...lote(19), item(100, { tipo: 'frente' }), item(101, { entregueEm: '2026-09-06' })],
      janela,
    )
    expect(faixa(r, 'M').n).toBe(19)
  })

  it('acima de XG e sem esforço são contados à parte e não entram em faixa', () => {
    const r = calcularPorFaixa(
      [item(1, { esforco: 80 }), item(2, { esforco: null }), item(3, { esforco: 0 })],
      janela,
    )
    expect(r).toMatchObject({ acimaDeXg: 1, semEsforco: 2 })
    expect(r.faixas.reduce((s, f) => s + f.n, 0)).toBe(0)
    expect(faixa(r, 'XG').n).toBe(0)
  })

  it('janela pelo dia: entrega no dia do início e no dia do fim entram; um dia fora não', () => {
    const r = calcularPorFaixa(
      [
        item(1, { entregueEm: '2026-09-07' }),
        item(2, { entregueEm: '2026-11-29' }),
        item(3, { entregueEm: '2026-09-06' }),
        item(4, { entregueEm: '2026-11-30' }),
      ],
      janela,
    )
    expect(faixa(r, 'M').n).toBe(2)
  })

  it('janela pelo dia: ISO com hora no dia do fim e no dia do início entra', () => {
    const r = calcularPorFaixa(
      [
        item(1, { entregueEm: '2026-11-29T15:30:00.000Z' }),
        item(2, { entregueEm: '2026-09-07T00:00:00.000Z' }),
        item(3, { entregueEm: '2026-11-30T00:00:00.000Z' }),
      ],
      janela,
    )
    expect(faixa(r, 'M').n).toBe(2)
  })

  it('custo médio da faixa: horas até a entrega x valor da hora / itens; 19 itens sem número', () => {
    const r = calcularPorFaixa(lote(20), janela, undefined, 140)
    expect(faixa(r, 'M').custoMedioReais).toBe(280)
    expect(
      faixa(calcularPorFaixa(lote(19), janela, undefined, 140), 'M').custoMedioReais,
    ).toBeNull()
  })

  it('custo médio da faixa: sem valor da hora ou inválido não publica; só a faixa do item tem custo', () => {
    for (const v of [null, 0, -5, Number.NaN])
      expect(
        faixa(calcularPorFaixa(lote(20), janela, undefined, v), 'M').custoMedioReais,
      ).toBeNull()
    const r = calcularPorFaixa(lote(20), janela, undefined, 140)
    expect(faixa(r, 'G').custoMedioReais).toBeNull()
  })

  it('custo médio da faixa: media de horas diferentes e frente fora do custo', () => {
    const itens = [
      ...lote(10, { segundos: 3600 }),
      ...Array.from({ length: 10 }, (_, i) => item(50 + i, { segundos: 10800 })),
      item(99, { tipo: 'frente', segundos: 360000 }),
    ]
    expect(faixa(calcularPorFaixa(itens, janela, undefined, 100), 'M').custoMedioReais).toBe(200)
  })
})
