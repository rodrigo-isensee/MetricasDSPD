#!/usr/bin/env node
// Gate do autor: fronteiras + hash da base mock (vs fase A) + tamanho do bundle. Node puro.
// Pré-requisito: na raiz, pnpm run pronto (ou pnpm run check e pnpm run build). Uso: cd e2e && pnpm run gate
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const aqui = dirname(fileURLToPath(import.meta.url))
const raiz = resolve(aqui, '..', '..')
const ref = join(raiz, 'docs/qa/evidencias/hash-base-fase-a.json')
const etapas = [
  ['painel não calcula', join(aqui, 'verificar-fronteiras.mjs'), []],
  ['fronteiras de packages (tools/)', join(raiz, 'tools/fronteiras/verificar-fronteiras.mjs'), []],
  [
    'hash da base mock (vs fase A)',
    join(raiz, 'tools/fronteiras/hash-base-mock.mjs'),
    ['--comparar', ref],
  ],
  ['tamanho do bundle', join(aqui, 'tamanho-bundle.mjs'), []],
]
const res = []
for (const [nome, arq, args] of etapas) {
  const r = spawnSync(process.execPath, [arq, ...args], { encoding: 'utf8' })
  const ok = r.status === 0
  const linhas = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').filter(Boolean)
  res.push({ nome, ok })
  console.log(`\n## ${nome}: ${ok ? 'APROVADO' : 'REPROVADO'}`)
  for (const l of ok ? linhas.slice(-6) : linhas.slice(-25)) console.log(`   ${l}`)
}
const falhas = res.filter((x) => !x.ok)
console.log(
  `\nGATE DO AUTOR: ${falhas.length ? 'REPROVADO (' + falhas.map((f) => f.nome).join(', ') + ')' : 'APROVADO'}`,
)
process.exit(falhas.length ? 1 : 0)
