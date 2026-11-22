import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

// Varredura estática (K-534, pedido 112): para cada *.pg.test.ts, segue as entradas que ele abre (arquivos src/**/*.ts e tests/fixtures/*.ts citados
// por caminho, nomes de src/entradas citados entre aspas, e os passos `entrada: '<nome>'` / executarEntrada('<nome>') dos arquivos alcançados) e o
// grafo de imports relativos delas, e lista cada leitura de .env alcançada (process.loadEnvFile, dotenv, caminho '.env'). Também segue os imports
// relativos do próprio teste: rodam no processo do vitest, onde o stub não vale, então leitura alcançada por aí é sempre sem stub. O stub
// (`importSemEnv` ou `nodeOptionsSemEnv` de ./sem-env.ts) é cobrado por processo aberto: tem de estar no mesmo comando que cita a entrada (ou numa
// const que o comando usa), fora de linha de import. Único limite: nome de entrada montado em tempo de execução.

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
const STUB = /\b(importSemEnv|nodeOptionsSemEnv)\b/
const BLOCO = /(=>|\))\s*$/

/** Código sem as linhas de comentário inteiras (as menções ao .env em comentário não são leitura). */
const codigo = (texto: string): string[] =>
  texto.split('\n').map((l) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? '' : l))

const resolverImport = (de: string, espec: string): string | null => {
  const base = resolve(dirname(de), espec.replace(/\.js$/, '.ts'))
  for (const c of [base, join(base.replace(/\.ts$/, ''), 'index.ts'), `${base}.ts`])
    if (c.endsWith('.ts') && existsSync(c)) return c
  return null
}

/** Início do comando (statement) que contém `pos`: depois do `;` do mesmo nível ou da `{` de corpo de função. */
const inicioDe = (t: string, pos: number): number => {
  let d = 0
  for (let i = pos - 1; i >= 0; i--) {
    const c = t[i]!
    if (')]}'.includes(c)) d++
    else if ('([{'.includes(c)) {
      if (d > 0) d--
      else if (c === '{' && BLOCO.test(t.slice(0, i))) return i + 1
    } else if (c === ';' && d === 0) return i + 1
  }
  return 0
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
    } else if (c === ';' && d === 0) return i
  }
  return t.length
}
/** O comando que contém `pos` (ou uma const que ele usa, até 2 níveis) carrega o stub fora de linha de import? */
const comStubNoComando = (
  t: string,
  pos: number,
  nivel = 0,
  vistos = new Set<number>(),
): boolean => {
  const ini = inicioDe(t, pos)
  const cmd = t.slice(ini, fimDe(t, ini))
  if (/^\s*import\b/.test(cmd)) return false
  if (STUB.test(cmd)) return true
  if (nivel >= 2) return false
  const ids = [...cmd.matchAll(/[A-Za-z_$][\w$]*(?!\s*:)\b/g)].map((m) => m[0])
  for (const id of new Set(ids)) {
    let achou = -1
    const decl = new RegExp(`\\b(?:const|let|var)\\s+${id.replace(/\$/g, '\\$')}\\b`, 'g')
    for (const m of t.slice(0, ini).matchAll(decl)) if (visivel(t, m.index, ini)) achou = m.index
    if (achou >= 0 && !vistos.has(achou)) {
      vistos.add(achou)
      if (comStubNoComando(t, achou, nivel + 1, vistos)) return true
    }
  }
  return false
}

/** Raiz = pasta `server/`. Devolve cada leitura de .env alcançada por cada *.pg.test.ts, com o caminho percorrido e se o processo que a abre carrega o stub. */
export function varrer(raiz: string, testes: readonly string[]): Achado[] {
  const lerLinhas = (a: string): string[] => codigo(readFileSync(a, 'utf8'))
  const entradas = (n: string): string => join(raiz, 'src/entradas', `${n}.ts`)
  const achados: Achado[] = []
  for (const teste of testes) {
    const arqTeste = join(raiz, teste)
    const texto = lerLinhas(arqTeste).join('\n')
    // pontos de partida: arquivo -> comStub (toda menção precisa do stub; import do teste roda no vitest, nunca com stub)
    const inicio = new Map<string, boolean>()
    const marcar = (f: string, stub: boolean): void =>
      void inicio.set(f, (inicio.get(f) ?? true) && stub)
    for (const m of texto.matchAll(CAMINHO)) {
      const f = join(raiz, m[1]!)
      if (existsSync(f)) marcar(f, comStubNoComando(texto, m.index))
    }
    for (const m of texto.matchAll(NOME)) {
      const f = entradas(m[1]!)
      if (existsSync(f)) marcar(f, comStubNoComando(texto, m.index))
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
