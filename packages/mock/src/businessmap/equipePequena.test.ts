import { describe, expect, it } from 'vitest'
import type { DimCard, FatoBloqueio, FatoTransicao } from '@metricas-dspd/metricas/businessmap'
import { gerarBaseMock } from '..'
import { EQUIPE_PEQUENA, reduzirEquipePequena } from './equipePequena'

const card = (id: string, extra: Partial<DimCard> = {}): DimCard =>
  ({
    card_id: id,
    equipe: 'Outra',
    granularidade: 'story',
    card_pai: null,
    origem_bug: null,
    ...extra,
  }) as DimCard

const trans = (id: string): FatoTransicao => ({ card_id: id }) as FatoTransicao
const bloq = (id: string): FatoBloqueio => ({ card_id: id }) as FatoBloqueio

describe('reduzirEquipePequena (K-298)', () => {
  const mv = (id: string, extra: Partial<DimCard> = {}) =>
    card(id, { equipe: EQUIPE_PEQUENA, ...extra })

  it('das stories da equipe pequena fica a 1ª de cada 3, na ordem do array', () => {
    const cards = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => mv(id))
    const r = reduzirEquipePequena(cards, [], [])
    expect(r.cards.map((c) => c.card_id)).toEqual(['a', 'd', 'g'])
  })

  it('subtarefa (card_pai) e bug filho (origem_bug) saem com a story, em cascata; transições e bloqueios vão junto', () => {
    const cards = [
      mv('s1'),
      mv('s2'),
      mv('sub', { card_pai: 's2', granularidade: 'tarefa' as DimCard['granularidade'] }),
      mv('sub-sub', { card_pai: 'sub', granularidade: 'tarefa' as DimCard['granularidade'] }),
      card('bug', { origem_bug: 's2' }),
      card('bug-do-bug', { origem_bug: 'bug' }),
      mv('filho-de-s1', { card_pai: 's1', granularidade: 'tarefa' as DimCard['granularidade'] }),
    ]
    const r = reduzirEquipePequena(
      cards,
      cards.map((c) => trans(c.card_id)),
      cards.map((c) => bloq(c.card_id)),
    )
    expect(r.cards.map((c) => c.card_id)).toEqual(['s1', 'filho-de-s1'])
    expect(r.transicoes.map((t) => t.card_id)).toEqual(['s1', 'filho-de-s1'])
    expect(r.bloqueios.map((b) => b.card_id)).toEqual(['s1', 'filho-de-s1'])
  })

  it('outras equipes, frente e projeto da equipe pequena ficam como estão', () => {
    const cards = [
      mv('m1'),
      mv('m2'),
      mv('frente', { granularidade: 'frente' as DimCard['granularidade'] }),
      mv('projeto', { granularidade: 'projeto' as DimCard['granularidade'] }),
      ...['o1', 'o2', 'o3', 'o4'].map((id) => card(id)),
    ]
    const r = reduzirEquipePequena(cards, [trans('o2')], [bloq('o3')])
    expect(r.cards.map((c) => c.card_id)).toEqual([
      'm1',
      'frente',
      'projeto',
      'o1',
      'o2',
      'o3',
      'o4',
    ])
    expect(r.transicoes).toHaveLength(1)
    expect(r.bloqueios).toHaveLength(1)
  })

  it('sem entrada da equipe pequena, nada muda e a entrada não é alterada', () => {
    const cards = [card('x'), card('y')]
    const r = reduzirEquipePequena(cards, [], [])
    expect(r.cards).toEqual(cards)
    expect(cards).toHaveLength(2)
  })

  it('na semente: a equipe pequena fica com menos de 20 itens por tipo nas 12 semanas e as outras seguem com 20 ou mais', () => {
    const { bm, config } = gerarBaseMock()
    const fim = Date.parse(config.hoje)
    const ini = fim - 12 * 7 * 86_400_000
    const porEquipeTipo = new Map<string, number>()
    for (const c of bm.cards) {
      if (c.concluido_em === null || c.concluido_em < ini || c.concluido_em > fim) continue
      if (c.granularidade !== 'story') continue
      const k = `${c.equipe}|${c.tipo}`
      porEquipeTipo.set(k, (porEquipeTipo.get(k) ?? 0) + 1)
    }
    const pequena = [...porEquipeTipo].filter(([k]) => k.startsWith(`${EQUIPE_PEQUENA}|`))
    expect(pequena.length).toBeGreaterThan(0)
    for (const [, n] of pequena) expect(n).toBeLessThan(20)
    expect(
      [...porEquipeTipo].some(([k, n]) => !k.startsWith(`${EQUIPE_PEQUENA}|`) && n >= 20),
    ).toBe(true)
  })
})
