import { describe, expect, it } from 'vitest'
import { CENTRO_CUSTO } from '../src/modulos/referencia/setor.ts'

// K-617 (QA E6.550): fronteiras da regex do centro de custo. Quebra se a guarda de "só zeros" sumir, ou se zeros à esquerda de centro real passarem a ser recusados.
describe('CENTRO_CUSTO: fronteiras (K-617)', () => {
  it.each(['0', '00', '0000000000'])('recusa só zeros: %s', (v) => {
    expect(CENTRO_CUSTO.test(v)).toBe(false)
  })
  it.each(['065308', '1', '9999999999', '0000000001', '1234567890'])('aceita: %s', (v) => {
    expect(CENTRO_CUSTO.test(v)).toBe(true)
  })
  it.each(['', '12345678901', '00000000000', '-1', '1a', ' 1', '1\n'])(
    'recusa fora do formato: %j',
    (v) => {
      expect(CENTRO_CUSTO.test(v)).toBe(false)
    },
  )
})
