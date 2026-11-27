import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import {
  calcularO10,
  calcularO11,
  calcularO14,
  calcularO15,
  calcularO16,
  calcularO8,
  calcularO9,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// QA K-592 L3a (ADR 0039, decisão 11a e "n = 0, nada"): com 0 item o campo velho segue como hoje e NENHUM irmão
// <campo>AmostraPequena aparece, em O8, O9, O10, O11, O14, O15 e O16 (o autor só prova n = 19 e n = 20 nessas sete).
// Quebra se: o piso do irmão deixar de ser 1 (n >= 0), ou uma métrica emitir o irmão sem item na amostra.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)
const chavesIrmao = (v: unknown, achadas: string[] = []): string[] => {
  if (Array.isArray(v)) v.forEach((x) => chavesIrmao(x, achadas))
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) {
      if (k.endsWith('AmostraPequena')) achadas.push(k)
      chavesIrmao(x, achadas)
    }
  return achadas
}
// cartões que existem mas não entram na amostra de O8, O9, O11, O14, O15 e O16 (nenhuma entrega, vazão zero)
const semAmostra: EspecCard[][] = [
  [],
  [
    {
      id: 'X0',
      tipo: 'Bug interno',
      origemBug: 'Código',
      criado: '2026-09-10T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']],
    },
  ],
  [
    {
      id: 'P0',
      tipo: 'Melhoria',
      criado: '2026-09-01T09:00-03:00',
      trilha: [
        ['Aguardando priorização', '2026-09-01T09:00-03:00'],
        ['Pronto para desenvolver', '2026-09-01T10:00-03:00'],
      ],
    },
  ],
]
const metricas = {
  O8: calcularO8,
  O9: calcularO9,
  O10: calcularO10,
  O11: calcularO11,
  O14: calcularO14,
  O15: calcularO15,
  O16: calcularO16,
} as const

describe('QA L3a: n = 0 não gera irmão', () => {
  for (const [id, calcular] of Object.entries(metricas))
    it(`${id}: sem item na amostra, nenhum irmão AmostraPequena`, () => {
      // O10 conta o backlog não iniciado: os cartões de ruído são amostra dele, então só a base vazia é n = 0
      ;(id === 'O10' ? semAmostra.slice(0, 1) : semAmostra).forEach((cartoes, i) =>
        expect(chavesIrmao(calcular(ctxDe(cartoes), F)), `cenário ${i}`).toEqual([]),
      )
    })
})

describe('O11: período invertido (de depois de ate) não tem mês', () => {
  it('sem linhas, base 0 e sem semanas de backlog pronto', () => {
    const r = calcularO11(ctxDe([]), {
      ...F,
      periodo: { tipo: 'custom', de: '2026-10-09', ate: '2026-09-30' },
    })
    expect(r.meses).toEqual([])
    expect(r.semanasDeBacklogPronto).toBeNull()
    expect(r.base.n).toBe(0)
  })
})
