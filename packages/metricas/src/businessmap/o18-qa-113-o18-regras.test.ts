/**
 * QA do pedido 113 (O18, decisões 33a e 35b): só bug ativo conta, janela de 30 dias da entrega, marca de critério.
 * Fixtures à mão; cada teste diz o que precisa quebrar para ele falhar.
 */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { VERSAO_CRITERIO_O18_ATIVO_E_PAI } from '../core/criterios'
import { calcularO18 } from './index'
import { criarContextoBM } from './indice'
import { trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '6m' } }
const HOJE = '2026-12-10T18:00-03:00'
// entrega em 2026-07-10T17:00-03:00
const entrega: EspecCard = {
  id: 'E1',
  criado: '2026-07-01T09:00-03:00',
  trilha: trilhaSimples(
    '2026-07-01T09:00-03:00',
    '2026-07-01T10:00-03:00',
    '2026-07-02T08:00-03:00',
    '2026-07-10T17:00-03:00',
  ),
}
const bug = (id: string, criado: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  tipo: 'Bug interno',
  origemBug: 'E1',
  criado,
  trilha: [['Aguardando priorização', criado]],
  ...extra,
})
const o18 = (bugs: EspecCard[], ajusta?: (base: ReturnType<typeof umaBase>) => void) => {
  const base = umaBase([entrega, ...bugs])
  ajusta?.(base)
  return calcularO18(criarContextoBM(base, HOJE, CALENDARIO_PADRAO), F)
}

describe('O18 QA (35b, 33a, T2.6)', () => {
  it('35b: bug excluído (nunca entregue) não conta, e bug ativo ao lado conta', () => {
    const r = o18(
      [bug('B1', '2026-07-12T09:00-03:00'), bug('B2', '2026-07-13T09:00-03:00')],
      (b) => {
        const c = b.cards.find((x) => x.card_id === 'B2')
        if (c) c.excluido_em = Date.parse('2026-07-14T09:00-03:00')
      },
    )
    expect(r.totais).toMatchObject({ entregues: 1, comBug: 1, bugs: 1 })
  })

  it('35b: só bug descartado ou excluído deixa a entrega sem bug', () => {
    const r = o18([bug('B1', '2026-07-12T09:00-03:00', { descarte: '2026-07-13T09:00-03:00' })])
    expect(r.totais).toMatchObject({ entregues: 1, comBug: 0, bugs: 0 })
  })

  it('35b: Defeito em produção ativo conta; descartado não', () => {
    const r = o18([
      bug('D1', '2026-07-12T09:00-03:00', { tipo: 'Defeito em produção' }),
      bug('D2', '2026-07-12T10:00-03:00', {
        tipo: 'Defeito em produção',
        descarte: '2026-07-13T09:00-03:00',
      }),
    ])
    expect(r.totais).toMatchObject({ comBug: 1, bugs: 1 })
  })

  it('janela: 30 dias após a entrega conta, 31 não (fronteira)', () => {
    // entrega 07-10T17:00 + 30 dias = 08-09T17:00
    const r = o18([bug('B30', '2026-08-09T16:59-03:00'), bug('B31', '2026-08-09T17:01-03:00')])
    expect(r.totais).toMatchObject({ comBug: 1, bugs: 1 })
    const r31 = o18([bug('B31', '2026-08-10T17:00-03:00')])
    expect(r31.totais).toMatchObject({ comBug: 0, bugs: 0 })
  })

  it('33a: bug criado antes da entrega conta (a janela só corta o fim)', () => {
    const r = o18([bug('BA', '2026-07-05T09:00-03:00')])
    expect(r.totais).toMatchObject({ comBug: 1, bugs: 1 })
  })

  it('T2.6: o O18 traz a marca do critério de 2026-11-24 na série e na janela', () => {
    const r = o18([bug('B1', '2026-07-12T09:00-03:00')])
    const ids = (m: { id: string }[]) => m.map((x) => x.id)
    expect(ids(r.criterios.serie)).toContain(VERSAO_CRITERIO_O18_ATIVO_E_PAI.id)
    expect(ids(r.criterios.janela)).toContain(VERSAO_CRITERIO_O18_ATIVO_E_PAI.id)
    expect(VERSAO_CRITERIO_O18_ATIVO_E_PAI.afeta).toEqual(['O18'])
  })
})
