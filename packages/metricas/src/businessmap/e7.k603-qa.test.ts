import { describe, expect, it } from 'vitest'
import { FATIAS_T3, type FiltrosFluxo, type TipoCard } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularE7 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)
const entregue = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-08-03T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-08-03T08:00:00-03:00',
    '2026-08-04T08:00:00-03:00',
    '2026-08-05T08:00:00-03:00',
    '2026-09-30T10:00:00-03:00',
  ),
  sistema: 'Protheus',
  ...extra,
})

/** K-603 = b: o tipo do card decide a fatia, igual ao T3 (uma amostra por tipo de demanda; Bug interno nunca é demanda). */
const ESPERADO: Record<Exclude<TipoCard, 'Bug interno'>, (typeof FATIAS_T3)[number]> = {
  'Trabalho de produto': 'Produto',
  Iniciativa: 'Produto',
  Habilitador: 'Habilitador',
  'Defeito em produção': 'Correção em produção',
  Incidente: 'Correção em produção',
  Requisição: 'Correção em produção',
  'Dívida técnica': 'Saúde técnica e de processo',
  Melhoria: 'Saúde técnica e de processo',
}

describe('QA K-603: E7 pelas quatro fatias do T3', () => {
  for (const [tipo, fatia] of Object.entries(ESPERADO) as [keyof typeof ESPERADO, string][]) {
    it(`um ${tipo} entregue cai só em ${fatia}`, () => {
      const r = calcularE7(ctxDe([entregue('a', { tipo })]), F)
      const s = r.sistemas[0]
      expect(s?.entregas).toBe(1)
      expect(s?.porNatureza.map((n) => n.natureza)).toEqual([...FATIAS_T3])
      expect(s?.porNatureza.filter((n) => n.taxa.k === 1).map((n) => n.natureza)).toEqual([fatia])
    })
    it(`um ${tipo} com projeto acima cai na mesma fatia`, () => {
      const r = calcularE7(
        ctxDe([entregue('proj', { gran: 'projeto' }), entregue('a', { tipo, pai: 'proj' })]),
        F,
      )
      const s = r.sistemas[0]
      expect(s?.entregas).toBe(1)
      expect(s?.porNatureza.filter((n) => n.taxa.k === 1).map((n) => n.natureza)).toEqual([fatia])
    })
  }

  it('Bug interno não é demanda: fora do E7', () => {
    const r = calcularE7(ctxDe([entregue('b', { tipo: 'Bug interno' })]), F)
    expect(r.total).toBe(0)
  })
})
