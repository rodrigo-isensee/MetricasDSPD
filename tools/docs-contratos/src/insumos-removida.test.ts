import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@metricas-dspd/contratos/validacao', async (importOriginal) => {
  const real = await importOriginal<typeof import('@metricas-dspd/contratos/validacao')>()
  const { O3: _removida, ...resto } = real.SCHEMAS_RESULTADO as Record<string, unknown>
  return { ...real, SCHEMAS_RESULTADO: resto }
})

vi.mock('@metricas-dspd/mock', async (importOriginal) => {
  const real = await importOriginal<typeof import('@metricas-dspd/mock')>()
  return { ...real, gerarBaseMock: vi.fn(real.gerarBaseMock) }
})

import { gerarBaseMock } from '@metricas-dspd/mock'
import { carregarInsumos } from './insumos.ts'

describe('métrica removida de SCHEMAS_RESULTADO', () => {
  it('dá mensagem clara de contrato removido, não "Cannot read properties of undefined"', () => {
    const raiz = resolve(import.meta.dirname, '../../..')
    expect(() => carregarInsumos(raiz)).toThrow(
      /^contrato resultados\/O3 removido: incompatível, exige aceite/,
    )
  })

  it('confere os schemas antes de gerar a base (não paga o custo do mock no ramo de falha)', () => {
    const raiz = resolve(import.meta.dirname, '../../..')
    vi.mocked(gerarBaseMock).mockClear()
    expect(() => carregarInsumos(raiz)).toThrow(/^contrato resultados\/O3 removido/)
    expect(gerarBaseMock).not.toHaveBeenCalled()
  })
})
