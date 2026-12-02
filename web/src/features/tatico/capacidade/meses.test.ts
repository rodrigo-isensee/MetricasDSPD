import { describe, expect, it } from 'vitest'
import { consultaDoMes, equipeDoFiltro, hojeCivil, mesesDoHistorico } from './meses'

describe('mesesDoHistorico', () => {
  it('vai do mês corrente para trás, no máximo 12', () => {
    const m = mesesDoHistorico({ inicio: '2020-01-01' }, '2026-10-23')
    expect(m).toHaveLength(12)
    expect(m[0]).toBe('2026-10')
    expect(m[11]).toBe('2025-11')
  })

  it('não passa do mês de historico.inicio', () => {
    expect(mesesDoHistorico({ inicio: '2026-08-15' }, '2026-10-23')).toEqual([
      '2026-10',
      '2026-09',
      '2026-08',
    ])
  })

  it('atravessa a virada de ano', () => {
    expect(mesesDoHistorico({ inicio: '2025-11-01' }, '2026-02-10')).toEqual([
      '2026-02',
      '2026-01',
      '2025-12',
      '2025-11',
    ])
  })

  it('K-956 A5: o mês corrente é o de hoje, mesmo que o histórico acabe antes', () => {
    expect(mesesDoHistorico({ inicio: '2026-08-01' }, '2026-12-02').slice(0, 2)).toEqual([
      '2026-12',
      '2026-11',
    ])
  })

  it('histórico inválido ou invertido dá lista vazia', () => {
    expect(mesesDoHistorico({ inicio: '2026-10-01' }, '2026-08-01')).toEqual([])
    expect(mesesDoHistorico({ inicio: 'x' }, 'y')).toEqual([])
  })
})

describe('consultaDoMes', () => {
  it('mês fechado: de = dia 1 e ate = último dia (fevereiro bissexto incluso)', () => {
    expect(consultaDoMes('2026-09', 'todas', '2026-10-23')).toEqual({
      mes: '2026-09',
      de: '2026-09-01',
      ate: '2026-09-30',
    })
    expect(consultaDoMes('2024-02', 'todas', '2026-10-23').ate).toBe('2024-02-29')
  })

  it('mês corrente manda ate = hoje', () => {
    expect(consultaDoMes('2026-10', 'todas', '2026-10-23').ate).toBe('2026-10-23')
  })

  it('equipe=todas não vai; uma equipe vai', () => {
    expect('equipe' in consultaDoMes('2026-10', 'todas', '2026-10-23')).toBe(false)
    expect(consultaDoMes('2026-10', 'portal', '2026-10-23').equipe).toBe('portal')
  })
})

describe('hojeCivil', () => {
  it('dia civil local AAAA-MM-DD', () => {
    expect(hojeCivil(new Date(2026, 11, 2, 23, 59))).toBe('2026-12-02')
    expect(hojeCivil(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('equipeDoFiltro', () => {
  const lista = [{ equipe: 'portal' }]

  it('devolve a equipe pedida quando está na lista', () => {
    expect(equipeDoFiltro('portal', lista)).toBe('portal')
  })

  it('cai em todas quando falta ou está fora da lista', () => {
    expect(equipeDoFiltro(null, lista)).toBe('todas')
    expect(equipeDoFiltro('inexistente', lista)).toBe('todas')
  })
})
