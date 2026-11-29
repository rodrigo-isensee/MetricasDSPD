import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CATALOGO_CARTOES, type PainelComCartoes } from '@metricas-dspd/contratos'
import { REGISTRO_ESTRATEGICO } from './estrategico'
import { REGISTRO_OPERACIONAL } from './operacional'
import { REGISTRO_SUSTENTACAO } from './sustentacao'
import { REGISTRO_TATICO } from './tatico'

const REGISTROS: Record<PainelComCartoes, { arquivo: string; registro: Record<string, unknown> }> =
  {
    operacional: { arquivo: 'operacional.tsx', registro: REGISTRO_OPERACIONAL },
    tatico: { arquivo: 'tatico.tsx', registro: REGISTRO_TATICO },
    estrategico: { arquivo: 'estrategico.tsx', registro: REGISTRO_ESTRATEGICO },
    sustentacao: { arquivo: 'sustentacao.tsx', registro: REGISTRO_SUSTENTACAO },
  }
const PAINEIS = Object.keys(REGISTROS) as PainelComCartoes[]

/** Id do catálogo pelo nome do cartão: CartaoO5 vira o5, CartaoEIFL1 vira ei-fl1, CartaoEISust vira ei-sust. */
function idDoNome(nome: string): string {
  if (nome === 'CartaoEISust') return 'ei-sust'
  const ei = /^CartaoEI(FL\d)$/.exec(nome)
  if (ei) return `ei-${ei[1]!.toLowerCase()}`
  return nome
    .replace(/^Cartao/, '')
    .replace(/Registro$/, '')
    .toLowerCase()
}

describe('registro por painel (F2 do 122)', () => {
  it.each(PAINEIS)('%s: todo id do catálogo do painel está no registro, e só eles', (painel) => {
    const ids = CATALOGO_CARTOES.filter((c) => c.painel === painel).map((c) => c.id)
    const { registro } = REGISTROS[painel]
    expect(ids.filter((id) => !registro[id])).toEqual([])
    expect(Object.keys(registro).sort()).toEqual([...ids].sort())
    for (const id of ids) expect(typeof registro[id]).toBe('function')
  })

  it.each(PAINEIS)('%s: nenhum import de cartão de outro painel', (painel) => {
    const fonte = readFileSync(join(__dirname, REGISTROS[painel].arquivo), 'utf8')
    const importados = [...fonte.matchAll(/import\s*\{([^}]*)\}\s*from\s*'([^']+)'/g)]
    const cartoes = importados.flatMap((m) =>
      m[1]!
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^Cartao[A-Za-z0-9]+$/.test(s)),
    )
    expect(cartoes.length).toBeGreaterThan(0)
    for (const nome of cartoes) {
      const dono = CATALOGO_CARTOES.find((c) => c.id === idDoNome(nome))
      expect(dono, `${nome} sem id no catálogo`).toBeDefined()
      expect(dono!.painel, `${nome} é do painel ${dono!.painel}`).toBe(painel)
    }
    for (const m of importados) {
      for (const outro of PAINEIS.filter((p) => p !== painel)) {
        expect(m[2]).not.toContain(`/features/${outro}/`)
      }
      expect(m[2]).not.toContain('complementares/registro')
    }
  })
})
