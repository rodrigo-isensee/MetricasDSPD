import { describe, expect, it } from 'vitest'
import type { MetricaId } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { ORIGEM_DA_TENDENCIA } from '../core/criterios'
import { calcularO4, calcularTendenciaFluxo } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase } from './testing'

// K-746 (118 E6.349): a TENDENCIA_FLUXO herda a marca de critério do O4 pela tabela ORIGEM_DA_TENDENCIA (P-077-3, ADR 0019).
// Mudança de critério do O4 marca o gráfico da tendência; critério de métrica fora da origem não marca.
const trilha = trilhaSimples(
  '2026-09-01T09:00-03:00',
  '2026-09-01T10:00-03:00',
  '2026-09-02T08:00-03:00',
  '2026-09-30T17:00-03:00',
).slice(0, 3)

function baseCom(afeta: MetricaId[]) {
  const b = umaBase([{ id: 'W1', criado: '2026-09-01T09:00-03:00', trilha }])
  b.config.criterios = [{ id: 'v-o4', data: '2026-09-01', descricao: 'critério do O4', afeta }]
  return b
}
const ctx = (afeta: MetricaId[]) => criarContextoBM(baseCom(afeta), HOJE_TESTE, CALENDARIO_PADRAO)
const ids = (m: { id: string }[]) => m.map((x) => x.id)

describe('K-746: TENDENCIA_FLUXO herda a marca de critério do O4', () => {
  it('a tabela de origem da tendência do fluxo lista o O4', () => {
    expect(ORIGEM_DA_TENDENCIA.TENDENCIA_FLUXO).toContain('O4')
  })

  it('versão que afeta só o O4 marca o O4 e a tendência, na série e na janela', () => {
    const o4 = calcularO4(ctx(['O4']), {
      equipe: [],
      tipo: [],
      sistema: [],
      periodo: { tipo: '12s' },
    })
    expect(ids(o4.criterios.serie)).toEqual(['v-o4'])
    const t = calcularTendenciaFluxo(ctx(['O4']))
    expect(ids(t.criterios.serie)).toEqual(['v-o4'])
    expect(ids(t.criterios.janela)).toEqual(['v-o4'])
  })

  it('versão que afeta uma métrica fora da origem não marca a tendência', () => {
    const t = calcularTendenciaFluxo(ctx(['O1']))
    expect(t.criterios.serie).toEqual([])
    expect(t.criterios.janela).toEqual([])
  })
})
