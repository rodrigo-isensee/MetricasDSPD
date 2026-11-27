import { describe, expect, it } from 'vitest'
import {
  estatisticaEsperaSust,
  pontoEsperaSust,
  pontoEsperaSustAmostraPequena,
  type ParVisoesSust,
} from './espera'

const janela = { inicio: '2026-01-01', fim: '2026-03-31' }

/** Trio com fila inicial, espera e time que somam o cliente em cada chamado. */
const trio = (filaInicial: number, espera: number, time: number): ParVisoesSust => ({
  filaInicial,
  espera,
  time,
  cliente: filaInicial + espera + time,
})

/** n chamados com valores distintos por parte: as medianas de cada parte saem de colunas independentes. */
const chamados = (n: number): ParVisoesSust[] =>
  Array.from({ length: n }, (_, i) => trio(i + 1, (n - i) * 10, ((i * 7) % n) + 1))

describe('espera SUST em três partes (K-705 L1)', () => {
  it('com 20 chamados publica as medianas das três partes, do cliente e do time', () => {
    const e = estatisticaEsperaSust(chamados(20), janela)
    expect(e.status).toBe('ok')
    if (e.status !== 'ok') return
    expect(e.valor.filaInicial).toBe(10.5)
    expect(e.valor.espera).toBe(105)
    expect(e.valor.time).toBe(10.5)
  })

  it('com 19 chamados fica insuficiente, com o valor da amostra pequena (ADR 0039)', () => {
    const e = estatisticaEsperaSust(chamados(19), janela)
    expect(e.status).toBe('insuficiente')
    expect(e.n).toBe(19)
    expect(e.valor?.filaInicial).toBe(10)
    expect(e.valor?.espera).toBe(100)
  })

  it('sem chamados não há valor', () => {
    const e = estatisticaEsperaSust([], janela)
    expect(e.status).toBe('insuficiente')
    expect(e.valor).toBeUndefined()
  })

  it('as medianas são independentes: as três partes não somam a mediana do cliente', () => {
    const itens = [
      ...Array.from({ length: 7 }, () => trio(100, 0, 0)),
      ...Array.from({ length: 7 }, () => trio(0, 100, 0)),
      ...Array.from({ length: 6 }, () => trio(0, 0, 100)),
    ]
    const e = estatisticaEsperaSust(itens, janela)
    if (e.status !== 'ok') throw new Error('esperava ok')
    expect(e.valor.cliente).toBe(100)
    expect(e.valor.filaInicial + e.valor.espera + e.valor.time).toBe(0)
    expect(e.valor.filaInicial + e.valor.espera + e.valor.time).not.toBe(e.valor.cliente)
  })

  it('ponto mensal: 20 itens publica, 19 vai nulo e sai no irmão de amostra pequena', () => {
    const p20 = pontoEsperaSust(chamados(20))
    expect(p20.n).toBe(20)
    expect(p20.filaInicial).toBe(10.5)
    expect(p20.espera).toBe(105)
    expect(pontoEsperaSustAmostraPequena(chamados(20))).toBeUndefined()

    const p19 = pontoEsperaSust(chamados(19))
    expect(p19).toMatchObject({
      n: 19,
      cliente: null,
      time: null,
      indicePct: null,
      filaInicial: null,
      espera: null,
    })
    const pq = pontoEsperaSustAmostraPequena(chamados(19))
    expect(pq?.n).toBe(19)
    expect(pq?.valor.filaInicial).toBe(10)
    expect(pq?.valor.espera).toBe(100)
    expect(pontoEsperaSustAmostraPequena([])).toBeUndefined()
  })
})
