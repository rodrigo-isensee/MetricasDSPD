import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { resultadoO16, resultadoS3 } from './schemas'

// QA K-592 L3a/L3b/L3c (ADR 0039, 11a): em TODA métrica do lote, todo irmão "<campo>AmostraPequena" do contrato publicado
// recusa n = 0 e n = 20 (integer, minimum 1, maximum 19), exige "valor" e é opcional (ausente = não calculado).
// Quebra se: um irmão for declarado sem passar por amostraPequenaSchema, ou alguém alargar o envelope.
const METRICAS = [
  'O8',
  'O9',
  'O10',
  'O11',
  'O14',
  'O15',
  'O16',
  'T2',
  'T3',
  'T5',
  'E1',
  'E2',
  'E5',
  'S3',
  'S4',
  'S5',
  'S6',
]
const dir = new URL('../../../docs/contratos/snapshots/resultados/', import.meta.url)

type No = Record<string, unknown>
type Achado = { caminho: string; env: No; pai: No }
function irmaos(v: unknown, caminho: string[] = [], achados: Achado[] = []): Achado[] {
  if (Array.isArray(v)) v.forEach((x, i) => irmaos(x, [...caminho, String(i)], achados))
  else if (v && typeof v === 'object') {
    const o = v as No
    const props = o.properties as No | undefined
    if (props)
      for (const [k, env] of Object.entries(props))
        if (k.endsWith('AmostraPequena'))
          achados.push({ caminho: [...caminho, k].join('.'), env: env as No, pai: o })
    for (const [k, x] of Object.entries(o)) irmaos(x, [...caminho, k], achados)
  }
  return achados
}

describe('QA L3: irmãos <campo>AmostraPequena no contrato publicado', () => {
  for (const id of METRICAS) {
    it(`${id}: pelo menos um irmão; todos com n inteiro de 1 a 19, valor obrigatório e opcionais`, () => {
      const snap = JSON.parse(readFileSync(new URL(`${id}.json`, dir), 'utf8'))
      const lista = irmaos(snap)
      expect(lista.length, `${id} sem irmão`).toBeGreaterThan(0)
      for (const { caminho, env, pai } of lista) {
        const n = (env.properties as { n: No }).n
        expect(n, caminho).toMatchObject({ type: 'integer', minimum: 1, maximum: 19 })
        expect(env.required, caminho).toEqual(expect.arrayContaining(['n', 'valor']))
        expect(env.additionalProperties, caminho).toBe(false)
        expect((pai.required as string[] | undefined) ?? [], caminho).not.toContain(
          caminho.split('.').pop(),
        )
      }
    })
  }
})

describe('QA L3: o schema vivo recusa n 0 e 20 no irmão (amarração, não só o primitivo)', () => {
  const o16 = resultadoO16.shape.meses.element.shape.densidadeAmostraPequena
  const s3 = resultadoS3.shape.meses.element.shape.p1p2PctAmostraPequena
  it.each([
    ['O16 densidade', o16],
    ['S3 p1p2Pct', s3],
  ] as const)('%s: 0 e 20 recusados; 1 e 19 e ausente aceitos', (_nome, s) => {
    expect(s.safeParse({ n: 0, valor: 1 }).success).toBe(false)
    expect(s.safeParse({ n: 20, valor: 1 }).success).toBe(false)
    expect(s.safeParse({ n: 1, valor: 1 }).success).toBe(true)
    expect(s.safeParse({ n: 19, valor: 1 }).success).toBe(true)
    expect(s.safeParse(undefined).success).toBe(true)
  })
})
