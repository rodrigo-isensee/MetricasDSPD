import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import {
  VERSAO_CRITERIO_HABILITADOR_T3,
  VERSAO_CRITERIO_TIPOS_NOME_REAL,
  VERSOES_DA_BIBLIOTECA,
} from '../core/criterios'
import { tiposDoContexto, tiposPresentes } from './comum'
import { calcularO3, calcularO7 } from './index'
import { criarContextoBM } from './indice'
import { fatiaT3De } from './t3'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// Pedido 113, E13.20 (decisões do dono de 24/11, 31a): "Trabalho de produto" não existe; cada tipo sem categoria especial aparece com o nome real.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const um = (id: string, tipo: string, dia: number): EspecCard => ({
  id,
  tipo,
  criado: '2026-09-01T09:00-03:00',
  trilha: trilhaSimples(
    '2026-09-01T09:00-03:00',
    '2026-09-01T10:00-03:00',
    '2026-09-02T08:00-03:00',
    `2026-09-${String(dia).padStart(2, '0')}T17:00-03:00`,
  ),
})
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)
const BASE = [
  um('A', 'História', 3),
  um('B', 'Item de trabalho', 4),
  um('C', 'História', 5),
  um('D', 'Melhoria', 6),
  um('E', 'Gestão', 7),
]

describe('lista de tipos', () => {
  it('fixos na ordem do contrato, depois os nomes reais em ordem neutra, sem repetir', () => {
    expect(tiposPresentes(['Gestão', 'Melhoria', 'Bug interno', 'História', 'Gestão'])).toEqual([
      'Melhoria',
      'Bug interno',
      'Gestão',
      'História',
    ])
  })
  it('o contexto lista todos os fixos (como antes) mais os nomes reais das stories', () => {
    const t = tiposDoContexto(ctxDe(BASE))
    expect(t.slice(-3)).toEqual(['Gestão', 'História', 'Item de trabalho'])
    expect(t).toContain('Incidente')
    expect(t).not.toContain('Trabalho de produto')
  })
})

describe('métricas por tipo com nome real', () => {
  it('O3: cada nome real é uma classe, nunca misturada; Melhoria segue como a categoria', () => {
    const classes = calcularO3(ctxDe(BASE), F).classes.filter((c) => c.n > 0)
    expect(Object.fromEntries(classes.map((c) => [c.tipo, c.n]))).toEqual({
      Melhoria: 1,
      Gestão: 1,
      História: 2,
      'Item de trabalho': 1,
    })
  })
  it('O7: o tipo com nome real aparece e nenhum "Trabalho de produto"', () => {
    const tipos = calcularO7(ctxDe(BASE), F).porTipo.map((t) => t.tipo)
    expect(tipos).toEqual(expect.arrayContaining(['História', 'Item de trabalho', 'Gestão']))
    expect(tipos).not.toContain('Trabalho de produto')
  })
  it('o filtro Tipo casa pelo nome real e pelo id (slug) que vem da URL', () => {
    for (const filtro of [['História'], ['historia']]) {
      const classes = calcularO3(ctxDe(BASE), { ...F, tipo: filtro }).classes.filter((c) => c.n > 0)
      expect(classes.map((c) => c.tipo)).toEqual(['História'])
    }
    const item = calcularO3(ctxDe(BASE), { ...F, tipo: ['item-de-trabalho'] }).classes.filter(
      (c) => c.n > 0,
    )
    expect(item.map((c) => c.tipo)).toEqual(['Item de trabalho'])
  })
  it('T3: o tipo com nome real segue na fatia Produto (o T3 não muda de número)', () => {
    const { marcos } = ctxDe(BASE).idx
    expect(marcos.filter((m) => m.card.tipo !== 'Melhoria').map((m) => fatiaT3De(m))).toEqual([
      'Produto',
      'Produto',
      'Produto',
      'Produto',
    ])
  })
})

describe('versão de critério dos tipos com nome real (T2.6)', () => {
  it('tem a data de hoje do pedido, está na biblioteca e afeta o mesmo que o Habilitador, menos o T3', () => {
    expect(VERSAO_CRITERIO_TIPOS_NOME_REAL.data).toBe('2026-11-24')
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_TIPOS_NOME_REAL)
    expect(VERSAO_CRITERIO_TIPOS_NOME_REAL.afeta).toEqual(
      VERSAO_CRITERIO_HABILITADOR_T3.afeta.filter((m) => m !== 'T3'),
    )
    expect(VERSAO_CRITERIO_TIPOS_NOME_REAL.afeta).not.toContain('T3')
  })
})
