import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Portão estático (K-491): o web e o e2e fixam hashes do mock que o pacote também fixa. Quando o pacote muda o
 * hash (L6, K-482), o valor velho em web/ ou e2e/ deixava a develop vermelha. Este teste lê, sem rede e sem banco,
 * os valores que os testes do pacote fixam e confere que web/ e e2e/ fixam o mesmo para o mesmo objeto.
 *
 * A correspondência é explícita e por âncora, não por número de linha: cada fixação diz o arquivo e um trecho de
 * texto (a âncora, como a chamada que antecede o hash) que aparece em exatamente uma linha com hash daquele arquivo.
 * Nada é inferido por parecido. Se a âncora some, ou aparece em mais de uma linha com hash, ou a linha não traz
 * exatamente um token de 8 caracteres hexadecimais, o teste falha e a tabela se corrige aqui. Mudar comentário ou
 * mover linhas não quebra o portão.
 */
type Local = { arquivo: string; ancora: string }
type Objeto = {
  objeto: string
  /** fixações no pacote; a primeira vale, as outras têm de concordar com ela */
  pacote: Local[]
  /** fixações em web/ e e2e/ que têm de bater com o pacote */
  consumidores: Local[]
}

const em = (arquivo: string, ...ancoras: string[]): Local[] =>
  ancoras.map((ancora) => ({ arquivo, ancora }))
const MOCK = 'packages/mock/src/'
const WEB_PARIDADE = 'web/src/data/mock/nucleoMock.paridade.test.ts'
const BASE = 'hashJson(base)).toBe('
const BASE_GERADA = 'hashJson(gerarBaseMock())).toBe('
const BASE_WEB_GERADA = 'hashJson(mock.gerarBaseMock())).toBe('
const AC = 'hashJson(base.ac)).toBe('

const TABELA: Objeto[] = [
  {
    objeto: 'base (gerarBaseMock())',
    pacote: [
      ...em(`${MOCK}mock.test.ts`, BASE),
      ...em(`${MOCK}coletas.test.ts`, BASE_GERADA),
      ...em(`${MOCK}extensaoTambem.test.ts`, BASE),
      ...em(`${MOCK}complementares.test.ts`, BASE),
      ...em(`${MOCK}pesquisa.test.ts`, BASE_GERADA),
    ],
    consumidores: em(WEB_PARIDADE, BASE, BASE_WEB_GERADA),
  },
  {
    objeto: 'Acelerato (gerarBaseMock().ac)',
    pacote: [
      ...em(`${MOCK}tambem.test.ts`, 'hashJson(gerarBaseMock().ac)).toBe('),
      ...em(`${MOCK}extensaoTambem.test.ts`, AC),
    ],
    consumidores: em(WEB_PARIDADE, AC),
  },
  {
    objeto: 'extensões (gerarExtensaoTambemMock(base))',
    pacote: em(`${MOCK}extensaoTambem.test.ts`, 'hashJson(ext)).toBe('),
    consumidores: [
      ...em(WEB_PARIDADE, 'hashJson(mock.gerarExtensaoTambemMock(base))).toBe('),
      ...em('e2e/tests-api/tatico-011-lote2.spec.ts', 'hash da extensão'),
    ],
  },
]

const HASH = /\b[0-9a-f]{8}\b/g
const CONSTANTE_HASH =
  /\bconst\s+([A-Za-z_$][\w$]*)\s*(?::\s*string\s*)?=\s*['"`]([0-9a-f]{8})['"`]/g

/**
 * K-517: a fixação nem sempre cabe numa linha. O prettier quebra `toBe(` e o hash vai para a linha seguinte, e o
 * hash pode morar numa constante do arquivo usada no `toBe`. Cada linha vira um texto lógico: a própria linha
 * (sem hash e terminada em `(`) leva junto a linha seguinte, e um nome de constante de hash vira o literal dela.
 * Linha que já traz um hash literal fica como está (a declaração da constante não conta duas vezes).
 */
function linhasLogicas(texto: string): { l: string; linha: number }[] {
  const linhas = texto.split('\n')
  const constantes = [...texto.matchAll(CONSTANTE_HASH)].map((m) => ({ nome: m[1]!, valor: m[2]! }))
  return linhas.map((fisica, i) => {
    let l = fisica
    if ((l.match(HASH) ?? []).length === 0 && /\(\s*$/.test(l) && i + 1 < linhas.length) {
      l = `${l} ${linhas[i + 1]!.trim()}`
    }
    if ((l.match(HASH) ?? []).length === 0) {
      for (const { nome, valor } of constantes) {
        l = l.replace(
          new RegExp(`(?<![\\w$.])${nome.replace(/\$/g, '\\$')}(?![\\w$])`, 'g'),
          `'${valor}'`,
        )
      }
    }
    return { l, linha: i + 1 }
  })
}

function hashDaAncora(
  raiz: string,
  { arquivo, ancora }: Local,
): { hash?: string; erro?: string; linha?: number } {
  let texto: string
  try {
    texto = readFileSync(join(raiz, arquivo), 'utf8')
  } catch {
    return { erro: `${arquivo}: arquivo não encontrado` }
  }
  const linhas = linhasLogicas(texto).filter(
    ({ l }) => l.includes(ancora) && (l.match(HASH) ?? []).length > 0,
  )
  if (linhas.length !== 1) {
    return {
      erro: `${arquivo} [${ancora}]: esperava a âncora em exatamente 1 linha com hash e achou ${linhas.length}`,
    }
  }
  const achados = linhas[0]!.l.match(HASH) ?? []
  if (achados.length !== 1) {
    return {
      erro: `${arquivo} [${ancora}]: esperava exatamente 1 hash de 8 caracteres e achou ${achados.length}`,
    }
  }
  return { hash: achados[0], linha: linhas[0]!.linha }
}

const PASTAS_FORA = new Set([
  'node_modules',
  'dist',
  'coverage',
  'test-results',
  'playwright-report',
  '.git',
])
const EXTENSOES = /\.[cm]?[jt]sx?$/
const FIXACAO_WEB = /hashJson/
const FIXACAO_E2E = /hashJson|\bhash\b/i

/**
 * K-498: fixação de hash do mock = linha com um token de 8 hexadecimais na mesma linha de hashJson (web/ e e2e/)
 * ou da palavra "hash" (só e2e/, onde o valor citado em comentário também envelhece). Os comentários de histórico
 * de web/ (hashes antigos, narrativa das regravações) não fixam nada e ficam de fora. Devolve arquivo:linha.
 */
function fixacoesExistentes(raiz: string, pastas: string[] = ['web', 'e2e']): string[] {
  const achadas: string[] = []
  const anda = (dir: string, fixacao: RegExp): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const caminho = join(dir, e.name)
      if (e.isDirectory()) {
        if (!PASTAS_FORA.has(e.name)) anda(caminho, fixacao)
      } else if (EXTENSOES.test(e.name)) {
        for (const { l, linha } of linhasLogicas(readFileSync(caminho, 'utf8'))) {
          if (fixacao.test(l) && (l.match(HASH) ?? []).length > 0) {
            achadas.push(`${relative(raiz, caminho).split('\\').join('/')}:${linha}`)
          }
        }
      }
    }
  }
  for (const pasta of pastas) {
    if (existsSync(join(raiz, pasta))) {
      anda(join(raiz, pasta), pasta === 'e2e' ? FIXACAO_E2E : FIXACAO_WEB)
    }
  }
  return achadas.sort()
}

/** Uma mensagem (arquivo e linha) para cada fixação de web/ ou e2e/ que nenhuma entrada da tabela cobre. */
function foraDaTabela(raiz: string, tabela: Objeto[]): string[] {
  const cobertas = new Set<string>()
  for (const { consumidores } of tabela) {
    for (const local of consumidores) {
      const { linha } = hashDaAncora(raiz, local)
      if (linha !== undefined) cobertas.add(`${local.arquivo}:${linha}`)
    }
  }
  return fixacoesExistentes(raiz)
    .filter((f) => !cobertas.has(f))
    .map(
      (f) => `${f}: fixação de hash do mock fora da tabela; acrescente uma entrada em consumidores`,
    )
}

/** Devolve uma mensagem por divergência; vazio quando web/ e e2e/ concordam com o pacote. */
function divergencias(raiz: string, tabela: Objeto[]): string[] {
  const mensagens: string[] = []
  for (const { objeto, pacote, consumidores } of tabela) {
    const valores = pacote.map((local) => ({ local, ...hashDaAncora(raiz, local) }))
    for (const v of valores) if (v.erro) mensagens.push(`${objeto}: ${v.erro}`)
    const validos = valores.filter((v) => v.hash)
    const valorDoPacote = validos[0]?.hash
    if (valorDoPacote === undefined) continue
    for (const v of validos) {
      if (v.hash !== valorDoPacote) {
        mensagens.push(
          `${objeto}: o pacote fixa ${valorDoPacote} (${validos[0]!.local.arquivo}) mas ${v.local.arquivo} fixa ${v.hash}`,
        )
      }
    }
    for (const local of consumidores) {
      const c = hashDaAncora(raiz, local)
      if (c.erro) mensagens.push(`${objeto}: ${c.erro}`)
      else if (c.hash !== valorDoPacote) {
        mensagens.push(
          `${objeto}: o pacote fixa ${valorDoPacote} mas ${local.arquivo} fixa ${c.hash}`,
        )
      }
    }
  }
  return mensagens
}

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')

describe('K-491: hashes do mock fixados em web/ e e2e/ seguem os do pacote', () => {
  it('web/ e e2e/ não fixam, para o mesmo objeto, valor diferente do que packages/mock fixa', () => {
    expect(divergencias(RAIZ, TABELA)).toEqual([])
  })

  it('toda fixação de hash em web/ e e2e/ tem entrada na tabela', () => {
    expect(fixacoesExistentes(RAIZ).length).toBeGreaterThan(0)
    expect(foraDaTabela(RAIZ, TABELA)).toEqual([])
  })

  describe('fixação nova fora da tabela (pasta temporária)', () => {
    it('acusa arquivo e linha da que falta e ignora node_modules', () => {
      const dir = mkdtempSync(join(tmpdir(), 'k498-'))
      try {
        mkdirSync(join(dir, 'web/node_modules'), { recursive: true })
        mkdirSync(join(dir, 'e2e'))
        writeFileSync(
          join(dir, 'web/a.test.ts'),
          "// x\nexpect(hashJson(b)).toBe('1e620137')\nexpect(hashJson(c)).toBe('abcdef01')\n",
        )
        writeFileSync(join(dir, 'web/node_modules/z.ts'), "hashJson('deadbeef')\n")
        writeFileSync(join(dir, 'e2e/b.spec.ts'), '// hash da base 1e620137\n')
        const tabela: Objeto[] = [
          {
            objeto: 'base',
            pacote: [],
            consumidores: [{ arquivo: 'web/a.test.ts', ancora: 'hashJson(b)).toBe(' }],
          },
        ]
        expect(foraDaTabela(dir, tabela)).toEqual([
          'e2e/b.spec.ts:1: fixação de hash do mock fora da tabela; acrescente uma entrada em consumidores',
          'web/a.test.ts:3: fixação de hash do mock fora da tabela; acrescente uma entrada em consumidores',
        ])
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })
  })

  describe('K-517: fixação quebrada em duas linhas ou por constante (pasta temporária)', () => {
    const MSG = 'fixação de hash do mock fora da tabela; acrescente uma entrada em consumidores'
    const monta = (arquivo: string, conteudo: string): string => {
      const dir = mkdtempSync(join(tmpdir(), 'k517-'))
      mkdirSync(join(dir, 'web'))
      writeFileSync(join(dir, arquivo), conteudo)
      return dir
    }

    it('pega o hash na linha seguinte ao toBe( e acusa a linha do toBe(', () => {
      const dir = monta('web/a.test.ts', "// x\nexpect(hashJson(base)).toBe(\n  'abcdef01',\n)\n")
      try {
        expect(fixacoesExistentes(dir, ['web'])).toEqual(['web/a.test.ts:2'])
        expect(foraDaTabela(dir, [])).toEqual([`web/a.test.ts:2: ${MSG}`])
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('pega o hash numa constante usada no toBe e acusa a linha do uso', () => {
      const dir = monta(
        'web/a.test.ts',
        "const HASH_BASE = 'abcdef01'\n// x\nexpect(hashJson(base)).toBe(HASH_BASE)\n",
      )
      try {
        expect(fixacoesExistentes(dir, ['web'])).toEqual(['web/a.test.ts:3'])
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('a âncora resolve as duas formas e a divergência é apontada', () => {
      const dir = monta(
        'web/a.test.ts',
        "const H = '11111111'\nexpect(hashJson(a)).toBe(\n  '22222222',\n)\nexpect(hashJson(b)).toBe(H)\n",
      )
      try {
        expect(
          hashDaAncora(dir, { arquivo: 'web/a.test.ts', ancora: 'hashJson(a)).toBe(' }),
        ).toEqual({
          hash: '22222222',
          linha: 2,
        })
        expect(
          hashDaAncora(dir, { arquivo: 'web/a.test.ts', ancora: 'hashJson(b)).toBe(' }),
        ).toEqual({
          hash: '11111111',
          linha: 5,
        })
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('K-555: linha que já traz hash fica como está, sem trocar o nome da constante que aparece nela', () => {
      const dir = monta(
        'web/a.test.ts',
        "const H = '11111111'\nexpect(hashJson(a)).toBe('aaaaaaaa') // H\n",
      )
      try {
        expect(
          hashDaAncora(dir, { arquivo: 'web/a.test.ts', ancora: 'hashJson(a)).toBe(' }),
        ).toEqual({ hash: 'aaaaaaaa', linha: 2 })
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('A2: linha que já traz hash e termina em ( não leva a linha seguinte junto', () => {
      const dir = monta(
        'web/a.test.ts',
        "expect(hashJson(a)).toBe('aaaaaaaa', fn(\n  'bbbbbbbb',\n)\n",
      )
      try {
        expect(
          hashDaAncora(dir, { arquivo: 'web/a.test.ts', ancora: 'hashJson(a)).toBe(' }),
        ).toEqual({ hash: 'aaaaaaaa', linha: 1 })
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('sem falso positivo: toBe( sem hash adiante, constante sem uso e nome parecido', () => {
      const dir = monta(
        'web/a.test.ts',
        [
          "const H = '11111111'",
          'expect(hashJson(a)).toBe(',
          '  outro,',
          ')',
          'expect(hashJson(b)).toBe(HH)',
          'expect(hashJson(c)).toBe(obj.H)',
          'expect(b).toBe(H)',
          '',
        ].join('\n'),
      )
      try {
        expect(fixacoesExistentes(dir, ['web'])).toEqual([])
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })
  })

  describe('o portão cai com valor velho (cópia temporária)', () => {
    const tabela: Objeto[] = [
      {
        objeto: 'extensões',
        pacote: [{ arquivo: 'pacote.test.ts', ancora: 'toBe(' }],
        consumidores: [
          { arquivo: 'web/paridade.test.ts', ancora: 'toBe(' },
          { arquivo: 'e2e/sem-hash.spec.ts', ancora: 'sem hash' },
          { arquivo: 'e2e/nao-existe.spec.ts', ancora: 'toBe(' },
        ],
      },
    ]
    const monta = (webHash: string): string => {
      const dir = mkdtempSync(join(tmpdir(), 'k491-'))
      mkdirSync(join(dir, 'web'))
      mkdirSync(join(dir, 'e2e'))
      writeFileSync(join(dir, 'pacote.test.ts'), `// x\nexpect(h).toBe('e9df234a')\n`)
      writeFileSync(join(dir, 'web/paridade.test.ts'), `expect(h).toBe('${webHash}')\n`)
      writeFileSync(join(dir, 'e2e/sem-hash.spec.ts'), '// sem hash aqui\n')
      return dir
    }

    it('diz o objeto, o valor do pacote e o arquivo divergente', () => {
      const dir = monta('fac7c94b')
      try {
        const m = divergencias(dir, tabela)
        expect(m).toContain(
          'extensões: o pacote fixa e9df234a mas web/paridade.test.ts fixa fac7c94b',
        )
        expect(m).toContain(
          'extensões: e2e/sem-hash.spec.ts [sem hash]: esperava a âncora em exatamente 1 linha com hash e achou 0',
        )
        expect(m).toContain('extensões: e2e/nao-existe.spec.ts: arquivo não encontrado')
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('com o valor igual, só sobram os erros de tabela', () => {
      const dir = monta('e9df234a')
      try {
        expect(divergencias(dir, tabela)).toHaveLength(2)
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })

    it('fixações do próprio pacote que discordam entre si são apontadas; pacote ilegível não quebra', () => {
      const dir = monta('e9df234a')
      writeFileSync(join(dir, 'outro.test.ts'), `expect(h).toBe('00000000')\n`)
      try {
        const m = divergencias(dir, [
          {
            objeto: 'base',
            pacote: [
              { arquivo: 'pacote.test.ts', ancora: 'toBe(' },
              { arquivo: 'outro.test.ts', ancora: 'toBe(' },
            ],
            consumidores: [],
          },
          {
            objeto: 'vazio',
            pacote: [{ arquivo: 'nada.ts', ancora: 'toBe(' }],
            consumidores: [{ arquivo: 'web/paridade.test.ts', ancora: 'toBe(' }],
          },
        ])
        expect(m).toContain(
          'base: o pacote fixa e9df234a (pacote.test.ts) mas outro.test.ts fixa 00000000',
        )
        expect(m).toContain('vazio: nada.ts: arquivo não encontrado')
        expect(m).toHaveLength(2)
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })
  })
})
