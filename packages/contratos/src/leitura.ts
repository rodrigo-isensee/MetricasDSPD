import { z } from 'zod'

/**
 * Forma de leitura (ADR 0036 D3, parecer R1 a R4): derivada da estrita, nunca escrita à mão. Percorre o schema e
 * troca todo objeto com `catchall` do tipo `never` (o `.strict()`) por `strip`, em todos os níveis. Cada nó é
 * clonado a partir da definição dele (`clone`), então os `checks` (`refine`, `superRefine`, `regex`, `min`, `max`)
 * continuam valendo (R1); reconstruir por `z.object(shape)` os perderia. Nenhum nó fica aberto (R4): catchall que
 * não é `never` e tipo de nó desconhecido lançam erro (`any` e `unknown` também: campo aberto não é folha). Só o `web` usa; o servidor segue com as formas estritas (R3).
 */
type No = z.ZodType
type Def = { type: string; [chave: string]: unknown }

const FOLHAS = new Set([
  'string',
  'number',
  'int',
  'boolean',
  'bigint',
  'date',
  'null',
  'undefined',
  'literal',
  'enum',
  'nan',
])
const EMBRULHOS = new Set(['optional', 'nullable', 'default', 'readonly', 'nonoptional'])
const definicao = (s: No): Def => (s as unknown as { _zod: { def: Def } })._zod.def
const clonar = (s: No, def: Def): No => (s as unknown as { clone: (d: Def) => No }).clone(def)

export function paraLeitura<T extends z.ZodType>(schema: T): T {
  return derivar(schema) as T
}

function derivar(s: No): No {
  const def = definicao(s)
  if (FOLHAS.has(def.type)) return s
  if (EMBRULHOS.has(def.type)) return clonar(s, { ...def, innerType: derivar(def.innerType as No) })
  if (def.type === 'array') return clonar(s, { ...def, element: derivar(def.element as No) })
  if (def.type === 'union')
    return clonar(s, { ...def, options: (def.options as No[]).map(derivar) })
  if (def.type === 'object') {
    const catchall = def.catchall as No | undefined
    if (catchall !== undefined && definicao(catchall).type !== 'never')
      throw new Error(
        'paraLeitura: objeto com catchall diferente de never (a forma de leitura nunca é aberta)',
      )
    const forma = Object.fromEntries(
      Object.entries((s as unknown as z.ZodObject).shape).map(([k, v]) => [k, derivar(v as No)]),
    )
    return clonar(s, { ...def, shape: forma, catchall: undefined })
  }
  throw new Error(`paraLeitura: nó de tipo desconhecido (${def.type})`)
}
