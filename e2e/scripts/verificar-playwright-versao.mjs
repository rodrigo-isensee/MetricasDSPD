#!/usr/bin/env node
// Guarda K-430: @playwright/test, playwright e playwright-core têm de estar na mesma versão no pnpm-lock.yaml.
// Versões diferentes trocam o chromium esperado pelo runner e quebram o E2E só no CI.
// Lê só texto. Lock sem nenhum dos três pacotes falha (não passa vazia). Sai 1 se divergir.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PACOTES = ['@playwright/test', 'playwright', 'playwright-core']

// Versões por pacote, lidas das chaves da seção `packages:` (ex.: `  '@playwright/test@1.64.1':`).
export function versoesPlaywright(texto) {
  const achadas = Object.fromEntries(PACOTES.map((p) => [p, new Set()]))
  let dentro = false
  for (const linha of texto.split(/\r?\n/)) {
    if (/^\S/.test(linha)) dentro = /^packages:\s*$/.test(linha)
    if (!dentro) continue
    const m = /^ {2}'?((?:@[^/@'\s]+\/)?[^@'\s]+)@([^('\s:]+)[^']*'?:\s*$/.exec(linha)
    if (m && PACOTES.includes(m[1])) achadas[m[1]].add(m[2])
  }
  return achadas
}

// Devolve a lista de problemas (vazia = ok).
export function verificarLock(texto) {
  const achadas = versoesPlaywright(texto)
  const presentes = PACOTES.filter((p) => achadas[p].size > 0)
  if (presentes.length === 0)
    return [`nenhum de ${PACOTES.join(', ')} encontrado no lock (lock vazio ou formato novo)`]
  const todas = new Set(presentes.flatMap((p) => [...achadas[p]]))
  const resumo = presentes.map((p) => `${p}@${[...achadas[p]].sort().join('|')}`).join(', ')
  const problemas = []
  if (presentes.length < PACOTES.length)
    problemas.push(
      `pacote ausente do lock: ${PACOTES.filter((p) => !presentes.includes(p)).join(', ')}`,
    )
  if (todas.size > 1) problemas.push(`versões divergentes: ${resumo}`)
  return problemas
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const lock =
    process.argv[2] ??
    resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'pnpm-lock.yaml')
  const problemas = verificarLock(readFileSync(lock, 'utf8'))
  if (problemas.length) {
    console.error(
      `FALHA playwright-versao (${lock}):\n- ${problemas.join('\n- ')}\nAlinhe e2e/package.json com o override playwright-core do pnpm-workspace.yaml e rode pnpm install.`,
    )
    process.exit(1)
  }
  console.log(
    'OK playwright-versao: @playwright/test, playwright e playwright-core na mesma versão',
  )
}
