import { describe, expect, it } from 'vitest'
import { fmtPrazoNaUnidade } from './formatar'

const HD = 8

type Un = 'min' | 'h' | 'dia'

/** Monta as células da linha como o CartaoS1: alvo, típico, P85, P95 e média, todos na unidade do alvo (PROC). */
function linha(valores: number[], un: Un | null, relogio: 'util' | 'corrido' = 'util') {
  return valores.map((h) => fmtPrazoNaUnidade(h, un, relogio, HD))
}

describe('S1: a linha usa a unidade do alvo no PROC (decisão do dono Q-099-11)', () => {
  it('alvo em min (P1, 15 min corridos): típico, P85, P95 e média saem em min, mesmo acima de 60 min', () => {
    expect(linha([0.25, 40 / 60, 1.5, 3, 2], 'min', 'corrido')).toEqual([
      '15 min corridos',
      '40 min corridos',
      '90 min corridos',
      '180 min corridos',
      '120 min corridos',
    ])
  })

  it('alvo em dia útil: valores pequenos continuam em dias úteis', () => {
    expect(linha([8, 4, 24, 20], 'dia')).toEqual([
      '1 dia útil',
      '0,5 dia útil',
      '3 dias úteis',
      '2,5 dias úteis',
    ])
  })

  it('alvo em h úteis: valor de 3 dias sai em h, não em dias', () => {
    expect(linha([4, 24], 'h')).toEqual(['4 h úteis', '24 h úteis'])
  })

  it('prioridades diferentes ficam cada uma na sua unidade', () => {
    expect(linha([0.5], 'min', 'corrido')[0]).toBe('30 min corridos')
    expect(linha([40], 'dia')[0]).toBe('5 dias úteis')
  })

  it('positivo que arredonda para zero escreve "menos de 0,01 <unidade>"', () => {
    expect(fmtPrazoNaUnidade(0.001, 'dia', 'util', HD)).toBe('menos de 0,01 dia útil')
    expect(fmtPrazoNaUnidade(0.00001, 'h', 'util', HD)).toBe('menos de 0,01 h útil')
    expect(fmtPrazoNaUnidade(0.0000001, 'min', 'corrido', HD)).toBe('menos de 0,01 min corrido')
  })

  it('dia corrido vale 24 h; dia útil vale as horas do dia útil', () => {
    expect(fmtPrazoNaUnidade(48, 'dia', 'corrido', HD)).toBe('2 dias corridos')
    expect(fmtPrazoNaUnidade(16, 'dia', 'util', HD)).toBe('2 dias úteis')
  })
})
