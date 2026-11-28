import { describe, expect, it } from 'vitest'
import { ETAPAS_DETECCAO, FASES_DETECCAO, FASE_DA_ETAPA } from '@metricas-dspd/contratos'
import { etapaDaFase } from './gerador'

describe('etapaDaFase', () => {
  it('sem fase devolve null', () => {
    expect(etapaDaFase(ETAPAS_DETECCAO, undefined, 3)).toBeNull()
  })

  it('fase sem etapa na lista devolve null', () => {
    const fase = FASES_DETECCAO[0]
    const semAFase = ETAPAS_DETECCAO.filter((e) => FASE_DA_ETAPA[e] !== fase)
    expect(etapaDaFase(semAFase, fase, 3)).toBeNull()
  })

  it('com etapa na fase devolve uma etapa dela, pelo número do card', () => {
    const fase = FASES_DETECCAO[0]
    const etapa = etapaDaFase(ETAPAS_DETECCAO, fase, 5)
    expect(etapa).not.toBeNull()
    expect(FASE_DA_ETAPA[etapa as (typeof ETAPAS_DETECCAO)[number]]).toBe(fase)
  })
})
