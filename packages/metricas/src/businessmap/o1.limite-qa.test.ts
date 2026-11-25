import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO1 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase } from './testing'
import type { BaseBM } from './modelo'

// QA do pedido 113, E3.22 (decisões 12a e 20a): fronteiras do limite do O1 sem filtro e com filtro.
const trilha = trilhaSimples(
  '2026-09-01T09:00-03:00',
  '2026-09-01T10:00-03:00',
  '2026-09-02T08:00-03:00',
  '2026-09-30T17:00-03:00',
).slice(0, 3)

function baseN(
  nomes: string[],
  limiteFluxo: Record<string, number>,
  pessoas: Record<string, number> | undefined,
  porColuna = true,
): BaseBM {
  const b = umaBase([{ id: 'W1', criado: '2026-09-01T09:00-03:00', trilha }])
  b.cards[0]!.quadro_id = '35'
  return {
    ...b,
    config: {
      ...b.config,
      limite_wip_fluxo: limiteFluxo,
      ...(porColuna ? { limite_wip_por_coluna: true } : {}),
      equipes: nomes.map((nome) => ({ nome, sistemas: [] })),
      ...(pessoas ? { pessoas_por_time: pessoas } : {}),
    },
  }
}
const o1 = (b: BaseBM, equipe: string[]) =>
  calcularO1(criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO), {
    equipe,
    tipo: [],
    sistema: [],
    periodo: { tipo: '12s' },
  })

const times48 = Array.from({ length: 48 }, (_, i) => 'Time ' + String(i + 1).padStart(2, '0'))
const limitados13 = Object.fromEntries(times48.slice(0, 13).map((n, i) => [n, i + 1]))
const soma13 = (13 * 14) / 2

describe('QA 113 E3.22: limite do O1 com vários times', () => {
  it('48 times, só 13 com limite no BusinessMap e sem pessoas: sem limite e sem aderência (o bug)', () => {
    const r = o1(baseN(times48, limitados13, undefined), [])
    expect(r.equipesConsideradas).toBe(48)
    expect(r.hoje.limite).toBe(0)
    expect(r.hoje.acimaDoLimite).toBe(0)
    expect(r.statusMeta).toBe('sem-referencia')
  })

  it('48 times, 13 do BusinessMap + 35 por pessoa: soma exata dos 48 limites', () => {
    const pessoas = Object.fromEntries(times48.slice(13).map((n, i) => [n, (i % 4) + 1]))
    const dePessoas = times48.slice(13).reduce((s, _n, i) => s + 2 * ((i % 4) + 1), 0)
    const r = o1(baseN(times48, limitados13, pessoas), [])
    expect(r.hoje.limite).toBe(soma13 + dePessoas)
    expect(r.statusMeta).not.toBe('sem-referencia')
  })

  it('um único time do recorte sem limite nem pessoas derruba o limite de todos (47 de 48 não basta)', () => {
    const pessoas = Object.fromEntries(times48.slice(13, 47).map((n) => [n, 1]))
    const r = o1(baseN(times48, limitados13, pessoas), [])
    expect(r.hoje.limite).toBe(0)
    expect(r.statusMeta).toBe('sem-referencia')
  })

  it('pessoas 0 não vale limite (0 itens): time segue sem limite, e 1 pessoa vale 2', () => {
    const nomes = ['Equipe A', 'Equipe B']
    expect(o1(baseN(nomes, {}, { 'Equipe A': 0 }), ['equipe-a']).hoje.limite).toBe(0)
    expect(o1(baseN(nomes, {}, { 'Equipe A': 0 }), ['equipe-a']).statusMeta).toBe('sem-referencia')
    expect(o1(baseN(nomes, {}, { 'Equipe A': 1 }), ['equipe-a']).hoje.limite).toBe(2)
    expect(o1(baseN(nomes, {}, { 'Equipe A': 0, 'Equipe B': 5 }), []).hoje.limite).toBe(0)
  })

  it('limite do BusinessMap igual a 0 explícito cai para as pessoas', () => {
    expect(
      o1(baseN(['Equipe A'], { 'Equipe A': 0 }, { 'Equipe A': 3 }), ['equipe-a']).hoje.limite,
    ).toBe(6)
  })

  it('pessoas_por_time ausente, todos os times com limite no BusinessMap: soma do BusinessMap, como antes', () => {
    const r = o1(baseN(['Equipe A', 'Equipe B'], { 'Equipe A': 3, 'Equipe B': 4 }, undefined), [])
    expect(r.hoje.limite).toBe(7)
  })

  it('filtro de dois times, um sem limite: sem limite; filtro com os dois limitados: soma', () => {
    const b = baseN(['Equipe A', 'Equipe B', 'Equipe C'], { 'Equipe A': 3 }, { 'Equipe B': 1 })
    expect(o1(b, ['equipe-a', 'equipe-c']).hoje.limite).toBe(0)
    expect(o1(b, ['equipe-a', 'equipe-b']).hoje.limite).toBe(5)
  })

  it('recorte vazio (nenhum time): sem limite, sem erro', () => {
    const r = o1(baseN([], {}, undefined), [])
    expect(r.hoje.limite).toBe(0)
    expect(r.statusMeta).toBe('sem-referencia')
  })

  it('base semeada (sem a marca por coluna): soma só dos times com limite, pessoas ignoradas, como antes', () => {
    const b = baseN(
      ['Equipe A', 'Equipe B', 'Equipe C'],
      { 'Equipe A': 3, 'Equipe B': 4 },
      { 'Equipe C': 9 },
      false,
    )
    expect(o1(b, []).hoje.limite).toBe(7)
    expect(o1(b, ['equipe-c']).hoje.limite).toBe(0)
    expect(o1(b, ['equipe-c']).statusMeta).not.toBe('sem-referencia')
  })
})
