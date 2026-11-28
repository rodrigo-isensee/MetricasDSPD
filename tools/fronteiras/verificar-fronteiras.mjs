#!/usr/bin/env node
// Fronteiras de packages/ (ADR 0001/0002, ADR 0038 L1): BusinessMap x Acelerato em `metricas` e `mock`,
// e globais proibidos (aleatoriedade e tempo injetados). Lê só texto (imports estáticos, dinâmicos e `export ... from`).
// Sai com 1 se achar violação. A regra "painel não calcula" (web/src) fica em e2e/scripts até o L7.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// FRONTEIRAS_RAIZ só existe para o teste apontar uma árvore temporária; sem ela, vale a raiz do repositório.
const raiz = process.env.FRONTEIRAS_RAIZ
  ? resolve(process.env.FRONTEIRAS_RAIZ)
  : resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
// Fronteira BM x AC: todo packages/*/src (pasta acelerato ou businessmap nova entra sozinha).
// Globais proibidos (tempo e aleatoriedade injetados): só os pacotes de cálculo, metricas e mock.
const comGlobais = ['metricas', 'mock']
const pastaPacotes = join(raiz, 'packages')
const pacotes = existsSync(pastaPacotes)
  ? readdirSync(pastaPacotes, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => ({ nome: e.name, src: join(pastaPacotes, e.name, 'src') }))
      .filter((p) => existsSync(p.src))
  : []

const listar = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? e.name === 'node_modules'
        ? []
        : listar(join(dir, e.name))
      : /\.(ts|tsx|mts)$/.test(e.name)
        ? [join(dir, e.name)]
        : [],
  )
// Tira comentários respeitando strings: // e /* dentro de "...", '...' ou `...` não abrem comentário.
// Mantém as quebras de linha (os números de linha não mudam) e o conteúdo das strings (o import usa).
// Aspas simples e duplas fecham no fim da linha; crase e bloco de comentário seguem por várias linhas.
const semComentarios = (t) => {
  let saida = ''
  let aspa = null
  let bloco = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    const d = t[i + 1]
    if (bloco) {
      if (c === '*' && d === '/') {
        bloco = false
        i++
      } else if (c === '\n') saida += c
    } else if (aspa) {
      saida += c
      if (c === '\\' && d !== undefined && d !== '\n') saida += t[++i]
      else if (c === aspa || (c === '\n' && aspa !== '`')) aspa = null
    } else if (c === '/' && d === '/') {
      while (i < t.length && t[i] !== '\n') i++
      saida += '\n'
    } else if (c === '/' && d === '*') {
      bloco = true
      i++
    } else {
      if (c === '"' || c === "'" || c === '`') aspa = c
      saida += c
    }
  }
  return saida
}
const importsDe = (t) =>
  [...semComentarios(t).matchAll(/(?:from\s*|import\s*\(\s*|import\s+)["']([^"']+)["']/g)].map(
    (m) => m[1],
  )

const violacoes = []
const proibidos =
  /\bMath\.random\b|\bDate\.now\b|\bnew Date\(\s*\)|\.(getHours|getDay|getDate|getMonth|getFullYear|getMinutes)\(/
let lidos = 0
for (const { nome, src } of pacotes)
  for (const arq of listar(src)) {
    lidos++
    const rel = relative(raiz, arq)
    const texto = readFileSync(arq, 'utf8')
    const lado = /\/acelerato\//.test(rel)
      ? 'acelerato'
      : /\/businessmap\//.test(rel)
        ? 'businessmap'
        : null
    const outro = lado === 'acelerato' ? 'businessmap' : 'acelerato'
    if (lado)
      for (const spec of importsDe(texto)) {
        const alvo = spec.startsWith('.') ? resolve(dirname(arq), spec).replace(raiz, '') : spec
        if (new RegExp(`/${outro}(/|$)`).test(alvo))
          violacoes.push(`${lado} -> ${outro}: ${rel} importa "${spec}"`)
      }
    if (/\.test\.ts$/.test(arq) || !comGlobais.includes(nome)) continue
    const codigo = semComentarios(texto).split('\n')
    texto.split('\n').forEach((l, i) => {
      if (proibidos.test(codigo[i] ?? ''))
        violacoes.push(`global proibido: ${rel}:${i + 1}  ${l.trim()}`)
    })
  }

if (lidos === 0) {
  console.log(
    `FALHOU: nenhum arquivo lido em ${join(raiz, 'packages')}/*/src (raiz errada ou pastas renomeadas)`,
  )
  process.exit(1)
}
if (violacoes.length) {
  console.log(`FALHOU: ${violacoes.length} violação(ões)`)
  for (const v of violacoes) console.log(' - ' + v)
  process.exit(1)
}
console.log('OK: nenhuma violação de fronteira em packages/ (BM x AC, globais proibidos).')
