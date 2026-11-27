import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  nomesDoOpenapi,
  ROTA_DA_ABA_APONTAMENTO,
  TERMOS_DE_PESSOA,
  violacoesDaGuarda,
  type ListaRevisada,
} from './guarda-campo-pessoa.js'

const lerJson = (relativo: string): unknown =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativo, import.meta.url)), 'utf8'))

const LISTA = lerJson('./fixtures/campos-revisados-openapi.json') as ListaRevisada
const OPENAPI = lerJson('../../docs/api/openapi.json') as { paths: unknown }

const ABA = ROTA_DA_ABA_APONTAMENTO
const ROTA_NOVA = '/api/v1/metricas/NOVA'

/** Documento de rotas (`paths`) com uma rota que devolve os campos dados. */
const docComCampos = (rota: string, ...campos: string[]): unknown => ({
  [rota]: {
    get: {
      responses: {
        '200': {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: Object.fromEntries(campos.map((c) => [c, { type: 'string' }])),
              },
            },
          },
        },
      },
    },
  },
})

describe('K-775: guarda de campo de pessoa do contrato OpenAPI (por rota)', () => {
  it('o contrato versionado só tem campos revisados por rota, e pessoa só na rota da aba', () => {
    const r = violacoesDaGuarda(nomesDoOpenapi(OPENAPI.paths), LISTA)
    expect(r).toEqual({ naoRevisados: [], pessoaNaoAutorizada: [] })
  })

  it('campo de pessoa com nome inocente passa pela regex de nome, mas a lista revisada o pega, com a rota', () => {
    for (const inocente of ['quem', 'dono2', 'colaborador', 'solicitanteNome', 'ref']) {
      expect(TERMOS_DE_PESSOA.test(inocente), `regex sozinha: ${inocente}`).toBe(false)
      const r = violacoesDaGuarda(nomesDoOpenapi(docComCampos(ROTA_NOVA, inocente)), LISTA)
      expect(r.naoRevisados, inocente).toEqual([`${ROTA_NOVA}::${inocente}`])
    }
  })

  it('S2: nome genérico já revisado em outra rota (nome, rotulo, titulo) falha numa rota nova', () => {
    const r = violacoesDaGuarda(
      nomesDoOpenapi(docComCampos(ROTA_NOVA, 'nome', 'rotulo', 'titulo')),
      LISTA,
    )
    expect(r.naoRevisados).toEqual([
      `${ROTA_NOVA}::nome`,
      `${ROTA_NOVA}::rotulo`,
      `${ROTA_NOVA}::titulo`,
    ])
  })

  it('o mesmo nome só passa na rota em que foi revisado', () => {
    const lista: ListaRevisada = {
      revisados: { '/a': ['nome', 'total'] },
      pessoaOpaca: {},
      pessoaNominal: {},
    }
    const doc = {
      ...(docComCampos('/a', 'nome') as object),
      ...(docComCampos('/b', 'nome') as object),
    }
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), lista).naoRevisados).toEqual(['/b::nome'])
  })

  it('parâmetro de consulta novo também precisa de revisão, por rota', () => {
    const doc = { '/x': { get: { parameters: [{ name: 'quemFez', in: 'query' }] } } }
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), LISTA).naoRevisados).toEqual(['/x::quemFez'])
  })

  it('S1: chave opaca de pessoa (pessoaRef, porPessoa) fora de /api/apontamento falha (ADR 0020 R4-1)', () => {
    const r = violacoesDaGuarda(
      nomesDoOpenapi(docComCampos(ROTA_NOVA, 'porPessoa', 'pessoaRef')),
      LISTA,
    )
    expect(r.pessoaNaoAutorizada).toEqual([`${ROTA_NOVA}::pessoaRef`, `${ROTA_NOVA}::porPessoa`])
  })

  it('S3: parâmetro de consulta pessoa fora da aba falha', () => {
    const doc = { [ROTA_NOVA]: { get: { parameters: [{ name: 'pessoa', in: 'query' }] } } }
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), LISTA).pessoaNaoAutorizada).toEqual([
      `${ROTA_NOVA}::pessoa`,
    ])
  })

  it('na rota da aba a chave opaca passa e o rótulo de pessoa nominal passa', () => {
    const r = violacoesDaGuarda(
      nomesDoOpenapi(docComCampos(ABA, 'pessoaRef', 'porPessoa', 'rotulo')),
      LISTA,
    )
    expect(r).toEqual({ naoRevisados: [], pessoaNaoAutorizada: [] })
  })

  it('lista com chave opaca ou campo nominal em outra rota não vale: a guarda só os aceita na aba', () => {
    const lista: ListaRevisada = {
      revisados: {},
      pessoaOpaca: { [ROTA_NOVA]: ['pessoaRef'] },
      pessoaNominal: { [ROTA_NOVA]: ['rotulo'] },
    }
    const r = violacoesDaGuarda(
      nomesDoOpenapi(docComCampos(ROTA_NOVA, 'pessoaRef', 'rotulo')),
      lista,
    )
    expect(r.pessoaNaoAutorizada).toEqual([`${ROTA_NOVA}::pessoaRef`])
    expect(r.naoRevisados).toEqual([`${ROTA_NOVA}::pessoaRef`, `${ROTA_NOVA}::rotulo`])
  })

  it('termo de pessoa fora da lista de chave opaca falha, mesmo revisado na rota', () => {
    const lista: ListaRevisada = {
      revisados: { [ABA]: ['total', 'responsavelAtual'] },
      pessoaOpaca: { [ABA]: ['pessoaRef'] },
      pessoaNominal: {},
    }
    const r = violacoesDaGuarda(nomesDoOpenapi(docComCampos(ABA, 'responsavelAtual')), lista)
    expect(r.pessoaNaoAutorizada).toEqual([`${ABA}::responsavelAtual`])
  })

  it('A2: o nome real de pessoa (rotulo) está numa lista nominal presa à rota da aba', () => {
    expect(LISTA.pessoaNominal).toEqual({ [ABA]: ['rotulo'] })
    expect(LISTA.revisados[ABA] ?? []).not.toContain('rotulo')
  })

  it('a lista é ordenada, sem repetição; chave opaca só na aba e só com termo de pessoa', () => {
    for (const grupo of [LISTA.revisados, LISTA.pessoaOpaca, LISTA.pessoaNominal]) {
      const rotas = Object.keys(grupo)
      expect(rotas).toEqual([...rotas].sort())
      for (const campos of Object.values(grupo)) {
        expect([...campos]).toEqual([...new Set(campos)].sort())
      }
    }
    expect(Object.keys(LISTA.pessoaOpaca)).toEqual([ABA])
    expect(Object.keys(LISTA.pessoaNominal)).toEqual([ABA])
    for (const [rota, campos] of Object.entries(LISTA.revisados)) {
      expect(
        campos.filter((n) => TERMOS_DE_PESSOA.test(n)),
        `termo de pessoa revisado como inocente em ${rota}`,
      ).toEqual([])
    }
    expect((LISTA.pessoaOpaca[ABA] ?? []).filter((n) => !TERMOS_DE_PESSOA.test(n))).toEqual([])
  })
})
