import { describe, expect, it } from 'vitest'
import {
  marcacoesNoPeriodo,
  VERSAO_CRITERIO_T12_DADO_REAL,
  VERSOES_DA_BIBLIOTECA,
} from '../core/criterios'

// QA do E18.165 (pedido 113, decisão 44b): a versão de critério do T12 com dado real existe, vale só para o T12 e é lida por quem cruza 25/11.
describe('qa.t12.criterio', () => {
  const periodo = { inicio: '2026-11-01T00:00:00-03:00', fim: '2026-11-30T23:59:59-03:00' }
  it('a versão está na biblioteca e marca o T12 no período que a cruza, sem marcar T10 nem O1', () => {
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_T12_DADO_REAL)
    const ids = (m: Parameters<typeof marcacoesNoPeriodo>[0]) =>
      marcacoesNoPeriodo(m, periodo, []).map((x) => x.id)
    expect(ids('T12')).toContain('criterio-2026-11-25-t12-dado-real')
    expect(ids('T10')).not.toContain('criterio-2026-11-25-t12-dado-real')
  })
  it('período anterior à versão não a marca', () => {
    const r = marcacoesNoPeriodo(
      'T12',
      { inicio: '2026-10-01T00:00:00-03:00', fim: '2026-10-31T23:59:59-03:00' },
      [],
    )
    expect(r.map((x) => x.id)).not.toContain('criterio-2026-11-25-t12-dado-real')
  })
})
