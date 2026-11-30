import { describe, expect, it } from 'vitest'
import {
  VERSOES_DA_CAPACIDADE,
  VERSOES_DO_APONTAMENTO,
  type VersaoCriterioApontamento,
} from './criterios.js'

describe('versões da família capacidade (119 L1: P6, P7, P8; C2; K-920: cobertura)', () => {
  const capacidade: readonly VersaoCriterioApontamento[] = VERSOES_DA_CAPACIDADE

  it('são dezoito, uma por regra (lista do RH, horas extras, ausência, limiares do Placar v1 e v2, categoria pela finalidade, Administrativo por tipo, cobertura, custo, custo por entrega, pessoa e equipe, sustentação pelo Acelerato, governança, cruzamentos pela regra do Placar, faixa pelo Esforço, custo por faixa, contas da pessoa, prova real da Governança)', () => {
    expect(capacidade.map((v) => v.id).sort()).toEqual([
      'criterio-2026-11-28-capacidade-ausencia',
      'criterio-2026-11-28-capacidade-horas-extras',
      'criterio-2026-11-28-capacidade-lista-do-rh',
      'criterio-2026-11-28-placar-limiares-v1',
      'criterio-2026-11-29-capacidade-administrativo-tipos',
      'criterio-2026-11-29-capacidade-categoria-finalidade',
      'criterio-2026-11-29-capacidade-cobertura',
      'criterio-2026-11-29-capacidade-custo-reais',
      'criterio-2026-11-29-capacidade-governanca-projeto',
      'criterio-2026-11-29-capacidade-sustentacao-acelerato',
      'criterio-2026-11-29-placar-limiares-v2',
      'criterio-2026-11-30-capacidade-contas-da-pessoa',
      'criterio-2026-11-30-capacidade-custo-por-entrega',
      'criterio-2026-11-30-capacidade-faixa-custo',
      'criterio-2026-11-30-capacidade-faixa-esforco',
      'criterio-2026-11-30-capacidade-pessoa-equipe',
      'criterio-2026-11-30-capacidade-prova-real-governanca',
      'criterio-2026-11-30-cruzamentos-regra-placar',
    ])
  })

  it('cada uma tem afeta vazio, data ISO e descrição', () => {
    for (const v of capacidade) {
      expect(v.afeta).toEqual([])
      expect(v.data).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(v.descricao.length).toBeGreaterThan(20)
    }
  })

  it('todas são da família capacidade e nenhuma entra no Apontamento', () => {
    for (const v of capacidade) expect(v.familia).toBe('capacidade')
    expect(VERSOES_DO_APONTAMENTO.filter((v) => v.familia === 'capacidade')).toEqual([])
  })

  it('não repete id em todo o apontamento', () => {
    const ids = [...VERSOES_DA_CAPACIDADE, ...VERSOES_DO_APONTAMENTO].map(
      (v) => `${v.familia}-${v.id}`,
    )
    expect(new Set(ids).size).toBe(ids.length)
  })
})
