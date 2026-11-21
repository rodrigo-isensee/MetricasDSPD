import { describe, expect, it, vi } from 'vitest'
import { CALENDARIO_PADRAO } from './core/calendario'
import { ALVOS_PADRAO, criarContextoAC } from './acelerato'
import { criarContextoBM } from './businessmap'
import { HOJE_TESTE, umaBase } from './businessmap/testing'
import { calcularVisaoGeral } from './visaoGeral'

// Uma EI de nível sem fonte real (hoje todas têm): o mapa volta a marcar EI_FL2 como mock.
vi.mock('@metricas-dspd/contratos', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@metricas-dspd/contratos')>()
  return {
    ...orig,
    origemDaMetrica: (id: Parameters<typeof orig.origemDaMetrica>[0]) =>
      id === 'EI_FL2' ? 'mock' : orig.origemDaMetrica(id),
  }
})

describe('visão geral só com dado real: EI de nível sem fonte real', () => {
  it('a EI do nível sem fonte não é calculada: some da espera e vai para semDadoReal com o motivo', () => {
    const bm = criarContextoBM(umaBase([]), HOJE_TESTE, CALENDARIO_PADRAO)
    const ac = criarContextoAC(
      { chamados: [], etapas: [], config: { alvos: ALVOS_PADRAO, criterios: [] } },
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
    const r = calcularVisaoGeral(bm, ac, true)
    expect(r.esperaInvisivel.map((e) => e.nivel)).toEqual(['FL1', 'FL3', 'SUST'])
    expect(r.semDadoReal?.map((x) => x.parte)).toContain('FL2')
  })
})
