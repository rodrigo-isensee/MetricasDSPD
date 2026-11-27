import { describe, expect, it, vi } from 'vitest'
import type { VersaoCriterio } from '@metricas-dspd/contratos'

// Módulo real: o setup global troca o marco por "sem marco" só para os testes legados de cálculo.
const real = await vi.importActual<typeof import('./criterios')>('./criterios')
const {
  MARCO_ZERO_CRITERIO,
  VERSAO_CRITERIO_T15_TAMANHO_SPRINT,
  VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE,
  marcacoesNoPeriodo,
  criteriosDe,
} = real

const v = (id: string, data: string): VersaoCriterio => ({
  id,
  data,
  descricao: id,
  afeta: ['O13'],
})

describe('marco zero da T2.6 (P-110-29 = A)', () => {
  const periodo = { inicio: '2026-10-01', fim: '2026-12-31' }
  // Até o dia anterior à versão dos tipos com nome real (2026-11-24), que marca as métricas por tipo (as de fixture usam a T15, que ela não afeta).
  const periodoAntesDosTipos = { inicio: '2026-10-01', fim: '2026-11-23' }

  it('o marco é 2026-11-19', () => {
    expect(MARCO_ZERO_CRITERIO).toBe('2026-11-19')
  })

  it('versão anterior ao marco não marca', () => {
    expect(marcacoesNoPeriodo('O13', periodo, [v('antiga', '2026-11-18')])).toEqual([])
  })

  it('versão no marco e depois do marco marca', () => {
    const ids = marcacoesNoPeriodo('O13', periodo, [
      v('depois', '2026-12-01'),
      v('no-marco', '2026-11-19'),
    ]).map((m) => m.id)
    expect(ids).toEqual(['no-marco', 'depois'])
  })

  it('série e janela de uma série que cruza só versões antigas ficam sem aviso, sem apagar o registro', () => {
    const versoes = [v('a', '2026-10-14'), v('b', '2026-11-10')]
    const c = criteriosDe('O13', periodo, periodo, versoes)
    expect(c).toEqual({ serie: [], janela: [] })
    expect(versoes).toHaveLength(2)
  })

  it('mistura: só as versões do marco em diante entram, em ordem de data', () => {
    const c = criteriosDe('O13', periodo, periodo, [
      v('nova', '2026-12-02'),
      v('velha', '2026-11-10'),
      v('marco', '2026-11-19'),
    ])
    expect(c.serie.map((m) => m.id)).toEqual(['marco', 'nova'])
    expect(c.janela.map((m) => m.id)).toEqual(['marco', 'nova'])
  })

  it('a T15 de 19/11 faz parte do marco zero e não marca (P-110-33)', () => {
    expect(VERSAO_CRITERIO_T15_TAMANHO_SPRINT.data).toBe('2026-11-19')
    expect(marcacoesNoPeriodo('T15', periodoAntesDosTipos, [])).toEqual([])
    expect(
      marcacoesNoPeriodo('T15', periodoAntesDosTipos, [VERSAO_CRITERIO_T15_TAMANHO_SPRINT]),
    ).toEqual([])
  })

  it('o O22 de 19/11 faz parte do marco zero e não marca na janela que cruza a data', () => {
    expect(VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE.data).toBe('2026-11-19')
    expect(marcacoesNoPeriodo('O22', periodoAntesDosTipos, [])).toEqual([])
    expect(
      marcacoesNoPeriodo('O22', periodoAntesDosTipos, [VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE]),
    ).toEqual([])
  })

  it('versão de fixture de 19/11 de outra métrica marca; a de 20/11 também', () => {
    const ids = marcacoesNoPeriodo('O13', periodo, [
      v('de-20', '2026-11-20'),
      v('de-19', '2026-11-19'),
    ]).map((m) => m.id)
    expect(ids).toEqual(['de-19', 'de-20'])
  })
})
