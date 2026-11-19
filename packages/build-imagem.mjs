#!/usr/bin/env node
// Build dos pacotes (contratos, metricas COM src/coletor, mock) para a imagem do servidor: tsc + empacotar.mjs (./x -> ./x.js).
// Com --trocar-exports, troca o `exports` de cada package.json para {types, import} em dist. Isso ALTERA package.json versionado:
// use só no estágio de build da imagem (ou descarte depois). Sem a flag só compila.
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const raiz = resolve(import.meta.dirname)
const trocar = process.argv.includes('--trocar-exports')
const tsc = join(raiz, '..', 'node_modules', '.bin', 'tsc')
for (const p of ['contratos', 'metricas', 'mock']) {
  const dir = join(raiz, p)
  rmSync(join(dir, 'dist'), { recursive: true, force: true })
  execFileSync(tsc, ['-p', 'tsconfig.build.imagem.json'], { cwd: dir, stdio: 'inherit' })
  execFileSync('node', [join(raiz, 'empacotar.mjs'), dir], { stdio: 'inherit' })
  if (!trocar) continue
  const f = join(dir, 'package.json')
  /** @type {unknown} */
  const bruto = JSON.parse(readFileSync(f, 'utf8'))
  const j = /** @type {{ exports: Record<string, unknown> }} */ (bruto)
  for (const [k, v] of Object.entries(j.exports)) {
    if (typeof v !== 'string') continue
    const js = v.replace('./src/', './dist/').replace(/\.ts$/, '.js')
    j.exports[k] = { types: js.replace(/\.js$/, '.d.ts'), import: js }
  }
  writeFileSync(f, JSON.stringify(j, null, 2) + '\n')
}
