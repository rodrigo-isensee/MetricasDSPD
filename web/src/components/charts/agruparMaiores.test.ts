import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  alturaAutomatica,
  cortarMaiores,
  LIMITE_MAIORES,
  LIMITE_TODAS,
  maioresEDemais,
  ordenarPorVolume,
} from './agruparMaiores'

const item = (nome: string, v: number) => ({ nome, v })
const volume = (i: { v: number }) => i.v
const nome = (i: { nome: string }) => i.nome

const lista = fc.array(
  fc.record({ nome: fc.string({ minLength: 1, maxLength: 8 }), v: fc.nat(1_000_000) }),
  { maxLength: 40 },
)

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

  it('propriedade: visíveis mais demais são a lista inteira e a soma fecha', () => {
    fc.assert(
      fc.property(lista, (ls) => {
        const r = maioresEDemais(ls, volume, nome)
        expect(r.visiveis.length + r.demais.length).toBe(ls.length)
        const total = ls.reduce((t, l) => t + l.v, 0)
        const soma = [...r.visiveis, ...r.demais].reduce((t, l) => t + l.v, 0)
        expect(soma).toBe(total)
        if (r.demais.length > 0) {
          expect(r.visiveis).toHaveLength(LIMITE_MAIORES)
          expect(r.demais.length).toBeGreaterThanOrEqual(3)
          const menor = Math.min(...r.visiveis.map(volume))
          for (const d of r.demais) expect(d.v).toBeLessThanOrEqual(menor)
        }
      }),
    )
  })
})

describe('alturaAutomatica (CA-5)', () => {
  it('é linhas x 32 + 56, entre 200 e o teto', () => {
    expect(alturaAutomatica(0)).toBe(200)
    expect(alturaAutomatica(4)).toBe(200)
    expect(alturaAutomatica(11)).toBe(408)
    expect(alturaAutomatica(11)).toBe(11 * 32 + 56)
    expect(alturaAutomatica(60)).toBe(480)
    expect(alturaAutomatica(60, 720)).toBe(720)
  })
})
