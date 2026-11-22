import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

// Varredura estática (K-534, pedido 112): para cada *.pg.test.ts, segue as entradas que ele abre (arquivos src/**/*.ts e tests/fixtures/*.ts citados
// por caminho, nomes de src/entradas citados entre aspas, e os passos `entrada: '<nome>'` / executarEntrada('<nome>') dos arquivos alcançados) e o
// grafo de imports relativos delas, e lista cada leitura de .env alcançada (process.loadEnvFile, dotenv, caminho '.env'). Também segue os imports
// relativos do próprio teste: rodam no processo do vitest, onde o stub não vale, então leitura alcançada por aí é sempre sem stub. O stub
// (`importSemEnv` ou `nodeOptionsSemEnv` de ./sem-env.ts) é cobrado por processo aberto: tem de estar no mesmo comando que cita a entrada (ou numa
// const que o comando usa), fora de linha de import, e na posição certa (`...importSemEnv` no array de argumentos; `NODE_OPTIONS: nodeOptionsSemEnv`
// no ambiente). Entrada aberta por script do package.json (`pnpm run bm:coleta`) é seguida até os src/**.ts do script e só vale com
// NODE_OPTIONS (os argumentos do node não chegam ao filho do pnpm). Comando = trecho entre `;` ou quebra de linha que não continua a expressão.
// Limites declarados (nada além disto fica fora): (1) nome de entrada montado em tempo de execução (variável, template, concatenação);
// (2) dois processos abertos no MESMO comando (um spawn que cita duas entradas, ou um array com duas): o stub do comando vale para os dois,
// a varredura não sabe qual processo o recebe; (3) `join`/`resolve` só com literais adjacentes na mesma linha (o primeiro argumento variável
// é ignorado, e chamada quebrada em várias linhas não é fundida); (4) comentário `/* */` no fim de linha de código, ou `//` dentro de string,
// e o conteúdo de template literal com colchetes, não são tratados (parêntese ou colchete dentro de string comum '...' ou "..." é tratado: a
// conta de níveis o ignora; regex literal com aspas dentro pode desalinhar essa máscara; `pnpm <script>` sem `run` abre o script, e um título
// de describe/it com essas palavras também conta como abertura); (5) script do package.json que chama outro script, ou entrada que abre
// outra por script, não é seguido; (6) o stub é conferido pelo texto, não pelo efeito (a prova do efeito é o grupo `mecanismo` do teste).

export interface Leitura {
  arquivo: string
  linha: number
  trecho: string
}
export interface Achado {
  teste: string
  leitura: Leitura
  via: string[]
  comStub: boolean
}

const LEITOR =
  /loadEnvFile\s*\(|from\s+['"]dotenv|require\(\s*['"]dotenv|import\(\s*['"]dotenv|['"][^'"\n]*\.env['"]/
const IMPORT = /(?:from|import\(|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g
const PASSO = /(?:\bentrada:\s*|executarEntrada\(\s*)['"]([a-z0-9-]+)['"]/g
const CAMINHO = /['"`](?:\.\.\/|\.\/)*((?:src|tests\/fixtures)\/[\w./-]+\.ts)['"`]/g
const NOME = /['"`]([a-z0-9]+(?:-[a-z0-9]+)*)['"`]/g
// posição certa: `...importSemEnv` (spread no array de argumentos do node) ou `NODE_OPTIONS: nodeOptionsSemEnv` (chave do ambiente)
const STUB_NODE = /\bNODE_OPTIONS['"`]?\s*[:=]\s*nodeOptionsSemEnv\b/
const STUB = new RegExp(`\\.\\.\\.\\s*importSemEnv\\b|${STUB_NODE.source}`)
const BLOCO = /(=>|\))\s*$/

/** Funde literais adjacentes dos argumentos de join/resolve da linha: join(raiz, 'src', 'entradas', 'x.ts') vira join(raiz, 'src/entradas/x.ts'). */
const fundirJoin = (l: string): string =>
  l.replace(/\b(join|resolve)\(((?:[^()\n]|\([^()\n]*\))*)\)/g, (_m, f: string, args: string) => {
    let a = args
    for (let ant = ''; ant !== a;) {
      ant = a
      a = a.replace(/(['"`])([^'"`\n,]*)\1\s*,\s*(['"`])([^'"`\n,]*)\3/, '$1$2/$4$1')
    }
    return `${f}(${a})`
  })

/** Mesmo texto, com os `()[]{};` de dentro de string comum ('...' ou "...") trocados por `_` (mesmo tamanho, mesmos índices): só o recorte de comando usa, para que parêntese ou colchete em string não desequilibre a conta de níveis. */
const mascarar = (texto: string): string =>
  texto.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, (s) => s.replace(/[()[\]{};]/g, '_'))

/** Código sem as linhas de comentário inteiras nem o comentário `//` de fim de linha (as menções ao .env ou ao stub em comentário não contam). */
const codigo = (texto: string): string[] =>
  texto
    .split('\n')
    .map((l) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? '' : fundirJoin(l.replace(/(^|\s)\/\/.*$/, '$1'))))

const resolverImport = (de: string, espec: string): string | null => {
  const base = resolve(dirname(de), espec.replace(/\.js$/, '.ts'))
  for (const c of [base, join(base.replace(/\.ts$/, ''), 'index.ts'), `${base}.ts`])
    if (c.endsWith('.ts') && existsSync(c)) return c
  return null
}

/** A quebra de linha em `nl` encerra o comando? (sem ponto e vírgula: o que veio antes não pede continuação e o que vem depois não a continua.) */
const quebraEncerra = (t: string, nl: number): boolean => {
  const antes = t.slice(0, nl).trimEnd().slice(-1)
  const depois = t.slice(nl).trimStart()
  if (antes === '' || ',+-*/%=&|?:.<>({['.includes(antes)) return false
  return !/^([.?:+*/%&|,)\]}<>=]|else\b|catch\b|finally\b)/.test(depois)
}
/** Início do comando (statement) que contém `pos`: depois do `;` ou da quebra de linha que encerra o comando, no mesmo nível, ou da `{` de corpo de função. */
const inicioDe = (t: string, pos: number): number => {
  let d = 0
  let ini = 0
  for (let i = pos - 1; i >= 0; i--) {
    const c = t[i]!
    if (')]}'.includes(c)) d++
    else if ('([{'.includes(c)) {
      if (d > 0) d--
      else if (c === '{' && BLOCO.test(t.slice(0, i))) {
        ini = i + 1
        break
      }
    } else if (c === ';' && d === 0) {
      ini = i + 1
      break
    }
  }
  // dentro do trecho, o último começo de comando antes de `pos`, no nível de `ini`
  let nivel = 0
  let ultimo = ini
  for (let i = ini; i < pos; i++) {
    const c = t[i]!
    if ('([{'.includes(c)) nivel++
    else if (')]}'.includes(c)) nivel--
    else if (
      nivel === 0 &&
      (c === ';' || (c === '\n' && quebraEncerra(t, i))) &&
      t.slice(ultimo, i).trim() !== ''
    )
      ultimo = i + 1
  }
  return ultimo
}
/** A declaração em `m` ainda vale em `ate`? Vale se nenhum bloco foi fechado entre as duas (a const é do mesmo escopo ou de um que envolve `ate`). */
const visivel = (t: string, m: number, ate: number): boolean => {
  let d = 0
  for (let i = m; i < ate; i++) {
    const c = t[i]!
    if ('([{'.includes(c)) d++
    else if (')]}'.includes(c) && --d < 0) return false
  }
  return true
}
const fimDe = (t: string, ini: number): number => {
  let d = 0
  for (let i = ini; i < t.length; i++) {
    const c = t[i]!
    if ('([{'.includes(c)) d++
    else if (')]}'.includes(c)) {
      if (d === 0) return i
      d--
    } else if (
      d === 0 &&
      (c === ';' || (c === '\n' && quebraEncerra(t, i) && t.slice(ini, i).trim() !== ''))
    )
      return i
  }
  return t.length
}
/** O comando que contém `pos` (ou uma const que ele usa, até 2 níveis) carrega o stub fora de linha de import? */
const comStubNoComando = (
  t: string,
  pos: number,
  nivel = 0,
  vistos = new Set<number>(),
  soNode = false,
): boolean => {
  const ini = inicioDe(t, pos)
  const cmd = t.slice(ini, fimDe(t, ini))
  if (/^\s*import\b/.test(cmd)) return false
  if ((soNode ? STUB_NODE : STUB).test(cmd)) return true
  if (nivel >= 2) return false
  const ids = [...cmd.matchAll(/[A-Za-z_$][\w$]*(?!\s*:)\b/g)].map((m) => m[0])
  for (const id of new Set(ids)) {
    let achou = -1
    const decl = new RegExp(`\\b(?:const|let|var)\\s+${id.replace(/\$/g, '\\$')}\\b`, 'g')
    for (const m of t.slice(0, ini).matchAll(decl)) if (visivel(t, m.index, ini)) achou = m.index
    if (achou >= 0 && !vistos.has(achou)) {
      vistos.add(achou)
      if (comStubNoComando(t, achou, nivel + 1, vistos, soNode)) return true
    }
  }
  return false
}

/** Raiz = pasta `server/`. Devolve cada leitura de .env alcançada por cada *.pg.test.ts, com o caminho percorrido e se o processo que a abre carrega o stub. */
export function varrer(raiz: string, testes: readonly string[]): Achado[] {
  const lerLinhas = (a: string): string[] => codigo(readFileSync(a, 'utf8'))
  const entradas = (n: string): string => join(raiz, 'src/entradas', `${n}.ts`)
  const achados: Achado[] = []
  // scripts do package.json que abrem arquivos de src/: nome -> arquivos
  const scripts = new Map<string, string[]>()
  const pkg = join(raiz, 'package.json')
  if (existsSync(pkg)) {
    const brutos =
      (JSON.parse(readFileSync(pkg, 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {}
    for (const [nome, valor] of Object.entries(brutos)) {
      const alvos = [...valor.matchAll(/(src\/[\w./-]+\.ts)/g)]
        .map((m) => join(raiz, m[1]!))
        .filter((f) => existsSync(f))
      if (alvos.length > 0) scripts.set(nome, alvos)
    }
  }
  for (const teste of testes) {
    const arqTeste = join(raiz, teste)
    const texto = lerLinhas(arqTeste).join('\n')
    const estrutura = mascarar(texto)
    // pontos de partida: arquivo -> comStub (toda menção precisa do stub; import do teste roda no vitest, nunca com stub)
    const inicio = new Map<string, boolean>()
    const marcar = (f: string, stub: boolean): void =>
      void inicio.set(f, (inicio.get(f) ?? true) && stub)
    for (const m of texto.matchAll(CAMINHO)) {
      const f = join(raiz, m[1]!)
      if (existsSync(f)) marcar(f, comStubNoComando(estrutura, m.index))
    }
    for (const m of texto.matchAll(NOME)) {
      const f = entradas(m[1]!)
      if (existsSync(f)) marcar(f, comStubNoComando(estrutura, m.index))
    }
    for (const [nome, alvos] of scripts) {
      const esc = nome.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&')
      // `pnpm run <nome>` ou `pnpm <nome>` (sem `run`) dentro de um texto, ou o nome sozinho entre aspas (argumento do pnpm); título de describe/it que só cita o nome não abre processo
      const abre = new RegExp(`\\b(?:run|pnpm)\\s+${esc}(?![\\w:-])|['"\`]${esc}['"\`]`, 'g')
      for (const m of texto.matchAll(abre))
        for (const f of alvos) marcar(f, comStubNoComando(estrutura, m.index, 0, new Set(), true))
    }
    for (const m of texto.matchAll(IMPORT)) {
      const r = resolverImport(arqTeste, m[1]!)
      if (r !== null) marcar(r, false)
    }
    const vistos = new Map<string, Achado>()
    for (const [f0, stub] of inicio) {
      const via = new Map<string, string[]>([[f0, [relative(raiz, f0)]]])
      const fila: string[] = [f0]
      while (fila.length > 0) {
        const f = fila.shift()!
        const linhas = lerLinhas(f)
        const corpo = linhas.join('\n')
        const proximos: string[] = []
        for (const m of corpo.matchAll(IMPORT)) {
          const r = resolverImport(f, m[1]!)
          if (r !== null) proximos.push(r)
        }
        for (const m of corpo.matchAll(PASSO)) {
          const e = entradas(m[1]!)
          if (existsSync(e)) proximos.push(e)
        }
        for (const p of proximos)
          if (!via.has(p)) {
            via.set(p, [...via.get(f)!, relative(raiz, p)])
            fila.push(p)
          }
        linhas.forEach((l, i) => {
          if (!LEITOR.test(l)) return
          const chave = `${relative(raiz, f)}:${i + 1}`
          const antes = vistos.get(chave)
          if (antes) antes.comStub = antes.comStub && stub
          else {
            const a: Achado = {
              teste,
              leitura: { arquivo: relative(raiz, f), linha: i + 1, trecho: l.trim().slice(0, 100) },
              via: via.get(f)!,
              comStub: stub,
            }
            vistos.set(chave, a)
            achados.push(a)
          }
        })
      }
    }
  }
  return achados
}
