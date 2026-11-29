import { describe, expect, it } from 'vitest'
import { metaMensalDe } from '@metricas-dspd/metricas/businessmap'
import { metaMensalDoDado, type TipoComMeses } from './o7-meta-fixture'

// K-954: o montador do O7 usa a regra pública. Mês em andamento com tipo acima da saída: a regra real
// não zera tiposEmFalta (a cópia antiga zerava), não avalia (cumprida null) e não o conta nos fechados.
const dado: TipoComMeses[] = [
  {
    tipo: 'Melhoria',
    meses: [
      { mes: '2026-09', emAndamento: false, entrada: 2, saida: 5 },
      { mes: '2026-10', emAndamento: true, entrada: 1, saida: 0 },
    ],
  },
  {
    tipo: 'Defeito',
    meses: [
      { mes: '2026-09', emAndamento: false, entrada: 4, saida: 4 },
      { mes: '2026-10', emAndamento: true, entrada: 0, saida: 0 },
    ],
  },
]

describe('o7-meta-fixture (K-954)', () => {
  it('mês em andamento com tipo em falta: a regra real mantém tiposEmFalta e não avalia', () => {
    const r = metaMensalDoDado(dado)
    const out = r.meses.find((m) => m.mes === '2026-10')
    expect(out).toMatchObject({ emAndamento: true, cumprida: null, tiposEmFalta: ['Melhoria'] })
    expect(r.mesesFechados).toBe(1)
    expect(r.mesesCumpridos).toBe(1)
    expect(r.tiposEmFaltaNosFechados).toEqual([])
  })

  it('o montador devolve exatamente o que a metaMensalDe pública devolve (sem cópia da regra)', () => {
    expect(metaMensalDoDado(dado)).toEqual(
      metaMensalDe(dado as unknown as Parameters<typeof metaMensalDe>[0]),
    )
    const falha: TipoComMeses[] = [
      { tipo: 'X', meses: [{ mes: '2026-08', emAndamento: false, entrada: 7, saida: 2 }] },
    ]
    expect(metaMensalDoDado(falha).tiposEmFaltaNosFechados).toEqual(['X'])
  })
})
