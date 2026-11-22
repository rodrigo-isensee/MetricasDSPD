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
  const linhas = texto
    .split('\n')
    .map((l, i) => ({ l, linha: i + 1 }))
    .filter(({ l }) => l.includes(ancora) && (l.match(HASH) ?? []).length > 0)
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
        readFileSync(caminho, 'utf8')
          .split('\n')
          .forEach((l, i) => {
            if (fixacao.test(l) && (l.match(HASH) ?? []).length > 0) {
              achadas.push(`${relative(raiz, caminho).split('\\').join('/')}:${i + 1}`)
            }
          })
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
