import { describe, expect, it } from 'vitest'
import { TEXTO_FORA_DO_RECORTE, TEXTO_NAO_CONFUNDA_COM_DESCARTADO } from '@/components/ui'
import type { TextoNota } from '@/components/ui'
import { NOTAS_OPERACIONAL } from '../operacional/notas'
import { NOTAS_TATICO } from '../tatico/notas'
import { NOTAS_ESTRATEGICO } from '../estrategico/notas'
import { FONTE_DO_CARTAO, NOTAS_COMPLEMENTARES } from '../complementares/notas'
import { NOTAS_EI } from '../espera-invisivel/notas'
import { NOTAS_SUSTENTACAO } from '../sustentacao/notas'

// A fonte vem da declaração do próprio cartão, não de uma lista copiada aqui.
const DO_ACELERATO = Object.entries(FONTE_DO_CARTAO)
  .filter(([, fonte]) => fonte === 'acelerato')
  .map(([id]) => id)
const PAINEIS_DO_FLUXO: Record<string, Record<string, TextoNota>> = {
  operacional: NOTAS_OPERACIONAL,
  tatico: NOTAS_TATICO,
  estrategico: NOTAS_ESTRATEGICO,
  complementares: NOTAS_COMPLEMENTARES,
  espera: NOTAS_EI,
}

function cartoesDoFluxo(): [string, TextoNota][] {
  return Object.entries(PAINEIS_DO_FLUXO).flatMap(([painel, notas]) =>
    Object.entries(notas)
      .filter(([id]) => !DO_ACELERATO.includes(id) && id !== 'SUST')
      .map(([id, nota]): [string, TextoNota] => [`${painel}/${id}`, nota]),
  )
}

describe('Como ler: fora do recorte (K-568, CA-1 a CA-4)', () => {
  it('CA-1 e CA-3: todo cartão do BusinessMap leva o texto no Como ler, depois do texto de antes', () => {
    const lista = cartoesDoFluxo()
    expect(lista.length).toBeGreaterThan(50)
    const sem = lista.filter(([, n]) => !n.comoLer.includes(TEXTO_FORA_DO_RECORTE))
    expect(sem.map(([id]) => id)).toEqual([])
    for (const [, n] of lista) {
      expect(n.comoLer.indexOf(TEXTO_FORA_DO_RECORTE)).toBeGreaterThan(0)
    }
  })

  it('o texto diz o que o dono decidiu, em linguagem simples', () => {
    expect(TEXTO_FORA_DO_RECORTE.startsWith('Cards fora do recorte não entram nesta conta.')).toBe(
      true,
    )
    expect(TEXTO_FORA_DO_RECORTE).toContain('Eles não foram apagados nem cancelados')
    expect(TEXTO_FORA_DO_RECORTE).not.toMatch(/staging|versão|dim_card/i)
  })

  it('CA-2: o O17 e o S8 a S12 são do Acelerato, pela fonte declarada', () => {
    expect(DO_ACELERATO).toEqual(expect.arrayContaining(['O17', 'S8', 'S9', 'S10', 'S11', 'S12']))
  })

  it('CA-2: sustentação, cartões do Acelerato e a aba SUST não levam o texto', () => {
    const fora: [string, TextoNota][] = [
      ...Object.entries(NOTAS_SUSTENTACAO),
      ...DO_ACELERATO.map((id): [string, TextoNota] => [
        id,
        NOTAS_COMPLEMENTARES[id as keyof typeof NOTAS_COMPLEMENTARES],
      ]),
      ['SUST', NOTAS_EI.SUST],
    ]
    expect(fora.length).toBeGreaterThan(5)
    for (const [id, n] of fora) {
      expect(n.comoLer, id).not.toContain('fora do recorte')
    }
  })

  it('CA-4: a frase "Não confunda com descartado" só entra onde o texto fala de descartados', () => {
    for (const [id, n] of cartoesDoFluxo()) {
      const fala = Object.values(n).some((t) => /descart/i.test(t))
      expect(n.comoLer.includes(TEXTO_NAO_CONFUNDA_COM_DESCARTADO), id).toBe(fala)
    }
    expect(NOTAS_OPERACIONAL.O3.comoLer).toContain(TEXTO_NAO_CONFUNDA_COM_DESCARTADO)
  })

  it('a frase do descartado não afirma como o descartado entra na conta (falso no O3 e no O12)', () => {
    expect(TEXTO_NAO_CONFUNDA_COM_DESCARTADO).not.toContain('conta como tal')
  })
})
