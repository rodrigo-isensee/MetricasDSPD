/**
 * K-656 (pedido 115, lote B1a): `mesesEntre` corta cada mês no período; a soma dos baldes é exatamente o período.
 */
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { diaDeIso, isoDeDia } from './calendario'
import { mesesEntre, resolverPeriodo } from './series'

const d = diaDeIso
const resumo = (ini: string, fim: string, hoje: string) =>
  mesesEntre(d(ini), d(fim), d(hoje)).map((b) => ({
    chave: b.chave,
    de: isoDeDia(b.inicioDia),
    ate: isoDeDia(b.fimDia),
    parcial: b.parcial,
    emAndamento: b.emAndamento,
  }))

describe('mesesEntre corta os meses no período (K-656)', () => {
  it('12/09 a 09/10: setembro parcial (12 a 30) e outubro parcial em andamento (1 a 9)', () => {
    expect(resumo('2026-09-12', '2026-10-09', '2026-10-09')).toEqual([
      { chave: '2026-09', de: '2026-09-12', ate: '2026-09-30', parcial: true, emAndamento: false },
      { chave: '2026-10', de: '2026-10-01', ate: '2026-10-09', parcial: true, emAndamento: true },
    ])
  })

  it('período que começa no dia 1 não marca o primeiro mês como parcial', () => {
    const [primeiro, ultimo] = resumo('2026-08-01', '2026-09-30', '2026-10-09')
    expect(primeiro).toMatchObject({ chave: '2026-08', de: '2026-08-01', parcial: false })
    expect(ultimo).toMatchObject({ chave: '2026-09', ate: '2026-09-30', parcial: false })
  })

  it('personalizado que termina em 15/08 com hoje em 09/10: último balde 1 a 15, parcial e fora de andamento', () => {
    expect(resumo('2026-06-10', '2026-08-15', '2026-10-09').at(-1)).toEqual({
      chave: '2026-08',
      de: '2026-08-01',
      ate: '2026-08-15',
      parcial: true,
      emAndamento: false,
    })
  })

  it('O7 de 12 semanas (corte em 09/10, janela de 6 meses): 7 baldes, de abril parcial (10 a 30) a outubro em andamento', () => {
    const r = resumo('2026-04-10', '2026-10-09', '2026-10-09')
    expect(r).toHaveLength(7)
    expect(r[0]).toMatchObject({
      chave: '2026-04',
      de: '2026-04-10',
      ate: '2026-04-30',
      parcial: true,
    })
    expect(r.at(-1)).toMatchObject({ chave: '2026-10', emAndamento: true })
  })

  it('o período resolvido de 4s e 12s gera a soma exata dos dias', () => {
    for (const tipo of ['4s', '12s', '6m', '12m'] as const) {
      const p = resolverPeriodo({ tipo }, '2026-10-09')
      const dias = d(p.fim) - d(p.inicio) + 1
      const soma = mesesEntre(d(p.inicio), d(p.fim), d(p.fim)).reduce(
        (s, b) => s + (b.fimDia - b.inicioDia + 1),
        0,
      )
      expect(soma).toBe(dias)
    }
  })

  it('propriedade: para inícios e fins aleatórios, os baldes cobrem o período sem buraco nem sobreposição', () => {
    const base = d('2025-01-01')
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 900 }),
        fc.integer({ min: 0, max: 400 }),
        fc.integer({ min: 0, max: 1200 }),
        (a, tamanho, h) => {
          const ini = base + a
          const fim = ini + tamanho
          const b = mesesEntre(ini, fim, base + h)
          expect(b[0]?.inicioDia).toBe(ini)
          expect(b.at(-1)?.fimDia).toBe(fim)
          b.slice(1).forEach((x, i) => expect(x.inicioDia).toBe((b[i] as (typeof b)[0]).fimDia + 1))
          expect(b.reduce((s, x) => s + (x.fimDia - x.inicioDia + 1), 0)).toBe(tamanho + 1)
          // só o primeiro e o último balde podem ser parciais
          b.slice(1, -1).forEach((x) => expect(x.parcial).toBe(false))
        },
      ),
      { numRuns: 300, seed: 20261126 },
    )
  })
})
