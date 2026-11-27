import { describe, expect, it } from 'vitest'
import {
  comForaDoRecorte,
  comForaDoRecorteEm,
  TEXTO_FORA_DO_RECORTE,
  TEXTO_NAO_CONFUNDA_COM_DESCARTADO,
} from './foraDoRecorte'
import type { TextoNota } from './NotaMetodologica'

// K-568 (QA): CA-4 e CA-2 sobre a função, contra a entrada, não contra a saída (a saída já contém "descartado").
const SEM: TextoNota = {
  oQueE: 'a',
  comoSeCalcula: 'b',
  comoLer: 'Leia assim.',
  meta: 'c',
  cuidados: 'd',
}

describe('comForaDoRecorte (K-568)', () => {
  it('CA-4: sem "descart" em nenhuma seção da entrada, não acrescenta a frase "Não confunda"', () => {
    const r = comForaDoRecorte(SEM)
    expect(r.comoLer).toBe(`Leia assim. ${TEXTO_FORA_DO_RECORTE}`)
    expect(r.comoLer).not.toContain(TEXTO_NAO_CONFUNDA_COM_DESCARTADO)
  })

  it('CA-4: com "descart" em qualquer seção (cuidados), acrescenta a frase depois do texto padrão', () => {
    const r = comForaDoRecorte({ ...SEM, cuidados: 'Itens Descartados ficam fora.' })
    expect(r.comoLer).toBe(
      `Leia assim. ${TEXTO_FORA_DO_RECORTE} ${TEXTO_NAO_CONFUNDA_COM_DESCARTADO}`,
    )
  })

  it('CA-2/CA-3: só muda o comoLer, e o `exceto` deixa o cartão idêntico (mesma referência)', () => {
    const mapa = { O1: SEM, S8: SEM }
    const r = comForaDoRecorteEm(mapa, ['S8'])
    expect(r.S8).toBe(SEM)
    expect({ ...r.O1, comoLer: '' }).toEqual({ ...SEM, comoLer: '' })
  })

  it('K-648: a frase do descartado diz "se e como" ele entra na conta (no O3 e no O12 ele não entra)', () => {
    expect(TEXTO_NAO_CONFUNDA_COM_DESCARTADO).toContain(
      'a nota deste cartão diz se e como o descartado entra na conta',
    )
    expect(TEXTO_NAO_CONFUNDA_COM_DESCARTADO).not.toContain('este cartão diz acima')
    expect(TEXTO_NAO_CONFUNDA_COM_DESCARTADO).not.toContain('acima como ele entra')
  })
})
