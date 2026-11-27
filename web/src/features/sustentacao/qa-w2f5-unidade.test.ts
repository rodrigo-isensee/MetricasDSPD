import { describe, expect, it } from 'vitest'
import { fmtPrazoNaUnidade } from './formatar'

const HD = 8.8

describe('QA W2-F5: unidade da linha do S1 (a do alvo no PROC), fronteiras', () => {
  it('59 min e 60 min do típico ficam em min quando o alvo está em min', () => {
    expect(fmtPrazoNaUnidade(59 / 60, 'min', 'util', HD)).toBe('59 min úteis')
    expect(fmtPrazoNaUnidade(1, 'min', 'util', HD)).toBe('60 min úteis')
  })

  it('2 dias úteis em unidade h continua em h; em unidade dia vira 2 dias úteis', () => {
    expect(fmtPrazoNaUnidade(2 * HD, 'h', 'util', HD)).toBe('17,6 h úteis')
    expect(fmtPrazoNaUnidade(2 * HD, 'dia', 'util', HD)).toBe('2 dias úteis')
  })

  it('48 h corridas em unidade h continua em h; em unidade dia vira 2 dias corridos', () => {
    expect(fmtPrazoNaUnidade(48, 'h', 'corrido', HD)).toBe('48 h corridas')
    expect(fmtPrazoNaUnidade(48, 'dia', 'corrido', HD)).toBe('2 dias corridos')
  })

  it('o alvo manda: alvo de 3 dias com típico de 10 min sai em dias úteis', () => {
    expect(fmtPrazoNaUnidade(10 / 60, 'dia', 'util', HD)).toBe('0,02 dia útil')
  })

  it('menos de 0,01: 0,01 exato ainda escreve o número; abaixo escreve o aviso, em cada unidade', () => {
    expect(fmtPrazoNaUnidade(0.01, 'h', 'util', HD)).toBe('0,01 h útil')
    expect(fmtPrazoNaUnidade(0.0049, 'h', 'util', HD)).toBe('menos de 0,01 h útil')
    expect(fmtPrazoNaUnidade(0.00001, 'dia', 'corrido', HD)).toBe('menos de 0,01 dia corrido')
  })

  it('zero fica como número, nunca "menos de 0,01"', () => {
    expect(fmtPrazoNaUnidade(0, 'h', 'util', HD)).toBe('0 h útil')
  })

  it('linha sem unidade de exibição (vigência anterior): não deduz do valor', () => {
    expect(fmtPrazoNaUnidade(100, null, 'util', HD)).toBe('100 h úteis')
  })
})
