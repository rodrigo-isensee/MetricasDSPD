import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, diaDeIso, mesDeDia } from '../../core/calendario'
import { criarContextoBM } from '../indice'
import { concluidosDeDemanda } from '../o4'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from '../testing'
import { entregasDoMes } from './entregas'

// CPE-1 (119): as stories entregues no mês, com o dia local da entrega; a mesma seleção do O4.
const f: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const card = (id: string, fim: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-08-20T09:00-03:00',
  trilha: trilhaSimples(
    '2026-08-20T09:00-03:00',
    '2026-08-20T10:00-03:00',
    '2026-08-21T09:00-03:00',
    fim,
  ),
  ...extra,
})
const ctxDe = (especs: EspecCard[]) =>
  criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO)

describe('CPE-1: entregasDoMes', () => {
  it('devolve só story, nunca frente nem projeto', () => {
    const c = ctxDe([
      card('S', '2026-09-10T09:00-03:00'),
      card('F', '2026-09-10T09:00-03:00', { gran: 'frente' }),
      card('P', '2026-09-10T09:00-03:00', { gran: 'projeto' }),
    ])
    expect(entregasDoMes(c, f, '2026-09').map((e) => e.cardId)).toEqual(['S'])
  })

  it('entregue no último dia do mês entra; no primeiro do mês seguinte não (dia local)', () => {
    const c = ctxDe([card('ULT', '2026-09-30T23:30-03:00'), card('PRI', '2026-10-01T00:30-03:00')])
    const set = entregasDoMes(c, f, '2026-09')
    expect(set.map((e) => e.cardId)).toEqual(['ULT'])
    expect(set[0]?.ateDia).toBe(diaDeIso('2026-09-30'))
    expect(entregasDoMes(c, f, '2026-10').map((e) => e.cardId)).toEqual(['PRI'])
  })

  it('card reentregue vale a última entrega (K-679)', () => {
    const c = ctxDe([
      card('R', '2026-08-30T09:00-03:00', {
        trilha: [
          ...trilhaSimples(
            '2026-08-20T09:00-03:00',
            '2026-08-20T10:00-03:00',
            '2026-08-21T09:00-03:00',
            '2026-08-30T09:00-03:00',
          ),
          ['Em desenvolvimento', '2026-09-05T09:00-03:00'],
          ['Entregue', '2026-09-12T09:00-03:00'],
        ],
      }),
    ])
    expect(entregasDoMes(c, f, '2026-08')).toEqual([])
    expect(entregasDoMes(c, f, '2026-09')).toEqual([
      { cardId: 'R', ateDia: diaDeIso('2026-09-12') },
    ])
  })

  it('a contagem bate com concluidosDeDemanda do mesmo mês', () => {
    const c = ctxDe([
      card('A', '2026-09-03T09:00-03:00'),
      card('B', '2026-09-30T23:59-03:00'),
      card('C', '2026-10-01T00:01-03:00'),
      card('D', '2026-09-15T09:00-03:00', { gran: 'frente' }),
    ])
    const doMes = concluidosDeDemanda(c, f).filter((i) => mesDeDia(i.dia) === '2026-09')
    expect(entregasDoMes(c, f, '2026-09')).toHaveLength(doMes.length)
    expect(doMes).toHaveLength(2)
  })

  it('não importa o Acelerato', () => {
    const fonte = readFileSync(new URL('./entregas.ts', import.meta.url), 'utf8')
    expect(fonte).not.toMatch(/^import .*acelerato/m)
  })
})
