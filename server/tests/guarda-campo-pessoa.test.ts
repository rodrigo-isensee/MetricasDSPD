import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  chavesDePessoa,
  nomesDoOpenapi,
  termosDePessoaNoTexto,
  ROTA_DA_ABA_APONTAMENTO,
  TERMOS_DE_PESSOA,
  violacoesDaGuarda,
  type ListaRevisada,
} from './guarda-campo-pessoa.js'

const lerJson = (relativo: string): unknown =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativo, import.meta.url)), 'utf8'))

const LISTA = lerJson('./fixtures/campos-revisados-openapi.json') as ListaRevisada
const OPENAPI = lerJson('../../docs/api/openapi.json') as { paths: unknown; components?: unknown }

const ABA = ROTA_DA_ABA_APONTAMENTO
const ROTA_NOVA = '/api/v1/metricas/NOVA'

/** Documento de rotas (`paths`) com uma rota que devolve os campos dados. */
const docComCampos = (rota: string, ...campos: string[]): unknown => ({
  paths: {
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
  },
})

describe('K-775: guarda de campo de pessoa do contrato OpenAPI (por rota)', () => {
  it('o contrato versionado só tem campos revisados por rota, e pessoa só na rota da aba', () => {
    const r = violacoesDaGuarda(nomesDoOpenapi(OPENAPI), LISTA)
    expect(r).toEqual({ naoRevisados: [], pessoaNaoAutorizada: [] })
  })

  it('campo de pessoa com nome inocente passa pela regex de nome, mas a lista revisada o pega, com a rota', () => {
    for (const inocente of ['quem', 'dono2', 'colaborador', 'quemFez', 'ref']) {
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
      termoNaoPessoa: {},
    }
    const doc = {
      paths: {
        ...(docComCampos('/a', 'nome') as { paths: object }).paths,
        ...(docComCampos('/b', 'nome') as { paths: object }).paths,
      },
    }
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), lista).naoRevisados).toEqual(['/b::nome'])
  })

  it('parâmetro de consulta novo também precisa de revisão, por rota', () => {
    const doc = { paths: { '/x': { get: { parameters: [{ name: 'quemFez', in: 'query' }] } } } }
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
    const doc = {
      paths: { [ROTA_NOVA]: { get: { parameters: [{ name: 'pessoa', in: 'query' }] } } },
    }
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
      termoNaoPessoa: {},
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
      termoNaoPessoa: {},
    }
    const r = violacoesDaGuarda(nomesDoOpenapi(docComCampos(ABA, 'responsavelAtual')), lista)
    expect(r.pessoaNaoAutorizada).toEqual([`${ABA}::responsavelAtual`])
  })

  it('A2: o nome real de pessoa (rotulo) está numa lista nominal presa à rota da aba', () => {
    expect(LISTA.pessoaNominal).toEqual({ [ABA]: ['rotulo'] })
    expect(LISTA.revisados[ABA] ?? []).not.toContain('rotulo')
  })

  it('a lista é ordenada, sem repetição; chave opaca só na aba e só com termo de pessoa', () => {
    for (const grupo of [
      LISTA.revisados,
      LISTA.pessoaOpaca,
      LISTA.pessoaNominal,
      LISTA.termoNaoPessoa,
    ]) {
      const rotas = Object.keys(grupo)
      expect(rotas).toEqual([...rotas].sort())
      for (const campos of Object.values(grupo)) {
        expect([...campos]).toEqual([...new Set(campos)].sort())
      }
    }
    expect(Object.keys(LISTA.pessoaOpaca)).toEqual([ABA])
    expect(Object.keys(LISTA.pessoaNominal)).toEqual([ABA])
    for (const [rota, campos] of Object.entries(LISTA.revisados)) {
      const aceitos = new Set(LISTA.termoNaoPessoa[rota] ?? [])
      expect(
        campos.filter((n) => TERMOS_DE_PESSOA.test(n) && !aceitos.has(n)),
        `termo de pessoa revisado como inocente em ${rota} sem estar em termoNaoPessoa`,
      ).toEqual([])
    }
    for (const [rota, campos] of Object.entries(LISTA.termoNaoPessoa)) {
      for (const n of campos) {
        expect(
          TERMOS_DE_PESSOA.test(n),
          `${rota}::${n} em termoNaoPessoa sem casar com termo`,
        ).toBe(true)
        expect(LISTA.revisados[rota] ?? [], `${rota}::${n} precisa estar em revisados`).toContain(n)
      }
    }
    expect((LISTA.pessoaOpaca[ABA] ?? []).filter((n) => !TERMOS_DE_PESSOA.test(n))).toEqual([])
  })
})

const SEM_LISTA: ListaRevisada = {
  revisados: {},
  pessoaOpaca: {},
  pessoaNominal: {},
  termoNaoPessoa: {},
}

describe('K-829: a guarda segue components.schemas e cobre todos os termos', () => {
  const docComRef = (...campos: string[]): unknown => ({
    paths: {
      [ROTA_NOVA]: {
        get: {
          responses: {
            '200': {
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Esq' } } },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        Esq: {
          type: 'object',
          properties: Object.fromEntries(campos.map((c) => [c, { type: 'string' }])),
        },
      },
    },
  })

  it('campo atrás de $ref é atribuído à rota que o cita e ao próprio schema', () => {
    const porRota = nomesDoOpenapi(docComRef('quem'))
    expect([...(porRota.get(ROTA_NOVA) ?? [])]).toEqual(['quem'])
    expect([...(porRota.get('#/components/schemas/Esq') ?? [])]).toEqual(['quem'])
    expect(violacoesDaGuarda(porRota, SEM_LISTA).naoRevisados).toEqual(
      [`${ROTA_NOVA}::quem`, '#/components/schemas/Esq::quem'].sort(),
    )
  })

  it('termo de pessoa só em components.schemas (sem rota que o cite) também falha', () => {
    const doc = {
      paths: {},
      components: { schemas: { Solto: { properties: { responsavel: {} } } } },
    }
    const r = violacoesDaGuarda(nomesDoOpenapi(doc), SEM_LISTA)
    expect(r.pessoaNaoAutorizada).toEqual(['#/components/schemas/Solto::responsavel'])
  })

  it('$ref que não resolve falha em vez de passar calado, e $ref circular termina', () => {
    const solto = { paths: { '/x': { get: { schema: { $ref: '#/components/schemas/Nao' } } } } }
    expect(violacoesDaGuarda(nomesDoOpenapi(solto), SEM_LISTA).naoRevisados).toEqual([
      '/x::$ref-nao-resolvido:#/components/schemas/Nao',
    ])
    const ciclo = {
      paths: { '/x': { get: { schema: { $ref: '#/components/schemas/A' } } } },
      components: { schemas: { A: { properties: { b: { $ref: '#/components/schemas/A' } } } } },
    }
    expect([...(nomesDoOpenapi(ciclo).get('/x') ?? [])]).toEqual(['b'])
  })

  it.each([
    'nome',
    'email',
    'e-mail',
    'solicitante',
    'owner',
    'assignee',
    'ranking',
    'responsavel',
    'responsaveis',
    'agente',
    'autor',
    'usuario',
    'pessoa',
  ])('termo %s é pego pela regex única, mesmo dentro de nome composto e em caixa alta', (termo) => {
    expect(TERMOS_DE_PESSOA.test(termo)).toBe(true)
    expect(TERMOS_DE_PESSOA.test(`x${termo.toUpperCase()}y`)).toBe(true)
    const r = violacoesDaGuarda(nomesDoOpenapi(docComRef(termo)), SEM_LISTA)
    expect(r.pessoaNaoAutorizada).toEqual(
      [`${ROTA_NOVA}::${termo}`, `#/components/schemas/Esq::${termo}`].sort(),
    )
  })

  it('campo de termo de pessoa só passa se revisado como não-pessoa na própria rota', () => {
    const lista: ListaRevisada = {
      ...SEM_LISTA,
      revisados: { [ROTA_NOVA]: ['nome'] },
      termoNaoPessoa: { [ROTA_NOVA]: ['nome'] },
    }
    const doc = docComCampos(ROTA_NOVA, 'nome')
    expect(violacoesDaGuarda(nomesDoOpenapi(doc), lista)).toEqual({
      naoRevisados: [],
      pessoaNaoAutorizada: [],
    })
    expect(violacoesDaGuarda(nomesDoOpenapi(docComCampos('/outra', 'nome')), lista)).toEqual({
      naoRevisados: ['/outra::nome'],
      pessoaNaoAutorizada: ['/outra::nome'],
    })
  })
})

describe('K-829 A2: a isenção de termoNaoPessoa nos testes de resposta vale só na rota declarada', () => {
  it('nome passa na rota que o revisou e é barrado em rota sem exceção', () => {
    expect(chavesDePessoa(['nome'], '/api/v1/metricas/E3')).toEqual([])
    expect(chavesDePessoa(['nome'], '/api/v1/metricas/O10/cards')).toEqual(['nome'])
    expect(chavesDePessoa(['nome'], ROTA_NOVA)).toEqual(['nome'])
    expect(chavesDePessoa(['Solicitante'], '/api/v1/metricas/E3')).toEqual(['Solicitante'])
  })
  it('o texto JSON segue a mesma regra por rota', () => {
    const corpo = JSON.stringify({ nome: 'Fluxo' })
    expect(termosDePessoaNoTexto(corpo, '/api/v1/metricas/E3')).toEqual([])
    expect(termosDePessoaNoTexto(corpo, ROTA_NOVA).length).toBeGreaterThan(0)
  })
})
