import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO3 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-594 B1 (decisão 11a): faixa de cada linha e faixas a partir de 1 item.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const cards = (diasEntrega: (number | string)[]): EspecCard[] =>
  diasEntrega.map((d, i) => ({
    id: `C${i}`,
    criado: '2026-09-01T09:00-03:00',
    trilha: trilhaSimples(
      '2026-09-01T09:00-03:00',
      '2026-09-01T10:00-03:00',
      '2026-09-02T08:00-03:00',
      typeof d === 'string'
        ? `${d}T17:00-03:00`
        : `2026-09-${String(d).padStart(2, '0')}T17:00-03:00`,
    ),
  }))
const classeDe = (e: EspecCard[]) =>
  calcularO3(criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO), F).classes.find(
    (x) => x.tipo === 'Melhoria',
  )
const dias = (n: number) => Array.from({ length: n }, (_, i) => 3 + (i % 8))

describe('O3 B1: limiar das faixas (1 a 19 irmão; 20 igual a antes)', () => {
  it('n 0: sem faixas, sem irmão, sem faixasDasLinhas', () => {
    const cs = calcularO3(criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO), F).classes
    // sem item nenhum a classe nem sai; se sair, sem faixas
    for (const c of cs) {
      expect(c.n).toBe(0)
      for (const k of [
        'faixasDias',
        'faixasDiasAmostraPequena',
        'faixasDasLinhas',
        'faixasDasLinhasAmostraPequena',
      ])
        expect(c, k).not.toHaveProperty(k)
    }
  })
  it.each([1, 19])('n %i: irmão com n e soma, sem faixasDias, linhas só no envelope', (n) => {
    const c = classeDe(cards(dias(n)))
    expect(c?.n).toBe(n)
    expect(c).not.toHaveProperty('faixasDias')
    expect(c?.faixasDiasAmostraPequena?.n).toBe(n)
    expect(c?.faixasDiasAmostraPequena?.valor.reduce((t, x) => t + x.contagem, 0)).toBe(n)
    expect(c).not.toHaveProperty('faixasDasLinhas')
    expect(c?.faixasDasLinhasAmostraPequena?.n).toBe(n)
    expect(c?.faixasDasLinhasAmostraPequena?.valor).toEqual({
      p50: expect.any(String),
      p85: expect.any(String),
      p95: expect.any(String),
    })
  })
  it('n 20: faixasDias, sem irmão, com faixasDasLinhas', () => {
    const c = classeDe(cards(dias(20)))
    expect(c?.n).toBe(20)
    expect(c?.faixasDias).toBeDefined()
    expect(c).not.toHaveProperty('faixasDiasAmostraPequena')
    expect(c).not.toHaveProperty('faixasDasLinhasAmostraPequena')
    expect(c?.faixasDasLinhas).toBeDefined()
  })
})

describe('O3 B1: a faixa de cada linha é a que contém o percentil', () => {
  const contem = (f: { de: number; ate: number | null }, v: number) =>
    Math.floor(v) >= f.de && (f.ate === null || Math.floor(v) <= f.ate)
  const espalhado = [
    ...Array.from({ length: 11 }, () => 3),
    ...Array.from({ length: 7 }, () => '2026-09-18'),
    ...Array.from({ length: 2 }, () => '2026-10-08'),
  ]
  it.each([
    ['5 itens', dias(5)],
    ['25 itens', dias(25)],
    ['20 espalhados', espalhado],
  ])('%s: p50, p85 e p95 caem na faixa de rótulo informado', (_nome, entregas) => {
    const c = classeDe(cards(entregas))
    const faixas = (c?.faixasDias ?? c?.faixasDiasAmostraPequena?.valor) as {
      rotulo: string
      de: number
      ate: number | null
    }[]
    if (c?.estatistica.valor === undefined) throw new Error('sem valor')
    const linhas = c.faixasDasLinhas ?? c.faixasDasLinhasAmostraPequena?.valor
    for (const p of ['p50', 'p85', 'p95'] as const) {
      const r = faixas.find((x) => x.rotulo === linhas?.[p])
      expect(r, p).toBeDefined()
      expect(contem(r as NonNullable<typeof r>, c.estatistica.valor[p]), p).toBe(true)
    }
    if (entregas === espalhado) {
      // linhas em faixas distintas: troca de p50 por p85 ou por p95 não passa despercebida
      const l = linhas
      expect(new Set([l?.p50, l?.p85, l?.p95]).size).toBe(3)
    }
  })
  it('P95 na cauda cai na faixa aberta quando passa de 24', () => {
    const c = classeDe(cards([...dias(18), '2026-10-08', '2026-10-08']))
    expect(c?.faixasDias).toBeDefined()
    const ult = c?.faixasDias?.at(-1)
    expect(ult?.ate).toBeNull()
    expect(c?.faixasDasLinhas?.p95).toBe(c?.faixasDias?.find((x) => x.ate === null)?.rotulo)
  })
})
