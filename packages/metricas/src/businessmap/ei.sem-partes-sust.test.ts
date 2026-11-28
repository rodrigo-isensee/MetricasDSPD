import { describe, expect, it } from 'vitest'
import { gerarBaseMock } from '@metricas-dspd/mock'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularEIBM, criarContextoBM } from './index'

// K-705 L2 (critério `118:EI_SUST-tres-partes`), lado BusinessMap: o EI do fluxo nunca recebe as partes da SUST.
// O lado Acelerato fica em acelerato/ei-sust.tres-partes.test.ts; as duas fontes não se importam, nem em teste.
describe('EI_FL1, EI_FL2 e EI_FL3 seguem sem os campos novos da SUST (K-705 L2)', () => {
  it('BusinessMap nunca recebe as partes da SUST', () => {
    const b = gerarBaseMock({})
    const ctx = criarContextoBM(b.bm, b.config.hoje, CALENDARIO_PADRAO)
    const filtros = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }
    for (const id of ['FL1', 'FL2', 'FL3'] as const) {
      const r = calcularEIBM(ctx, filtros, id)
      const texto = JSON.stringify(r)
      expect(texto, id).not.toContain('filaInicial')
      expect(texto, id).not.toContain('"espera":')
      expect(texto, id).not.toContain('semTempoDoTime')
      expect(r.segmentos.length, id).toBeGreaterThan(0)
    }
  })
})
