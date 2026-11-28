import { describe, expect, it } from 'vitest'
import { cortarMaiores, LIMITE_MAIORES, LIMITE_TODAS, ordenarPorVolume } from './agruparMaiores'

const item = (nome: string, v: number) => ({ nome, v })
const volume = (i: { v: number }) => i.v
const nome = (i: { nome: string }) => i.nome

describe('ordenarPorVolume', () => {
  it('ordena por valor decrescente e desempata pela ordem alfabética pt-BR', () => {
    const r = ordenarPorVolume(
      [item('Zeta', 5), item('Érico', 5), item('alfa', 5), item('B', 9)],
      volume,
      nome,
    )
    expect(r.map(nome)).toEqual(['B', 'alfa', 'Érico', 'Zeta'])
  })

  it('não altera a lista recebida', () => {
    const ls = [item('b', 1), item('a', 2)]
    const copia = [...ls]
    ordenarPorVolume(ls, volume, nome)
    expect(ls).toEqual(copia)
  })
})

describe('cortarMaiores', () => {
  it('até 12 itens devolve todos, sem demais (CA-1)', () => {
    const doze = Array.from({ length: LIMITE_TODAS }, (_, i) => item(`P${i}`, 100 - i))
    expect(cortarMaiores(doze)).toEqual({ visiveis: doze, demais: [] })
  })

  it('com 13 itens fica 10 e 3 nos demais (CA-2)', () => {
    const treze = Array.from({ length: 13 }, (_, i) => item(`P${i}`, 100 - i))
    const r = cortarMaiores(treze)
    expect(r.visiveis).toHaveLength(LIMITE_MAIORES)
    expect(r.demais).toHaveLength(3)
  })
})
