import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { gerarBaseMock } from './index'
import { hashJson } from './prng'

/**
 * Base congelada (E1.195): o hash de gerarBaseMock() com a configuração padrão, pela mesma função do script
 * tools/fronteiras/hash-base-mock.mjs (hashJson de prng.ts), tem de ser igual ao da referência gravada em
 * docs/qa/evidencias/hash-base-fase-a.json. Mudou o gerador, a referência se regrava de propósito, com decisão registrada.
 */
const aqui = dirname(fileURLToPath(import.meta.url))
const referencia = JSON.parse(
  readFileSync(
    join(aqui, '..', '..', '..', 'docs', 'qa', 'evidencias', 'hash-base-fase-a.json'),
    'utf8',
  ),
) as Record<string, string | number>

describe('base congelada contra a referência gravada', () => {
  it('os hashes, a semente e as contagens de gerarBaseMock() são os da referência', () => {
    const base = gerarBaseMock()
    const atual = {
      semente: base.config.semente,
      hashBase: hashJson(base),
      hashBusinessMap: hashJson(base.bm),
      hashAcelerato: hashJson(base.ac),
      cards: base.bm.cards.length,
      chamados: base.ac.chamados.length,
    }
    const esperado = Object.fromEntries(Object.keys(atual).map((c) => [c, referencia[c]]))
    expect(atual).toEqual(esperado)
  })
})
