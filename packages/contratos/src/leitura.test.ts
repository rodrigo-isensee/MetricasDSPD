import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { paraLeitura } from './leitura'
import { respostaApontamentoSchema } from './apontamento'
import { respostaCapacidadeSchema } from './capacidade'
import {
  SCHEMAS_RESULTADO,
  SCHEMAS_RESULTADO_LEITURA,
  estadoColetaLeitura,
  opcoesFiltroFluxoLeitura,
  paginaColetasLeitura,
  referenciaLeitura,
  respostaApontamentoLeitura,
  respostaCapacidadeLeitura,
  resultadoO2PaginadoLeitura,
  resultadoO2PaginadoSchema,
  semDadoRealLeitura,
  versaoCriterioLeitura,
} from './validacao'
import { estadoColetaSchema, paginaColetasSchema } from './coletas'
import { versaoCriterioSchema } from './comum'
import {
  opcoesFiltroFluxoSchema,
  opcoesFiltroSustentacaoSchema,
  referenciaSchema,
} from './referencia'
import { semDadoRealSchema } from './origem'

type Def = { type: string; [k: string]: unknown }
const def = (s: unknown): Def => (s as { _zod: { def: Def } })._zod.def

/** Percorre estrita e leitura em paralelo, nó a nó (raiz, array, ramo de union, optional, nullable), e chama `f` em cada objeto. */
function par(
  estrita: unknown,
  leitura: unknown,
  f: (e: Def, l: Def, s: unknown, t: unknown) => void,
): void {
  const e = def(estrita)
  const l = def(leitura)
  expect(l.type).toBe(e.type)
  if (e.type === 'object') {
    f(e, l, estrita, leitura)
    const fe = (estrita as z.ZodObject).shape
    const fl = (leitura as z.ZodObject).shape
    expect(Object.keys(fl)).toEqual(Object.keys(fe))
    for (const k of Object.keys(fe)) par(fe[k], fl[k], f)
  } else if (e.type === 'array') par(e.element, l.element, f)
  else if (e.type === 'union')
    (e.options as unknown[]).forEach((o, i) => par(o, (l.options as unknown[])[i], f))
  else if ('innerType' in e) par(e.innerType, l.innerType, f)
}

/** Raízes efetivas de um schema de resposta: o próprio objeto, ou cada opção de uma união (recursivo, atravessando embrulhos). */
function raizesEfetivas(s: unknown): z.ZodObject[] {
  const d = def(s)
  if (d.type === 'object') return [s as z.ZodObject]
  if (d.type === 'union') return (d.options as unknown[]).flatMap(raizesEfetivas)
  if ('innerType' in d) return raizesEfetivas(d.innerType)
  return []
}

const TODAS: [string, z.ZodType, z.ZodType][] = [
  ...Object.keys(SCHEMAS_RESULTADO).map((id): [string, z.ZodType, z.ZodType] => [
    id,
    SCHEMAS_RESULTADO[id as keyof typeof SCHEMAS_RESULTADO],
    SCHEMAS_RESULTADO_LEITURA[id as keyof typeof SCHEMAS_RESULTADO],
  ]),
  ['O2 paginado', resultadoO2PaginadoSchema, resultadoO2PaginadoLeitura],
  ['semDadoReal', semDadoRealSchema, semDadoRealLeitura],
  ['filtros fluxo', opcoesFiltroFluxoSchema, opcoesFiltroFluxoLeitura],
  [
    'filtros sustentacao',
    opcoesFiltroSustentacaoSchema,
    paraLeitura(opcoesFiltroSustentacaoSchema),
  ],
  ['referencia', referenciaSchema, referenciaLeitura],
  ['criterio', versaoCriterioSchema, versaoCriterioLeitura],
  ['estado coleta', estadoColetaSchema, estadoColetaLeitura],
  ['pagina coletas', paginaColetasSchema, paginaColetasLeitura],
  ['apontamento', respostaApontamentoSchema, respostaApontamentoLeitura],
  ['capacidade', respostaCapacidadeSchema, respostaCapacidadeLeitura],
]

describe('paraLeitura: forma derivada, em todo nó de todo schema de resposta', () => {
  it.each(TODAS)(
    'R2 e R4: %s, todo objeto vira strip (sem catchall) e a estrita não é alterada',
    (_n, estrita, leitura) => {
      let objetos = 0
      par(estrita, leitura, (e, l) => {
        objetos++
        expect(l.catchall, 'forma de leitura nunca aberta').toBeUndefined()
        expect(
          e.catchall === undefined || def(e.catchall).type === 'never',
          'a estrita só tem catchall never ou nenhum',
        ).toBe(true)
      })
      expect(objetos).toBeGreaterThan(0)
    },
  )

  it.each(TODAS)(
    'R1: %s, os checks (refine, superRefine, regex, min, max) são os mesmos em todo nó',
    (_n, estrita, leitura) => {
      par(estrita, leitura, (e, l) => {
        expect((l.checks as unknown[] | undefined)?.length ?? 0).toBe(
          (e.checks as unknown[] | undefined)?.length ?? 0,
        )
      })
    },
  )

  it('R6: nenhum resultado tem a chave estado (discriminante de semDadoReal), nas duas formas, em toda raiz efetiva (objeto ou cada ramo de união)', () => {
    let raizes = 0
    let ramosDeUniao = 0
    for (const [, estrita, leitura] of TODAS.slice(0, Object.keys(SCHEMAS_RESULTADO).length))
      for (const s of [estrita, leitura])
        for (const o of raizesEfetivas(s)) {
          raizes++
          expect(Object.keys(o.shape)).not.toContain('estado')
        }
    for (const s of [SCHEMAS_RESULTADO.PV1, SCHEMAS_RESULTADO_LEITURA.PV1])
      ramosDeUniao += raizesEfetivas(s).length
    expect(raizes).toBeGreaterThan(0)
    expect(ramosDeUniao, 'o PV1 (raiz união) tem de ser conferido ramo a ramo').toBe(4)
  })

  it('R6: a conferência pega a chave estado opcional num ramo de raiz união', () => {
    const comEstado = z.discriminatedUnion('status', [
      z.strictObject({ status: z.literal('a') }),
      z.strictObject({ status: z.literal('b'), estado: z.string().optional() }),
    ])
    const chaves = raizesEfetivas(paraLeitura(comEstado)).flatMap((o) => Object.keys(o.shape))
    expect(chaves).toContain('estado')
  })
})

describe('paraLeitura: comportamento', () => {
  const estrita = z.strictObject({
    a: z.string(),
    itens: z.array(
      z.strictObject({ n: z.number(), fundo: z.strictObject({ x: z.number() }).nullable() }),
    ),
    ramo: z
      .union([
        z.strictObject({ t: z.literal('u') }),
        z.strictObject({ t: z.literal('v'), y: z.number() }),
      ])
      .optional(),
  })
  const corpo = {
    a: 'x',
    itens: [{ n: 1, fundo: { x: 2, extra: 1 }, extra: 1 }],
    ramo: { t: 'v', y: 3, extra: 1 },
    extra: 1,
  }

  it('chave extra na raiz, no item de array, no nullable e no ramo de union: leitura descarta, estrita recusa', () => {
    const r = paraLeitura(estrita).safeParse(corpo)
    expect(r.success).toBe(true)
    expect(r.data).toEqual({ a: 'x', itens: [{ n: 1, fundo: { x: 2 } }], ramo: { t: 'v', y: 3 } })
    expect(estrita.safeParse(corpo).success).toBe(false)
    expect(estrita.safeParse(r.data).success).toBe(true)
  })

  it('chave extra só no nível aninhado também é descartada (não basta trocar a raiz)', () => {
    const r = paraLeitura(estrita).safeParse({ a: 'x', itens: [{ n: 1, fundo: null, extra: 1 }] })
    expect(r.data).toEqual({ a: 'x', itens: [{ n: 1, fundo: null }] })
  })

  it('R1: refinamento de pessoa continua recusando na forma de leitura (clone da definição, não z.object(shape))', () => {
    const s = z
      .strictObject({
        rotulo: z
          .string()
          .min(2)
          .regex(/^[a-z]+$/),
        n: z.number(),
      })
      .refine((v) => v.n !== 1, 'A10')
    const l = paraLeitura(s)
    for (const ruim of [
      { rotulo: 'ab', n: 1 },
      { rotulo: 'a', n: 2 },
      { rotulo: 'AB', n: 2 },
    ])
      expect(l.safeParse(ruim).success).toBe(false)
    expect(l.safeParse({ rotulo: 'ab', n: 2, extra: 1 }).success).toBe(true)
  })

  it('AB3 e R1: corpos reais que violam A5, A10 e a coerência de n são recusados pela forma de leitura (e os corpos de controle passam)', () => {
    const apontamento = (nomesReais: boolean, rotulo: string) => ({
      versaoContrato: 1,
      dominio: 'businessmap',
      periodo: { de: '2026-08-01', ate: '2026-09-30' },
      frescor: { selo: 'atual', ultimaColetaOk: '2026-09-30T06:00:00-03:00' },
      nomesReais,
      opcoes: {
        pessoas: [{ pessoaRef: 'p1', rotulo, identificada: true }],
        projetos: [],
        tipos: [],
        subtarefas: [],
        subgrupos: [],
        historico: { inicio: '2025-10-01', fim: '2026-09-30' },
      },
      kpis: {
        segundos: 0,
        apontamentos: 0,
        pessoasAtivas: 0,
        completos: { status: 'insuficiente', k: 0, n: 0, minimo: 20 },
        atipicos: 0,
      },
      distribuicao: {
        base: { n: 0, unidade: 'apontamentos' },
        porProjeto: [],
        porTipo: [],
        porSubgrupo: [],
      },
      qualidade: {
        geral: { completos: { status: 'insuficiente', k: 0, n: 0, minimo: 20 }, porFlag: [] },
        porPessoa: [],
        flagsNaoExcludentes: true,
      },
      matriz: { nivel: 'tipo', colunas: [], linhas: [] },
      capacidade: { horasPorDiaSegundos: 28800, mensal: [], porPessoa: [], leituraRelativa: true },
      diario: {
        de: '2026-09-02',
        ate: '2026-09-03',
        limiteAtipicoSegundos: 57600,
        dias: [],
        linhas: [],
      },
      achados: [],
      criterios: [],
    })
    const l = respostaApontamentoLeitura
    // A5: controle passa nas duas formas; com nomesReais falso, rótulo fora dos fixos é recusado pela leitura, e com nomesReais verdadeiro vale.
    expect(respostaApontamentoSchema.safeParse(apontamento(false, 'Pessoa 1')).success).toBe(true)
    expect(l.safeParse({ ...apontamento(false, 'Pessoa 1'), extra: 1 }).success).toBe(true)
    expect(l.safeParse(apontamento(false, 'Maria Silva')).success).toBe(false)
    expect(l.safeParse({ ...apontamento(false, 'Maria Silva'), extra: 1 }).success).toBe(false)
    expect(l.safeParse(apontamento(true, 'Maria Silva')).success).toBe(true)

    const faixas = (nFaixa: number) =>
      ([1, 2, 3, 4, 5] as const).map((faixa) => ({
        faixa,
        contagem:
          nFaixa >= 20
            ? { status: 'ok', k: 1, n: nFaixa, pct: 5 }
            : { status: 'insuficiente', k: 1, n: nFaixa, minimo: 20 },
      }))
    const publicado = (n: number, nFaixa = n) => ({
      status: 'publicado',
      n,
      perguntas: [{ codigo: 'resolve', faixas: faixas(nFaixa) }],
    })
    const area = (rotulo: string, n: number, outras = false) => ({
      rotulo,
      outras,
      bloco: publicado(n),
    })
    const pv1 = (sobre: Record<string, unknown>) => ({
      status: 'ok',
      fonte: 'pesquisa',
      trimestre: '2026-T3',
      ciclo: 3,
      questionario: {
        versaoId: 'v2',
        vigenteDesde: '2026-04-01',
        perguntas: [{ codigo: 'resolve', ordem: 1, texto: 'Resolve?' }],
      },
      participacao: {
        respondentes: 24,
        convidados: 30,
        taxa: { status: 'ok', k: 24, n: 30, pct: 80 },
      },
      consolidado: publicado(24),
      porArea: {
        status: 'publicado',
        areas: [area('Financeiro', 12), area('RH', 9), area('Outras áreas', 3, true)],
      },
      tendencia: [],
      oQueMudou: null,
      criterios: { serie: [], janela: [] },
      base: { n: 24, unidade: 'respostas', janela: null },
      ...sobre,
    })
    const pesquisa = SCHEMAS_RESULTADO_LEITURA.PV1
    expect(SCHEMAS_RESULTADO.PV1.safeParse(pv1({})).success).toBe(true)
    expect(pesquisa.safeParse({ ...pv1({}), extra: 1 }).success).toBe(true)
    // A10: 24 menos 12, 8 e 3 dá 1 (grupo de 1 revelado).
    const a10 = { areas: [area('Financeiro', 12), area('RH', 8), area('Outras áreas', 3, true)] }
    expect(pesquisa.safeParse(pv1({ porArea: { status: 'publicado', ...a10 } })).success).toBe(
      false,
    )
    // Coerência de n: a contagem da faixa diz 30 e o bloco diz 24.
    expect(pesquisa.safeParse(pv1({ consolidado: publicado(24, 30) })).success).toBe(false)
    // Ordem das áreas (schemas.ts:1560): RH antes de Financeiro.
    const fora = { areas: [area('RH', 9), area('Financeiro', 12), area('Outras áreas', 3, true)] }
    expect(pesquisa.safeParse(pv1({ porArea: { status: 'publicado', ...fora } })).success).toBe(
      false,
    )
  })

  it('AB7: __proto__ e constructor vindos na resposta são descartados e Object.prototype fica intacto', () => {
    const r = paraLeitura(z.strictObject({ a: z.number() })).safeParse(
      JSON.parse('{"a":1,"__proto__":{"x":1},"constructor":{"y":1}}'),
    )
    expect(r.data).toEqual({ a: 1 })
    expect(Object.keys(r.data as object)).toEqual(['a'])
    expect(({} as Record<string, unknown>)['x']).toBeUndefined()
  })

  it('R4: objeto com chave fora do shape continua sendo aceito só sem a chave (nunca devolve a chave)', () => {
    const r = paraLeitura(z.strictObject({ a: z.number() })).safeParse({ a: 1, b: 2 })
    expect(r.data).not.toHaveProperty('b')
  })

  it('nó de tipo desconhecido lança erro (z.lazy, z.record, z.tuple, z.pipe, z.unknown, z.any: campo aberto não é folha)', () => {
    for (const s of [
      z.lazy(() => z.string()),
      z.record(z.string(), z.string()),
      z.tuple([z.string()]),
      z.string().transform((v) => v),
      z.unknown(),
      z.any(),
    ])
      expect(() => paraLeitura(z.strictObject({ x: s }))).toThrow(/tipo desconhecido/)
  })

  it('objeto aberto (passthrough, loose, catchall de outro tipo) lança erro: a forma de leitura nunca é aberta', () => {
    for (const s of [z.looseObject({}), z.object({}).loose(), z.object({}).catchall(z.string())])
      expect(() => paraLeitura(s)).toThrow(/catchall/)
  })

  it('wrappers default, readonly e nonoptional passam, e objeto sem catchall (strip) segue valendo', () => {
    const s = z.strictObject({
      a: z.strictObject({ n: z.number() }).readonly().default({ n: 1 }),
      b: z.object({ m: z.number() }).optional().nonoptional(),
    })
    expect(paraLeitura(s).safeParse({ b: { m: 1, z: 1 } }).data).toEqual({
      a: { n: 1 },
      b: { m: 1 },
    })
  })
})
