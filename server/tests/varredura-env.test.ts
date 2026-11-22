import { spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { ambienteFilho } from './ajuda-cli-filho.js'
import { importSemEnv, nodeOptionsSemEnv, SEM_ENV } from './sem-env.js'
import { varrer } from './varredura-env.js'

// K-534 (pedido 112): nenhum *.pg.test.ts lê o .env, nem pelos filhos. Sem banco: análise estática dos arquivos e prova do mecanismo do stub.
const RAIZ = fileURLToPath(new URL('../', import.meta.url))
const pgTestes = (raiz: string): string[] =>
  readdirSync(join(raiz, 'tests'))
    .filter((f) => f.endsWith('.pg.test.ts'))
    .map((f) => `tests/${f}`)
const pasta = mkdtempSync(join(tmpdir(), 'varredura-env-'))
afterAll(() => rmSync(pasta, { recursive: true, force: true }))
const fmt = (a: ReturnType<typeof varrer>): string =>
  a
    .map((x) => `${x.teste} -> ${x.leitura.arquivo}:${x.leitura.linha} via ${x.via.join(' > ')}`)
    .join('\n')
const copiar = (nome: string): string => {
  const copia = join(pasta, nome)
  cpSync(join(RAIZ, 'src'), join(copia, 'src'), { recursive: true })
  mkdirSync(join(copia, 'tests'), { recursive: true })
  cpSync(join(RAIZ, 'tests/fixtures'), join(copia, 'tests/fixtures'), { recursive: true })
  cpSync(join(RAIZ, 'package.json'), join(copia, 'package.json'))
  return copia
}
/** Escreve um teste sintético na cópia e devolve, por leitura achada, `arquivo stub=<bool>` (ordenado). */
const sintetico = (nome: string, linhas: string[]): string[] => {
  const copia = copiar(nome)
  const t = 'tests/z.pg.test.ts'
  writeFileSync(join(copia, t), [...linhas, ''].join('\n'))
  return varrer(copia, [t])
    .map((x) => `${x.leitura.arquivo} stub=${String(x.comStub)}`)
    .sort()
}
const BM = 'src/entradas/coleta-businessmap.ts stub=false'
const BM_OK = 'src/entradas/coleta-businessmap.ts stub=true'
// o script `bm:coleta` também carrega `--import ./src/entradas/apm-partida.ts`, que lê o .env: os dois arquivos saem juntos
const AP = 'src/entradas/apm-partida.ts stub=false'
const AP_OK = 'src/entradas/apm-partida.ts stub=true'

describe('varredura dos *.pg.test.ts atrás de leitura do .env', () => {
  it('todo teste que alcança uma leitura do .env carrega o stub', () => {
    const achados = varrer(RAIZ, pgTestes(RAIZ))
    expect(
      achados.length,
      'a varredura precisa enxergar as leituras conhecidas (ref-sync-apontamento e coleta-businessmap)',
    ).toBeGreaterThanOrEqual(2)
    expect(fmt(achados.filter((a) => !a.comStub)), 'leitura do .env alcançada sem o stub').toBe('')
  })

  it('segue os passos do ref-sync-tudo até ref-sync-apontamento, e o teste do agregador usa o stub', () => {
    const a = varrer(RAIZ, ['tests/ref-sync-tudo.pg.test.ts'])
    expect(a.map((x) => x.leitura.arquivo)).toEqual(['src/entradas/ref-sync-apontamento.ts'])
    expect(a[0]!.via).toEqual([
      'src/entradas/ref-sync-tudo.ts',
      'src/entradas/ref-sync-apontamento.ts',
    ])
    expect(a[0]!.comStub).toBe(true)
  })

  it('mutante: sem o stub no teste do ref-sync-tudo (cópia), a varredura aponta ref-sync-apontamento.ts', () => {
    const copia = copiar('mutante')
    const t = 'tests/ref-sync-tudo.pg.test.ts'
    writeFileSync(
      join(copia, t),
      readFileSync(join(RAIZ, t), 'utf8').replaceAll('nodeOptionsSemEnv', 'semOpcoes'),
    )
    const a = varrer(copia, [t])
    expect(
      a.filter((x) => !x.comStub).map((x) => `${x.leitura.arquivo}:${x.leitura.linha}`),
    ).toEqual([expect.stringMatching(/^src\/entradas\/ref-sync-apontamento\.ts:\d+$/)])
  })

  it('mutante: leitor novo num passo semanal (cópia) é achado pela lista de passos', () => {
    const copia = copiar('mutante-passo')
    const t = 'tests/ref-sync-tudo.pg.test.ts'
    writeFileSync(join(copia, t), readFileSync(join(RAIZ, t), 'utf8'))
    writeFileSync(
      join(copia, 'src/entradas/ref-sync-calendario.ts'),
      "process.loadEnvFile('.env');\n",
    )
    expect(varrer(copia, [t]).map((x) => x.leitura.arquivo)).toContain(
      'src/entradas/ref-sync-calendario.ts',
    )
  })

  it('mutante (import do teste): importar uma entrada leitora no processo do vitest é achado, e o stub não o cobre', () => {
    const copia = copiar('mutante-import')
    const t = 'tests/x.pg.test.ts'
    writeFileSync(
      join(copia, t),
      "import { importSemEnv } from './sem-env.js'\nimport { principal } from '../src/entradas/coleta-businessmap.js'\nvoid [importSemEnv, principal]\n",
    )
    const a = varrer(copia, [t])
    expect(
      a.map((x) => `${x.leitura.arquivo} stub=${String(x.comStub)}`),
      'sem seguir o import do teste, o resultado seria []',
    ).toEqual(['src/entradas/coleta-businessmap.ts stub=false'])
  })

  it('mutante (por processo): uma entrada aberta com stub e outra sem, no mesmo teste, só a segunda é achada sem stub', () => {
    const copia = copiar('mutante-processo')
    const t = 'tests/y.pg.test.ts'
    writeFileSync(
      join(copia, t),
      [
        "import { importSemEnv, nodeOptionsSemEnv } from './sem-env.js'",
        'const a = () => {',
        '  const env = { NODE_OPTIONS: nodeOptionsSemEnv }',
        "  spawn(process.execPath, ['--import', 'tsx', 'src/entradas/ref-sync-tudo.ts'], { env })",
        '}',
        'const b = () => {',
        "  spawn(process.execPath, ['--import', 'tsx', 'src/entradas/coleta-businessmap.ts'], { env: {} })",
        '}',
        'void [a, b, importSemEnv]',
        '',
      ].join('\n'),
    )
    const a = varrer(copia, [t])
    expect(a.map((x) => `${x.leitura.arquivo} stub=${String(x.comStub)}`).sort()).toEqual([
      'src/entradas/coleta-businessmap.ts stub=false',
      'src/entradas/ref-sync-apontamento.ts stub=true',
    ])
  })

  it('mutante (só o import): tirar o uso do stub do spawn e deixar o import no coleta-bm-sinal é achado', () => {
    const copia = copiar('mutante-so-import')
    const t = 'tests/coleta-bm-sinal.pg.test.ts'
    const original = readFileSync(join(RAIZ, t), 'utf8')
    const mutado = original.replace('...importSemEnv, ', '')
    expect(mutado, 'o mutante precisa mudar o texto').not.toBe(original)
    expect(mutado).toContain("import { importSemEnv } from './sem-env.js'")
    writeFileSync(join(copia, t), mutado)
    expect(
      varrer(copia, [t])
        .filter((x) => !x.comStub)
        .map((x) => x.leitura.arquivo),
    ).toEqual(['src/entradas/coleta-businessmap.ts'])
  })
})

describe('K-541: limites da varredura fechados (sem ponto e vírgula, como o prettier do projeto)', () => {
  const IMP = "import { importSemEnv, nodeOptionsSemEnv } from './sem-env.js'"
  it('script do package.json: `pnpm run bm:coleta` sem NODE_OPTIONS é achado; com NODE_OPTIONS, não; importSemEnv não vale (não chega ao filho do pnpm)', () => {
    const abre = (env: string): string[] => [
      IMP,
      'const f = () => {',
      `  spawn('pnpm', ['run', 'bm:coleta'], { env: ${env} })`,
      '}',
      'void [f, importSemEnv, nodeOptionsSemEnv]',
    ]
    expect(sintetico('script-sem', abre('{}'))).toEqual([AP, BM])
    expect(sintetico('script-com', abre('{ NODE_OPTIONS: nodeOptionsSemEnv }'))).toEqual([
      AP_OK,
      BM_OK,
    ])
    expect(
      sintetico('script-args', [
        IMP,
        "spawn('pnpm', [...importSemEnv, 'run', 'bm:coleta'], { env: {} })",
        'void importSemEnv',
      ]),
    ).toEqual([AP, BM])
  })
  it('dois spawns no mesmo it, sem `;`: o stub do primeiro não cobre o segundo', () => {
    expect(
      sintetico('dois-sem-pv', [
        IMP,
        "it('x', async () => {",
        "  const a = spawn(process.execPath, [...importSemEnv, 'src/entradas/ref-sync-tudo.ts'], {})",
        "  const b = spawn(process.execPath, ['src/entradas/coleta-businessmap.ts'], {})",
        '  void [a, b]',
        '})',
        'void importSemEnv',
      ]),
    ).toEqual([BM, 'src/entradas/ref-sync-apontamento.ts stub=true'].sort())
  })
  it('stub em comentário de fim de linha não conta', () => {
    expect(
      sintetico('comentario', [
        IMP,
        "spawn(process.execPath, ['src/entradas/coleta-businessmap.ts'], {}) // ...importSemEnv",
        'void importSemEnv',
      ]),
    ).toEqual([BM])
  })
  it('caminho montado com join de literais é seguido', () => {
    expect(
      sintetico('join', [
        "import { join } from 'node:path'",
        "spawn(process.execPath, [join(process.cwd(), 'src', 'entradas', 'coleta-businessmap.ts')], {})",
      ]),
    ).toEqual([BM])
  })
  it('stub na chave errada não vale: NODE_OPTIONS é a chave do nodeOptionsSemEnv, e o importSemEnv só vale em spread', () => {
    expect(
      sintetico('chave', [
        IMP,
        "spawn(process.execPath, ['src/entradas/coleta-businessmap.ts'], { env: { OUTRA: nodeOptionsSemEnv } })",
        'void importSemEnv',
      ]),
    ).toEqual([BM])
    expect(
      sintetico('chave-import', [
        IMP,
        "spawn(process.execPath, [importSemEnv, 'src/entradas/coleta-businessmap.ts'], {})",
      ]),
    ).toEqual([BM])
  })
  it('controle: com o stub no lugar certo e sem `;`, o mesmo teste passa', () => {
    expect(
      sintetico('controle', [
        IMP,
        "spawn(process.execPath, [...importSemEnv, 'src/entradas/coleta-businessmap.ts'], {})",
      ]),
    ).toEqual([BM_OK])
  })
})

describe('K-552: parêntese em string e `pnpm <script>` sem `run`', () => {
  const IMP = "import { importSemEnv } from './sem-env.js'"
  it('parêntese ou colchete dentro de string comum não desequilibra o comando: o stub do spawn seguinte não cobre o primeiro', () => {
    for (const txt of ["'('", "'['", '"{"', "'a\\'('"])
      expect(
        sintetico('string-abre', [
          IMP,
          `const a = spawn(process.execPath, [${txt}, 'src/entradas/coleta-businessmap.ts'], {})`,
          "const b = spawn(process.execPath, [...importSemEnv, 'src/entradas/ref-sync-tudo.ts'], {})",
          'void [a, b]',
        ]),
      ).toEqual([BM, 'src/entradas/ref-sync-apontamento.ts stub=true'].sort())
    expect(
      sintetico('string-fecha', [
        IMP,
        "const a = spawn(process.execPath, [...importSemEnv, ')', 'src/entradas/coleta-businessmap.ts'], {})",
        'void a',
      ]),
    ).toEqual([BM_OK])
  })
  it('`pnpm bm:coleta` sem a palavra run é achado, e com NODE_OPTIONS não', () => {
    expect(
      sintetico('pnpm-sem-run', [
        "import { execSync } from 'node:child_process'",
        "execSync('pnpm bm:coleta')",
      ]),
    ).toEqual([AP, BM])
    expect(
      sintetico('pnpm-sem-run-ok', [
        "import { execSync } from 'node:child_process'",
        "import { nodeOptionsSemEnv } from './sem-env.js'",
        "execSync('pnpm bm:coleta', { env: { NODE_OPTIONS: nodeOptionsSemEnv } })",
      ]),
    ).toEqual([AP_OK, BM_OK])
  })
})

describe('stub do .env (mecanismo)', () => {
  const filho = (args: string[], env: Record<string, string>): string => {
    const r = spawnSync(process.execPath, args, { env: ambienteFilho(env), encoding: 'utf8' })
    return `${String(r.status)}|${r.stdout.trim()}|${r.stderr.trim()}`
  }
  const leitor = join(pasta, 'le-env.mjs')
  writeFileSync(
    leitor,
    "process.loadEnvFile(process.argv[2]); console.log(process.env.SEGREDO_FALSO ?? 'nao-carregou');\n",
  )
  const envFalso = join(pasta, 'fake.env')
  writeFileSync(envFalso, 'SEGREDO_FALSO=valor-de-teste\n')
  const pai = join(pasta, 'pai.mjs')
  writeFileSync(
    pai,
    `import { spawnSync } from 'node:child_process';\nconst r = spawnSync(process.execPath, [${JSON.stringify(leitor)}, ${JSON.stringify(envFalso)}], { env: process.env, encoding: 'utf8' });\nconsole.log(r.stdout.trim());\n`,
  )

  it('sem o stub o loadEnvFile carrega o arquivo (controle)', () => {
    expect(filho([leitor, envFalso], {})).toBe('0|valor-de-teste|')
  })
  it('--import do stub torna a chamada um no-op', () => {
    expect(filho([...importSemEnv, leitor, envFalso], {})).toBe('0|nao-carregou|')
  })
  it('NODE_OPTIONS do stub vale no neto (o filho repassa o ambiente)', () => {
    expect(filho([pai], {})).toBe('0|valor-de-teste|')
    expect(filho([pai], { NODE_OPTIONS: nodeOptionsSemEnv })).toBe('0|nao-carregou|')
  })
  it('o stub versionado é o do mecanismo', () => {
    expect(readFileSync(SEM_ENV, 'utf8')).toContain('process.loadEnvFile = () => undefined')
  })
})
