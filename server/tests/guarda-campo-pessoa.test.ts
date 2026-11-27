import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  nomesDoOpenapi,
  TERMOS_DE_PESSOA,
  violacoesDaGuarda,
  type ListaRevisada,
} from './guarda-campo-pessoa.js'

const lerJson = (relativo: string): unknown =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativo, import.meta.url)), 'utf8'))

const LISTA = lerJson('./fixtures/campos-revisados-openapi.json') as ListaRevisada
const OPENAPI = lerJson('../../docs/api/openapi.json') as { paths: unknown }

const docComCampo = (campo: string): unknown => ({
  '/api/v1/exemplo': {
    get: {
      responses: {
        '200': {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { total: { type: 'number' }, [campo]: { type: 'string' } },
              },
            },
          },
        },
      },
    },
  },
})

describe('K-775: guarda de campo de pessoa do contrato OpenAPI', () => {
  it('o contrato versionado só tem campos e parâmetros revisados, e termo de pessoa só em chave opaca', () => {
    const r = violacoesDaGuarda(nomesDoOpenapi(OPENAPI.paths), LISTA)
    expect(r).toEqual({ naoRevisados: [], pessoaNaoAutorizada: [] })
  })

  it('campo de pessoa com nome inocente passa pela regex de nome, mas a lista revisada o pega', () => {
    for (const inocente of ['quem', 'dono2', 'colaborador', 'solicitanteNome', 'ref']) {
      expect(TERMOS_DE_PESSOA.test(inocente), `regex sozinha: ${inocente}`).toBe(false)
      const r = violacoesDaGuarda(nomesDoOpenapi(docComCampo(inocente)), LISTA)
      expect(r.naoRevisados, inocente).toEqual([inocente])
    }
  })

  it('parâmetro de consulta novo também precisa de revisão', () => {
    const doc = { '/x': { get: { parameters: [{ name: 'quemFez', in: 'query' }] } } }
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), LISTA).naoRevisados).toEqual(['quemFez'])
  })

  it('termo de pessoa fora da lista de chave opaca falha, mesmo que o nome esteja na lista revisada', () => {
    const lista: ListaRevisada = {
      revisados: ['total', 'responsavelAtual'],
      pessoaOpaca: ['pessoaRef'],
    }
    const r = violacoesDaGuarda(nomesDoOpenapi(docComCampo('responsavelAtual')), lista)
    expect(r.pessoaNaoAutorizada).toEqual(['responsavelAtual'])
    expect(violacoesDaGuarda(nomesDoOpenapi(docComCampo('pessoaRef')), lista)).toEqual({
      naoRevisados: [],
      pessoaNaoAutorizada: [],
    })
  })

  it('a lista é ordenada, sem repetição, e a chave opaca só tem nomes de termo de pessoa', () => {
    for (const l of [LISTA.revisados, LISTA.pessoaOpaca]) {
      expect([...l]).toEqual([...new Set(l)].sort())
    }
    expect(LISTA.revisados.filter((n) => TERMOS_DE_PESSOA.test(n))).toEqual([])
    expect(LISTA.pessoaOpaca.filter((n) => !TERMOS_DE_PESSOA.test(n))).toEqual([])
  })
})
