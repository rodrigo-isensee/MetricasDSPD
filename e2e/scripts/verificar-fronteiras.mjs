#!/usr/bin/env node
// Painel não calcula: web/src (fora de testes e contratos) não importa metricas nem mock. Sai com 1 se achar violação.
// BM x AC e globais proibidos moraram aqui; agora estão em tools/fronteiras (ADR 0038, L1). Esta parte sai no L7.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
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
const violacoes = []
for (const arq of listar(join(raiz, 'web/src'))) {
  const rel = relative(raiz, arq)
  if (
    /web\/src\/(data\/mock|lib\/metrics|mock|contracts|test)\//.test(rel) ||
    /\.test\.tsx?$/.test(rel)
  )
    continue
  const t = readFileSync(arq, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
  for (const [, spec] of t.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)["']([^"']+)["']/g))
    if (/^@\/(lib\/metrics|mock)(\/|$)/.test(spec) || /^@metricas-dspd\/(metricas|mock)/.test(spec))
      violacoes.push(`painel calcula: ${rel} importa "${spec}"`)
}
if (violacoes.length) {
  console.log(`FALHOU: ${violacoes.length} violação(ões)`)
  for (const v of violacoes) console.log(' - ' + v)
  process.exit(1)
}
console.log('OK: painel não calcula (web/src não importa metricas nem mock).')
