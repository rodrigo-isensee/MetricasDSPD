import { describe, expect, it } from 'vitest'
import { equipesDoSetor, equipesForaDoSetor } from './cascataSetor'

const EQUIPES = [
  { id: 'a', nome: 'Equipe A', setorId: 'plataformas' },
  { id: 'b', nome: 'Equipe B', setorId: 'vendas' },
  { id: 'c', nome: 'Equipe C' },
]

describe('cascata setor para equipe (110, E2.270)', () => {
  it('sem setor escolhido, oferece todas as equipes', () => {
    expect(equipesDoSetor(EQUIPES, [])).toEqual(EQUIPES)
    expect(equipesDoSetor(EQUIPES, undefined)).toEqual(EQUIPES)
  })
  it('com setor escolhido, oferece só as equipes dele (equipe sem setor fica de fora)', () => {
    expect(equipesDoSetor(EQUIPES, ['plataformas']).map((o) => o.id)).toEqual(['a'])
    expect(equipesDoSetor(EQUIPES, ['plataformas', 'vendas']).map((o) => o.id)).toEqual(['a', 'b'])
  })
  it('resposta sem a relação (campo ausente) não restringe a lista', () => {
    const sem = [
      { id: 'a', nome: 'A' },
      { id: 'b', nome: 'B' },
    ]
    expect(equipesDoSetor(sem, ['plataformas'])).toEqual(sem)
    expect(equipesForaDoSetor(sem, ['a'], ['plataformas'])).toEqual([])
  })
  it('equipe escolhida que não é do setor novo sai da seleção; a do setor fica', () => {
    expect(equipesForaDoSetor(EQUIPES, ['a', 'b'], ['plataformas'])).toEqual(['b'])
    expect(equipesForaDoSetor(EQUIPES, ['a', 'b'], [])).toEqual([])
  })
})
