import { describe, expect, it } from 'vitest'
import { METRICA_IDS, fonteDaMetrica } from '@metricas-dspd/contratos'
import {
  MARCO_ZERO_CRITERIO,
  VERSAO_CRITERIO_BM_FORA_DO_RECORTE,
  VERSOES_DA_BIBLIOTECA,
  marcacoesNoPeriodo,
} from './criterios'

// K-567 L3b (6a e 29a): a marca de critério do "fora do recorte" do BusinessMap (T2.6).
const periodo = { inicio: '2026-11-01', fim: '2026-12-31' }
const BM = METRICA_IDS.filter((id) => fonteDaMetrica(id) === 'businessmap')
const AC = METRICA_IDS.filter((id) => fonteDaMetrica(id) === 'acelerato')

describe('versão de critério: fora do recorte do BusinessMap (K-567 L3b)', () => {
  const v = VERSAO_CRITERIO_BM_FORA_DO_RECORTE

  it('id com a data, depois do marco zero, e registrada na biblioteca', () => {
    expect(v.id).toBe('criterio-2026-11-28-bm-fora-do-recorte')
    expect(v.data).toBe('2026-11-28')
    expect(v.data >= MARCO_ZERO_CRITERIO).toBe(true)
    expect(VERSOES_DA_BIBLIOTECA).toContain(v)
  })

  it('afeta todas as métricas de fonte BusinessMap, derivado do catálogo, e nenhuma do Acelerato', () => {
    expect(BM.length).toBeGreaterThan(0)
    expect(AC.length).toBeGreaterThan(0)
    expect([...v.afeta].sort()).toEqual([...BM].sort())
    expect(v.afeta.some((m) => AC.includes(m))).toBe(false)
  })

  it('marca o gráfico de toda métrica do BusinessMap que cruza o dia, e nenhum do Acelerato', () => {
    for (const m of BM) expect(marcacoesNoPeriodo(m, periodo, []).map((x) => x.id)).toContain(v.id)
    for (const m of AC)
      expect(marcacoesNoPeriodo(m, periodo, []).map((x) => x.id)).not.toContain(v.id)
  })

  it('período que termina antes do dia não é marcado', () => {
    expect(
      marcacoesNoPeriodo(BM[0]!, { inicio: '2026-11-01', fim: '2026-11-27' }, []).map((x) => x.id),
    ).not.toContain(v.id)
  })
})
