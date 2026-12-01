import { describe, expect, it } from 'vitest'
import { rotulosDeProjetos } from './rotuloProjeto'

describe('rotulosDeProjetos', () => {
  it('título repetido com setores diferentes mostra o setor, e o de título único fica como está', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Portal do Cliente', setores: ['Plataformas'] },
      { projetoId: 'P-0011', projeto: 'Portal do Cliente', setores: ['Ciência de Dados'] },
      { projetoId: 'P-0001', projeto: 'Programa B', setores: ['Plataformas'] },
    ]
    expect(lista.map(rotulosDeProjetos(lista))).toEqual([
      'Portal do Cliente (Plataformas)',
      'Portal do Cliente (Ciência de Dados)',
      'Programa B',
    ])
  })

  it('título repetido com o mesmo setor cai no código técnico', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Portal', setores: ['Plataformas'] },
      { projetoId: 'P-0011', projeto: 'Portal', setores: ['Plataformas'] },
    ]
    expect(lista.map(rotulosDeProjetos(lista))).toEqual(['Portal (P-0008)', 'Portal (P-0011)'])
  })

  it('projeto com dois setores lista os dois', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Portal', setores: ['Plataformas', 'Ciência de Dados'] },
      { projetoId: 'P-0011', projeto: 'Portal', setores: ['Plataformas'] },
    ]
    expect(lista.map(rotulosDeProjetos(lista))).toEqual([
      'Portal (Plataformas, Ciência de Dados)',
      'Portal (Plataformas)',
    ])
  })

  it('sem setor (vazio ou ausente) cai no código técnico', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Portal', setores: [] },
      { projetoId: 'P-0011', projeto: 'Portal' },
      { projetoId: 'P-0012', projeto: 'Portal', setores: ['Plataformas'] },
    ]
    expect(lista.map(rotulosDeProjetos(lista))).toEqual([
      'Portal (P-0008)',
      'Portal (P-0011)',
      'Portal (Plataformas)',
    ])
  })

  it('T7 e T9 dão o mesmo rótulo ao mesmo projeto', () => {
    const t7 = [
      { projetoId: 'P-1', projeto: 'Portal', setores: ['Plataformas'] },
      { projetoId: 'P-2', projeto: 'Portal', setores: ['Ciência de Dados'] },
    ]
    const t9 = [...t7].reverse()
    const r7 = rotulosDeProjetos(t7)
    const r9 = rotulosDeProjetos(t9)
    expect(r9(t9[0]!)).toBe(r7(t7[1]!))
    expect(r9(t9[1]!)).toBe(r7(t7[0]!))
  })
  it('A1: um projeto sem setor ao lado de outro com setor dá o nome com o código técnico, nunca "Portal ()"', () => {
    const lista = [
      { projetoId: 'P-0008', projeto: 'Portal', setores: ['Plataformas'] },
      { projetoId: 'P-0011', projeto: 'Portal' },
    ]
    const r = lista.map(rotulosDeProjetos(lista))
    expect(r).toEqual(['Portal (Plataformas)', 'Portal (P-0011)'])
    expect(r.join('|')).not.toContain('()')
  })

  it('repetição calculada sobre as duas tabelas: título só repetido na outra tabela também ganha setor', () => {
    const t7 = [{ projetoId: 'P-1', projeto: 'Portal', setores: ['Plataformas'] }]
    const t9 = [
      { projetoId: 'P-1', projeto: 'Portal', setores: ['Plataformas'] },
      { projetoId: 'P-2', projeto: 'Portal', setores: ['Ciência de Dados'] },
    ]
    const rotulo = rotulosDeProjetos([...t7, ...t9])
    expect(rotulo(t7[0]!)).toBe('Portal (Plataformas)')
    expect(rotulo(t9[0]!)).toBe('Portal (Plataformas)')
    expect(rotulo(t9[1]!)).toBe('Portal (Ciência de Dados)')
  })

  it('o mesmo projeto nas duas tabelas não conta como título repetido', () => {
    const p = { projetoId: 'P-1', projeto: 'Portal', setores: ['Plataformas'] }
    expect(rotulosDeProjetos([p, { ...p }])(p)).toBe('Portal')
  })

  it('o mesmo projeto com setores diferentes no T7 e no T9 tem um rótulo só (registro único)', () => {
    const noT7 = { projetoId: 'P-1', projeto: 'Portal', setores: ['Plataformas'] }
    const noT9 = {
      projetoId: 'P-1',
      projeto: 'Portal',
      setores: ['Plataformas', 'Ciência de Dados'],
    }
    const outro = { projetoId: 'P-2', projeto: 'Portal', setores: ['Ciência de Dados'] }
    const rotulo = rotulosDeProjetos([noT7, outro, noT9])
    expect(rotulo(noT9)).toBe('Portal (Plataformas)')
    expect(rotulo(noT9)).toBe(rotulo(noT7))
  })
})
