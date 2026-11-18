#!/usr/bin/env node
// Pós-processo do build dos pacotes (ADR 0034, item 3): o fonte usa import relativo sem extensão (resolução
// `bundler`), que o Node ESM não carrega. Reescreve, em dist/**/*.js e dist/**/*.d.ts, cada especificador relativo
// para o arquivo real (`./x` -> `./x.js`, `./pasta` -> `./pasta/index.js`). Não muda comportamento nem API.
// Uso: node ../empacotar.mjs <pasta-do-pacote> [--copiar <origem>:<destino>] (caminhos relativos ao pacote)
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const pacote = resolve(process.argv[2] ?? '.')
const dist = join(pacote, 'dist')
if (!existsSync(dist)) {
  console.error(`dist não existe em ${pacote}; rode o tsc antes.`)
  process.exit(1)
}

/** @param {string} pasta @returns {Generator<string>} */
function* arquivos(pasta) {
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome)
    if (statSync(caminho).isDirectory()) yield* arquivos(caminho)
    else if (/\.(js|d\.ts)$/.test(nome)) yield caminho
  }
}

/** @param {string} arquivo @param {string} spec @returns {string} */
function alvo(arquivo, spec) {
  const base = resolve(dirname(arquivo), spec)
  if (/\.(js|json)$/.test(spec)) return spec
  if (existsSync(`${base}.js`)) return `${spec}.js`
  if (existsSync(join(base, 'index.js'))) return `${spec.replace(/\/$/, '')}/index.js`
  throw new Error(`${arquivo}: não resolvi '${spec}'`)
}

const padrao = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}(?:\/[^'"]*)?)\2/g
let total = 0
for (const arq of arquivos(dist)) {
  const antes = readFileSync(arq, 'utf8')
  const depois = antes.replace(
    padrao,
    (_, /** @type {string} */ pre, /** @type {string} */ aspas, /** @type {string} */ spec) => {
      total += 1
      return `${pre}${aspas}${alvo(arq, spec)}${aspas}`
    },
  )
  if (depois !== antes) writeFileSync(arq, depois)
}

const i = process.argv.indexOf('--copiar')
if (i > 0) {
  const [origem, destino] = (process.argv[i + 1] ?? '').split(':')
  if (!origem || !destino) {
    console.error('--copiar exige <origem>:<destino>.')
    process.exit(1)
  }
  copyFileSync(resolve(pacote, origem), resolve(pacote, destino))
}
console.log(`${pacote}: ${total} especificadores reescritos`)
