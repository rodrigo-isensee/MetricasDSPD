import { describe, expect, it } from 'vitest'
import { metaMensalDe as publica } from '@metricas-dspd/metricas/businessmap'
import { metaMensalDe as interna } from './o7'

/** K-892 A1: o front importa metaMensalDe pelo subcaminho publico e recebe o mesmo resultado da regra interna do O7. */
const linha = (mes: string, entrada: number, saida: number, emAndamento = false) => ({
  mes,
  emAndamento,
  entrada,
  saida,
  saldoAcumulado: 0,
})
const tipo = (nome: string, meses: ReturnType<typeof linha>[]) => ({
  tipo: nome,
  entrou: 0,
  saiu: 0,
  saldoPeriodo: 0,
  saldoAcumulado: 0,
  situacao: 'estavel' as const,
  entradaAcimaDaSaidaNosMeses: false,
  entradaAcimaDaSaidaNoTrimestre: false,
  meses,
})

describe('metaMensalDe pelo subcaminho publico @metricas-dspd/metricas/businessmap', () => {
  it('mesmo resultado da regra interna e mes acima da saida nao cumpre', () => {
    const entrada = [tipo('Melhoria', [linha('2026-08', 7, 2), linha('2026-09', 2, 5)])]
    const r = publica(entrada)
    expect(r).toEqual(interna(entrada))
    expect(r.meses.map((m) => m.cumprida)).toEqual([false, true])
    expect(r.tiposEmFaltaNosFechados).toEqual(['Melhoria'])
  })
})
