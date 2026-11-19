#!/usr/bin/env node
// Compila server/migrations para server/dist-migrations (.js) e copia checksums.json.
// As migrações importam ../src/plataforma/db/*.js; compiladas, esses módulos vivem em ../dist (irmã de dist-migrations).
// Rode depois do `tsc -p tsconfig.build.json` (o `pnpm run build` já faz a ordem). Imagem: DIR_MIGRACOES=/app/server/dist-migrations.
import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'

const raiz = resolve(import.meta.dirname, '..')
const saida = join(raiz, 'dist-migrations')
const tmp = join(saida, '.tmp')
rmSync(saida, { recursive: true, force: true })
execFileSync(join(raiz, 'node_modules', '.bin', 'tsc'), ['-p', 'tsconfig.build-migracoes.json'], { cwd: raiz, stdio: 'inherit' })
cpSync(join(tmp, 'migrations'), saida, { recursive: true })
rmSync(tmp, { recursive: true, force: true })
let total = 0
for (const nome of readdirSync(saida).filter((n) => n.endsWith('.js'))) {
  const arq = join(saida, nome)
  const antes = readFileSync(arq, 'utf8')
  const depois = antes.replaceAll("'../src/", "'../dist/")
  if (depois !== antes) total += 1
  writeFileSync(arq, depois)
}
copyFileSync(join(raiz, 'migrations', 'checksums.json'), join(saida, 'checksums.json'))
process.stdout.write(`dist-migrations: ${readdirSync(saida).filter((n) => n.endsWith('.js')).length} migrações, ${total} com import reescrito\n`)
