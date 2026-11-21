import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo, TipoCard } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { NATUREZA_DA_FATIA_T3 } from '../core/natureza-projeto'
import { calcularE4 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)

const projeto = (id: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-08-01T08:00:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-08-01T08:00:00-03:00'],
    ['Em desenvolvimento', '2026-08-10T08:00:00-03:00'],
  ],
})
const filha = (
  id: string,
  pai: string,
  tipo: TipoCard,
  extra: Partial<EspecCard> = {},
): EspecCard => ({
  id,
  pai,
  tipo,
  criado: '2026-08-11T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-08-11T08:00:00-03:00',
    '2026-08-12T08:00:00-03:00',
    '2026-08-13T08:00:00-03:00',
    '2026-09-10T10:00:00-03:00',
  ),
  ...extra,
})
const nat = (r: ReturnType<typeof calcularE4>) => {
  const soma = (n: 'Manter' | 'Evoluir') =>
    r.trimestres.reduce(
      (t, x) => t + (x.iniciadosPorNatureza.find((y) => y.natureza === n)?.n ?? 0),
      0,
    )
  return {
    evoluir: soma('Evoluir'),
    manter: soma('Manter'),
    semEntrega: r.trimestres.reduce((t, x) => t + (x.iniciadosSemEntregaConcluida ?? 0), 0),
    iniciados: r.trimestres.reduce((t, x) => t + x.iniciados, 0),
  }
}

describe('E4: Evoluir e Manter pelas fatias do T3 das entregas filhas (Q-9, Q-13 C, Q-13b)', () => {
  it('mapeamento fatia → natureza: Correção e Saúde = Manter; Produto e Habilitador = Evoluir', () => {
    expect(NATUREZA_DA_FATIA_T3).toEqual({
      'Correção em produção': 'Manter',
      'Saúde técnica e de processo': 'Manter',
      Produto: 'Evoluir',
      Habilitador: 'Evoluir',
    })
  })

  it('projeto só com Produto conta Evoluir (1 e 0), sem contagem à parte', () => {
    const r = calcularE4(ctxDe([projeto('p'), filha('f1', 'p', 'Trabalho de produto')]), F)
    expect(r.campoDisponivel).toBe(true)
    expect(nat(r)).toEqual({ evoluir: 1, manter: 0, semEntrega: 0, iniciados: 1 })
    expect(SCHEMAS_RESULTADO.E4.safeParse(r).success).toBe(true)
  })

  it('3 filhas Produto e 1 Correção: 0,75 Evoluir e 0,25 Manter', () => {
    const r = calcularE4(
      ctxDe([
        projeto('p'),
        filha('f1', 'p', 'Trabalho de produto'),
        filha('f2', 'p', 'Trabalho de produto'),
        filha('f3', 'p', 'Habilitador'),
        filha('f4', 'p', 'Defeito em produção'),
      ]),
      F,
    )
    expect(nat(r)).toEqual({ evoluir: 0.75, manter: 0.25, semEntrega: 0, iniciados: 1 })
  })

  it('projeto sem filha concluída cai na contagem à parte, fora de Evoluir e Manter', () => {
    const aberta = filha('f1', 'p', 'Trabalho de produto', {
      trilha: [
        ['Aguardando priorização', '2026-08-11T08:00:00-03:00'],
        ['Em desenvolvimento', '2026-08-13T08:00:00-03:00'],
      ],
    })
    const r = calcularE4(ctxDe([projeto('p'), aberta, projeto('q')]), F)
    expect(nat(r)).toEqual({ evoluir: 0, manter: 0, semEntrega: 2, iniciados: 2 })
  })

  it('Manter vem de Saúde técnica (Melhoria) e Correção; filha descartada não conta', () => {
    const r = calcularE4(
      ctxDe([
        projeto('p'),
        filha('f1', 'p', 'Melhoria'),
        filha('f2', 'p', 'Incidente'),
        filha('f3', 'p', 'Trabalho de produto', { descarte: '2026-09-11T08:00:00-03:00' }),
      ]),
      F,
    )
    expect(nat(r)).toEqual({ evoluir: 0, manter: 1, semEntrega: 0, iniciados: 1 })
  })

  it('a filha conta mesmo com filtro de sistema que não é o dela', () => {
    const r = calcularE4(
      ctxDe([projeto('p'), filha('f1', 'p', 'Habilitador', { sistema: 'Outro' })]),
      { ...F, sistema: ['protheus'] },
    )
    expect(nat(r).evoluir).toBe(1)
  })
})
